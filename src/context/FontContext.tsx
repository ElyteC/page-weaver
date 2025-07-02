
"use client"
import React, { createContext, useState, useEffect, useContext, useCallback, ReactNode } from 'react';
import type { FontOption, FontVariant } from '@/lib/types';
import JSZip from 'jszip';
import { useToast } from '@/hooks/use-toast';
import { defaultFont } from '@/lib/fonts';

interface FontContextProps {
  fonts: FontOption[];
  addCustomFonts: (zipFile: File) => Promise<void>;
  deleteCustomFont: (fontValue: string) => void;
}

export const FontContext = createContext<FontContextProps | undefined>(undefined);

const FONT_WEIGHTS: { [key: string]: string } = {
  thin: '100',
  extralight: '200',
  light: '300',
  regular: '400',
  normal: '400',
  book: '400',
  medium: '500',
  semibold: '600',
  demibold: '600',
  bold: '700',
  extrabold: '800',
  black: '900',
  heavy: '900'
};

function parseFontFileName(filename: string): { familyName: string; weight: string; style: 'normal' | 'italic' } {
  let baseName = filename.split('/').pop()!.replace(/\.[^/.]+$/, "");
  let style: 'normal' | 'italic' = 'normal';
  let weight = '400';

  if (/\b(italic|oblique)\b/i.test(baseName)) {
    style = 'italic';
    baseName = baseName.replace(/\b(italic|oblique)\b/gi, '').trim();
  }

  const nameParts = baseName.split(/[-_\s]+/);
  for (let i = nameParts.length - 1; i >= 0; i--) {
    const part = nameParts[i].toLowerCase();
    if (FONT_WEIGHTS[part]) {
      weight = FONT_WEIGHTS[part];
      nameParts.splice(i, 1);
      break; 
    }
  }

  let familyName = nameParts.join(' ').replace(/[-_]/g, ' ').replace(/\b(Regular|Normal)\b/gi, '').trim();
  if (!familyName) familyName = 'Untitled';

  return { familyName, weight, style };
}


export const FontProvider = ({ children }: { children: ReactNode }) => {
    const [fonts, setFonts] = useState<FontOption[]>([defaultFont]);
    const { toast } = useToast();

    useEffect(() => {
        try {
            const savedCustomFontsJSON = localStorage.getItem('page-weaver-custom-fonts');
            if (savedCustomFontsJSON) {
                const savedFonts: FontOption[] = JSON.parse(savedCustomFontsJSON);

                const fontMap = new Map<string, FontOption>();
                savedFonts
                    .filter(f => f.isCustom && f.name && f.value && f.family && Array.isArray(f.variants))
                    .forEach(font => {
                        fontMap.set(font.family, font);
                    });

                const consolidatedFonts = Array.from(fontMap.values());
                
                if (consolidatedFonts.length !== savedFonts.length) {
                    console.log("Correcting saved fonts from", savedFonts.length, "to", consolidatedFonts.length);
                    localStorage.setItem('page-weaver-custom-fonts', JSON.stringify(consolidatedFonts));
                }
                
                setFonts(prevFonts => [...prevFonts.filter(f => !f.isCustom), ...consolidatedFonts]);
            }
        } catch (e) {
            console.error("Failed to load or parse custom fonts. Clearing to be safe.", e);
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


    const addCustomFonts = useCallback((zipFile: File) => {
        return (async () => {
            try {
                const zip = await JSZip.loadAsync(zipFile);
                const fontDataPromises: Promise<{ familyName: string, weight: string, style: 'normal' | 'italic', src: string } | null>[] = [];

                for (const filename in zip.files) {
                    if (/\.(otf|ttf|woff|woff2)$/i.test(filename) && !zip.files[filename].dir) {
                        const fontFile = zip.files[filename];
                        fontDataPromises.push(
                            (async () => {
                                try {
                                    const { familyName, weight, style } = parseFontFileName(filename);
                                    const blob = await fontFile.async('blob');
                                    const dataUrl = await new Promise<string>((resolve, reject) => {
                                        const reader = new FileReader();
                                        reader.onload = e => resolve(e.target?.result as string);
                                        reader.onerror = reject;
                                        reader.readAsDataURL(blob);
                                    });
                                    return { familyName, weight, style, src: dataUrl };
                                } catch (error) {
                                    console.error(`Failed to process font file ${filename}:`, error);
                                    return null;
                                }
                            })()
                        );
                    }
                }
                
                const resolvedFontsData = (await Promise.all(fontDataPromises)).filter((f): f is { familyName: string, weight: string, style: 'normal' | 'italic', src: string } => f !== null);
                
                if (resolvedFontsData.length === 0) {
                     toast({ variant: "default", title: "No fonts found", description: "The ZIP file did not contain any valid font files." });
                     return;
                }

                setFonts(currentFonts => {
                    const newFontFamilies: { [key: string]: FontOption } = {};
                    
                    resolvedFontsData.forEach(data => {
                        if (!newFontFamilies[data.familyName]) {
                            newFontFamilies[data.familyName] = {
                                name: data.familyName,
                                value: `c-${data.familyName.replace(/\s+/g, '-').toLowerCase()}`,
                                family: data.familyName,
                                className: '',
                                isCustom: true,
                                variants: [],
                            };
                        }
                        const variantExists = newFontFamilies[data.familyName].variants!.some(v => v.weight === data.weight && v.style === data.style);
                        if (!variantExists) {
                           newFontFamilies[data.familyName].variants!.push({
                                weight: data.weight,
                                style: data.style,
                                src: data.src,
                            });
                        }
                    });

                    const updatedFonts = [...currentFonts];
                    let fontsWereUpdated = false;

                    Object.values(newFontFamilies).forEach(newFamily => {
                        const existingFontIndex = updatedFonts.findIndex(f => f.family === newFamily.family);

                        if (existingFontIndex > -1 && updatedFonts[existingFontIndex].isCustom) {
                            const existingFont = updatedFonts[existingFontIndex];
                            const existingVariants = new Set(existingFont.variants!.map(v => `${v.weight}-${v.style}`));
                            
                            newFamily.variants!.forEach(newVariant => {
                                if (!existingVariants.has(`${newVariant.weight}-${newVariant.style}`)) {
                                    existingFont.variants!.push(newVariant);
                                    fontsWereUpdated = true;
                                }
                            });
                        } else if (existingFontIndex === -1) {
                            updatedFonts.push(newFamily);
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
                        return currentFonts;
                    }
                });

            } catch (error) {
                console.error("Failed to process ZIP file", error);
                toast({ variant: "destructive", title: "Error", description: "Could not process the ZIP file." });
            }
        })();
    }, [toast]);
    
    const deleteCustomFont = useCallback((fontValue: string) => {
        setFonts(currentFonts => {
            const fontToDelete = currentFonts.find(f => f.value === fontValue);
            if (!fontToDelete || !fontToDelete.isCustom) {
                toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: 'Cannot delete a default font.',
                });
                return currentFonts;
            }

            const updatedFonts = currentFonts.filter(f => f.value !== fontValue);
            
            const customFontsToSave = updatedFonts.filter(f => f.isCustom);
            localStorage.setItem('page-weaver-custom-fonts', JSON.stringify(customFontsToSave));
            
            toast({
                title: 'Font Deleted',
                description: `The font "${fontToDelete.name}" has been removed.`,
            });
            
            return updatedFonts;
        });
    }, [toast]);

    const value = { fonts, addCustomFonts, deleteCustomFont };

    return (
        <FontContext.Provider value={value}>
            {children}
        </FontContext.Provider>
    );
}

export const useFonts = () => {
    const context = useContext(FontContext);
    return context;
};
