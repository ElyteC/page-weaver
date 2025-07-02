"use client"
import React, { createContext, useState, useEffect, useContext, useCallback, ReactNode } from 'react';
import { fontOptions as defaultFonts } from '@/lib/fonts';
import type { FontOption } from '@/lib/types';
import JSZip from 'jszip';
import { useToast } from '@/hooks/use-toast';

interface FontContextProps {
  fonts: FontOption[];
  addCustomFonts: (zipFile: File) => Promise<void>;
}

export const FontContext = createContext<FontContextProps | undefined>(undefined);

const injectFontFaces = (fontsToInject: FontOption[]) => {
    const customFonts = fontsToInject.filter(f => f.isCustom && f.src);
    if (customFonts.length === 0) return;

    const styleId = 'custom-page-weaver-fonts';
    
    let styleEl = document.getElementById(styleId) as HTMLStyleElement;
    if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = styleId;
        document.head.appendChild(styleEl);
    }
    
    const newRules = customFonts.map(font => `
        @font-face {
            font-family: '${font.family}';
            src: url(${font.src});
        }
    `).join('\n');

    styleEl.innerHTML += newRules;
};


export const FontProvider = ({ children }: { children: ReactNode }) => {
    const [fonts, setFonts] = useState<FontOption[]>(defaultFonts);
    const { toast } = useToast();

    useEffect(() => {
        try {
            const savedCustomFontsJSON = localStorage.getItem('page-weaver-custom-fonts');
            if (savedCustomFontsJSON) {
                const savedCustomFonts: FontOption[] = JSON.parse(savedCustomFontsJSON);
                if (savedCustomFonts.length > 0) {
                    setFonts(prev => [...defaultFonts, ...savedCustomFonts]);
                    injectFontFaces(savedCustomFonts);
                }
            }
        } catch (e) {
            console.error("Failed to load custom fonts", e);
        }
    }, []);

    const addCustomFonts = useCallback(async (zipFile: File) => {
        try {
            const zip = await JSZip.loadAsync(zipFile);
            const newFonts: FontOption[] = [];
            const allCurrentFonts = [...fonts]; // Use a snapshot

            for (const filename in zip.files) {
                if (/\.(otf|ttf|woff|woff2)$/i.test(filename) && !zip.files[filename].dir) {
                    const fontFile = zip.files[filename];
                    const blob = await fontFile.async('blob');
                    
                    const dataUrl = await new Promise<string>((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = e => resolve(e.target?.result as string);
                        reader.onerror = reject;
                        reader.readAsDataURL(blob);
                    });

                    const fontName = filename.split('/').pop()!.replace(/\.[^/.]+$/, "").replace(/[-_]/g, ' ');
                    
                    if (allCurrentFonts.some(f => f.name === fontName)) continue;

                    const fontFamily = `c-${fontName.replace(/\s+/g, '-').toLowerCase()}-${Date.now().toString().slice(-4)}`;
                    
                    newFonts.push({
                        name: fontName,
                        value: fontFamily, // For backward compatibility/uniqueness
                        family: fontFamily,
                        className: '', // Custom fonts don't have tailwind classes
                        isCustom: true,
                        src: dataUrl,
                    });
                }
            }

            if (newFonts.length > 0) {
                const updatedCustomFonts = [...fonts.filter(f => f.isCustom), ...newFonts];
                localStorage.setItem('page-weaver-custom-fonts', JSON.stringify(updatedCustomFonts));
                setFonts(prev => [...prev, ...newFonts]);
                injectFontFaces(newFonts);
                toast({ title: "Fonts added!", description: `${newFonts.length} new fonts have been added.` });
            } else {
                toast({ variant: "default", title: "No new fonts found", description: "The ZIP file did not contain any new font files, or the fonts already exist." });
            }
        } catch (error) {
            console.error("Failed to process ZIP file", error);
            toast({ variant: "destructive", title: "Error", description: "Could not process the ZIP file." });
        }
    }, [fonts, toast]);

    const value = { fonts, addCustomFonts };

    return (
        <FontContext.Provider value={value}>
            {children}
        </FontContext.Provider>
    );
}

export const useFonts = () => {
    const context = useContext(FontContext);
    if (!context) {
        throw new Error('useFonts must be used within a FontProvider');
    }
    return context;
};
