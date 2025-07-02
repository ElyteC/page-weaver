
"use client"
import React, { createContext, useState, useEffect, useContext, useCallback, ReactNode } from 'react';
import { fontOptions as defaultFonts } from '@/lib/fonts';
import type { FontOption, FontVariant } from '@/lib/types';
import JSZip from 'jszip';
import { useToast } from '@/hooks/use-toast';

interface FontContextProps {
  fonts: FontOption[];
  addCustomFonts: (zipFile: File) => Promise<void>;
}

export const FontContext = createContext<FontContextProps | undefined>(undefined);

const FONT_WEIGHTS: { [key: string]: string } = {
  thin: '100',
  extralight: '200',
  light: '300',
  regular: '400',
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
  black: '900',
};

function parseFontFileName(filename: string): { familyName: string; weight: string; style: string } {
  let baseName = filename.split('/').pop()!.replace(/\.[^/.]+$/, "");
  
  let style = 'normal';
  if (baseName.toLowerCase().includes('italic')) {
    style = 'italic';
    baseName = baseName.replace(/italic/gi, '');
  }

  let weight = '400';
  const nameParts = baseName.split(/[-_ ]/);
  const weightPart = nameParts[nameParts.length - 1].toLowerCase();
  
  if (FONT_WEIGHTS[weightPart]) {
    weight = FONT_WEIGHTS[weightPart];
    nameParts.pop();
    baseName = nameParts.join(' ');
  }

  const familyName = baseName.replace(/[-_]/g, ' ').trim();

  return { familyName: familyName || "Untitled Font", weight, style };
}


export const FontProvider = ({ children }: { children: ReactNode }) => {
    const [fonts, setFonts] = useState<FontOption[]>(defaultFonts);
    const { toast } = useToast();

    useEffect(() => {
        try {
            const savedCustomFontsJSON = localStorage.getItem('page-weaver-custom-fonts');
            if (savedCustomFontsJSON) {
                const savedFonts: any[] = JSON.parse(savedCustomFontsJSON);
                
                const migratedFontFamilies: { [key: string]: { name: string; variants: FontVariant[] } } = {};

                savedFonts.forEach(font => {
                    if (font.isCustom && font.src && font.name) { // Old format
                        const { familyName, weight, style } = parseFontFileName(font.name);
                        if (!migratedFontFamilies[familyName]) {
                            migratedFontFamilies[familyName] = { name: familyName, variants: [] };
                        }
                        migratedFontFamilies[familyName].variants.push({ weight, style, src: font.src });
                    } else if (font.isCustom && Array.isArray(font.variants)) { // New format
                         if (!migratedFontFamilies[font.name]) {
                            migratedFontFamilies[font.name] = { name: font.name, variants: [] };
                        }
                        migratedFontFamilies[font.name].variants.push(...font.variants);
                    }
                });

                const finalFonts: FontOption[] = Object.values(migratedFontFamilies).map(family => {
                    const familyCssName = `c-${family.name.replace(/\s+/g, '-').toLowerCase()}`;
                    return {
                        name: family.name,
                        value: familyCssName,
                        family: familyCssName,
                        className: '',
                        isCustom: true,
                        variants: family.variants,
                    };
                });

                localStorage.setItem('page-weaver-custom-fonts', JSON.stringify(finalFonts));

                if (finalFonts.length > 0) {
                     setFonts(prevFonts => {
                        const defaultOnly = prevFonts.filter(f => !f.isCustom);
                        return [...defaultOnly, ...finalFonts];
                    });
                }
            }
        } catch (e) {
            console.error("Failed to load or migrate custom fonts", e);
            localStorage.removeItem('page-weaver-custom-fonts');
        }
    }, []);

    useEffect(() => {
        const customFonts = fonts.filter(f => f.isCustom && f.variants && f.variants.length > 0);

        const styleId = 'custom-page-weaver-fonts';
        let styleEl = document.getElementById(styleId) as HTMLStyleElement;
        
        if (!styleEl) {
            styleEl = document.createElement('style');
            styleEl.id = styleId;
            document.head.appendChild(styleEl);
        }

        const fontRules = customFonts.flatMap(font => 
            font.variants!.map(variant => `
                @font-face {
                    font-family: '${font.family}';
                    src: url('${variant.src}');
                    font-weight: ${variant.weight};
                    font-style: ${variant.style};
                }
            `)
        ).join('\n');

        if (styleEl.innerHTML !== fontRules) {
            styleEl.innerHTML = fontRules;
        }
    }, [fonts]);


    const addCustomFonts = useCallback(async (zipFile: File) => {
        try {
            const zip = await JSZip.loadAsync(zipFile);
            const fontDataPromises: Promise<{ familyName: string, weight: string, style: string, src: string } | null>[] = [];

            for (const filename in zip.files) {
                if (/\.(otf|ttf|woff|woff2)$/i.test(filename) && !zip.files[filename].dir) {
                    const fontFile = zip.files[filename];
                    fontDataPromises.push(
                        (async () => {
                            const { familyName, weight, style } = parseFontFileName(filename);
                            const blob = await fontFile.async('blob');
                            const dataUrl = await new Promise<string>((resolve, reject) => {
                                const reader = new FileReader();
                                reader.onload = e => resolve(e.target?.result as string);
                                reader.onerror = reject;
                                reader.readAsDataURL(blob);
                            });
                            return { familyName, weight, style, src: dataUrl };
                        })()
                    );
                }
            }
            
            const resolvedFontsData = (await Promise.all(fontDataPromises)).filter((f): f is { familyName: string, weight: string, style: string, src: string } => f !== null);
            
            if (resolvedFontsData.length === 0) {
                 toast({ variant: "default", title: "No fonts found", description: "The ZIP file did not contain any valid font files." });
                 return;
            }

            const newFontFamilies: { [key: string]: { name: string; variants: FontVariant[] } } = {};
            resolvedFontsData.forEach(data => {
                if (!newFontFamilies[data.familyName]) {
                    newFontFamilies[data.familyName] = { name: data.familyName, variants: [] };
                }
                newFontFamilies[data.familyName].variants.push({ weight: data.weight, style: data.style, src: data.src });
            });


            setFonts(prevFonts => {
                let updatedFonts = [...prevFonts];
                let fontsWereUpdated = false;

                Object.values(newFontFamilies).forEach(newFamily => {
                    const familyCssName = `c-${newFamily.name.replace(/\s+/g, '-').toLowerCase()}`;
                    const existingFontIndex = updatedFonts.findIndex(f => f.family === familyCssName);

                    if (existingFontIndex !== -1) {
                        const existingFont = updatedFonts[existingFontIndex];
                        const existingVariants = new Set(existingFont.variants!.map(v => `${v.weight}-${v.style}`));
                        
                        newFamily.variants.forEach(newVariant => {
                            if (!existingVariants.has(`${newVariant.weight}-${newVariant.style}`)) {
                                existingFont.variants!.push(newVariant);
                                fontsWereUpdated = true;
                            }
                        });
                    } else {
                        updatedFonts.push({
                            name: newFamily.name,
                            value: familyCssName,
                            family: familyCssName,
                            className: '',
                            isCustom: true,
                            variants: newFamily.variants,
                        });
                        fontsWereUpdated = true;
                    }
                });
                
                if (fontsWereUpdated) {
                    const customFontsToSave = updatedFonts.filter(f => f.isCustom);
                    localStorage.setItem('page-weaver-custom-fonts', JSON.stringify(customFontsToSave));
                    toast({ title: "Fonts updated!", description: `New fonts and variants have been added.` });
                    return updatedFonts;
                } else {
                    toast({ title: "No new fonts found", description: "All fonts in the ZIP file already exist." });
                    return prevFonts;
                }
            });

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
