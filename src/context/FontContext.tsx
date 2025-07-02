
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

export const FontProvider = ({ children }: { children: ReactNode }) => {
    const [fonts, setFonts] = useState<FontOption[]>(defaultFonts);
    const { toast } = useToast();

    // Effect to load fonts from localStorage on initial mount
    useEffect(() => {
        try {
            const savedCustomFontsJSON = localStorage.getItem('page-weaver-custom-fonts');
            if (savedCustomFontsJSON) {
                const savedCustomFonts: FontOption[] = JSON.parse(savedCustomFontsJSON);
                if (savedCustomFonts.length > 0) {
                    setFonts(prevFonts => {
                        const existingDefaultFonts = prevFonts.filter(f => !f.isCustom);
                        return [...existingDefaultFonts, ...savedCustomFonts];
                    });
                }
            }
        } catch (e) {
            console.error("Failed to load custom fonts", e);
        }
    }, []);

    // This effect runs whenever the fonts array changes, ensuring custom fonts are always injected.
    useEffect(() => {
        const customFonts = fonts.filter(f => f.isCustom && f.src);

        const styleId = 'custom-page-weaver-fonts';
        let styleEl = document.getElementById(styleId) as HTMLStyleElement;
        
        if (!styleEl) {
            styleEl = document.createElement('style');
            styleEl.id = styleId;
            document.head.appendChild(styleEl);
        }

        const fontRules = customFonts.map(font => `
            @font-face {
                font-family: '${font.family}';
                src: url('${font.src}');
            }
        `).join('\n');

        // Overwrite the content to ensure it's always in sync with the state
        if (styleEl.innerHTML !== fontRules) {
            styleEl.innerHTML = fontRules;
        }
    }, [fonts]);


    const addCustomFonts = useCallback(async (zipFile: File) => {
        try {
            const zip = await JSZip.loadAsync(zipFile);
            const newFonts: FontOption[] = [];
            const existingFonts = fonts;

            for (const filename in zip.files) {
                if (/\.(otf|ttf|woff|woff2)$/i.test(filename) && !zip.files[filename].dir) {
                    const fontFile = zip.files[filename];
                    const fontFileName = filename.split('/').pop()!;
                    const fontDisplayName = fontFileName.replace(/\.[^/.]+$/, "").replace(/[-_]/g, ' ');
                    
                    // Create a stable, CSS-friendly font-family name
                    const fontFamily = `c-${fontDisplayName.replace(/[^a-zA-Z0-9]/g, '-').replace(/\s+/g, '-').toLowerCase()}`;

                    if (existingFonts.some(f => f.family === fontFamily)) {
                        continue;
                    }

                    const blob = await fontFile.async('blob');
                    const dataUrl = await new Promise<string>((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = e => resolve(e.target?.result as string);
                        reader.onerror = reject;
                        reader.readAsDataURL(blob);
                    });
                    
                    newFonts.push({
                        name: fontDisplayName,
                        value: fontFamily,
                        family: fontFamily,
                        className: '',
                        isCustom: true,
                        src: dataUrl,
                    });
                }
            }

            if (newFonts.length > 0) {
                setFonts(prevFonts => {
                    const allCustomFonts = [...prevFonts.filter(f => f.isCustom), ...newFonts];
                    // Save all custom fonts to localStorage
                    localStorage.setItem('page-weaver-custom-fonts', JSON.stringify(allCustomFonts));
                    // Return the new complete list for the state
                    return [...prevFonts.filter(f => !f.isCustom), ...allCustomFonts];
                });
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
