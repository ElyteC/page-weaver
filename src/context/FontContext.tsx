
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
            const fontPromises: Promise<FontOption | null>[] = [];

            for (const filename in zip.files) {
                if (/\.(otf|ttf|woff|woff2)$/i.test(filename) && !zip.files[filename].dir) {
                    const fontFile = zip.files[filename];
                    fontPromises.push((async () => {
                        const fontDisplayName = filename.split('/').pop()!.replace(/\.[^/.]+$/, "").replace(/[-_]/g, ' ');
                        const fontFamily = `c-${fontDisplayName.replace(/[^a-zA-Z0-9]/g, '-').replace(/\s+/g, '-').toLowerCase()}`;
                        
                        const blob = await fontFile.async('blob');
                        const dataUrl = await new Promise<string>((resolve, reject) => {
                            const reader = new FileReader();
                            reader.onload = e => resolve(e.target?.result as string);
                            reader.onerror = reject;
                            reader.readAsDataURL(blob);
                        });
                        
                        return {
                            name: fontDisplayName,
                            value: fontFamily,
                            family: fontFamily,
                            className: '',
                            isCustom: true,
                            src: dataUrl,
                        };
                    })());
                }
            }
            
            const resolvedFonts = (await Promise.all(fontPromises)).filter((f): f is FontOption => f !== null);

            if (resolvedFonts.length > 0) {
                setFonts(prevFonts => {
                    const existingFontFamilies = new Set(prevFonts.map(f => f.family));
                    const uniqueNewFonts = resolvedFonts.filter(f => !existingFontFamilies.has(f.family));

                    if (uniqueNewFonts.length === 0) {
                        toast({ variant: "default", title: "No new fonts found", description: "The ZIP file did not contain any new font files, or the fonts already exist." });
                        return prevFonts;
                    }

                    const updatedFonts = [...prevFonts, ...uniqueNewFonts];
                    const customFontsToSave = updatedFonts.filter(f => f.isCustom);
                    localStorage.setItem('page-weaver-custom-fonts', JSON.stringify(customFontsToSave));
                    toast({ title: "Fonts added!", description: `${uniqueNewFonts.length} new fonts have been added.` });
                    return updatedFonts;
                });
            } else {
                toast({ variant: "default", title: "No new fonts found", description: "The ZIP file did not contain any valid font files." });
            }
        } catch (error) {
            console.error("Failed to process ZIP file", error);
            toast({ variant: "destructive", title: "Error", description: "Could not process the ZIP file." });
        }
    }, [toast]);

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
