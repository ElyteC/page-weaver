"use client"
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import type { FontOption, FontVariant } from '@/lib/types';
import JSZip from 'jszip';
import { useToast } from '@/hooks/use-toast';
import { defaultFont } from '@/lib/fonts';

interface FontContextProps {
  fonts: FontOption[];
  addCustomFonts: (zipFile: File) => Promise<void>;
  deleteCustomFont: (fontValue: string) => void;
}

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
  let familyNameParts = [];
  let weightFound = false;

  for (let i = 0; i < nameParts.length; i++) {
    const part = nameParts[i].toLowerCase();
    if (FONT_WEIGHTS[part]) {
      weight = FONT_WEIGHTS[part];
      weightFound = true;
    } else if (part === 'italic' || part === 'oblique') {
      style = 'italic';
    } else {
      familyNameParts.push(nameParts[i]);
    }
  }
  
  if (!weightFound && familyNameParts.length > 1) {
    const lastPart = familyNameParts[familyNameParts.length - 1].toLowerCase();
    if (FONT_WEIGHTS[lastPart]) {
        weight = FONT_WEIGHTS[lastPart];
        familyNameParts.pop();
    }
  }

  let familyName = familyNameParts.join(' ').replace(/[-_]/g, ' ').replace(/\b(Regular|Normal)\b/gi, '').trim();
  if (!familyName) {
      const remainingName = nameParts.join(' ').replace(/[-_]/g, ' ').replace(/\b(Regular|Normal|Italic|Oblique|Thin|ExtraLight|Light|Medium|SemiBold|DemiBold|Bold|ExtraBold|Black|Heavy)\b/gi, '').trim();
      familyName = remainingName || 'Untitled';
  }
  
  familyName = familyName.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

  return { familyName, weight, style };
}


export const FontContext = createContext<FontContextProps | undefined>(undefined);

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
                    .filter(f => f && f.name && f.value && f.family && Array.isArray(f.variants))
                    .forEach(font => {
                        const existingFont = fontMap.get(font.family);
                        if (existingFont) {
                            const existingVariants = new Set(existingFont.variants!.map(v => `${v.weight}-${v.style}`));
                            font.variants!.forEach(newVariant => {
                                if (!existingVariants.has(`${newVariant.weight}-${newVariant.style}`)) {
                                    existingFont.variants!.push(newVariant);
                                }
                            });
                        } else {
                            fontMap.set(font.family, { ...font, variants: [...(font.variants || [])] });
                        }
                    });

                const consolidatedFonts = Array.from(fontMap.values());
                
                if (consolidatedFonts.length !== savedFonts.filter(f => f).length) {
                    console.log("Correcting saved fonts from", savedFonts.length, "to", consolidatedFonts.length);
                    localStorage.setItem('page-weaver-custom-fonts', JSON.stringify(consolidatedFonts));
                }
                
                setFonts(prevFonts => [...prevFonts.filter(f => f && !f.isCustom), ...consolidatedFonts]);
            }
        } catch (e) {
            console.error("Failed to load or parse custom fonts. Clearing to be safe.", e);
            localStorage.removeItem('page-weaver-custom-fonts');
        }
    }, []);

    useEffect(() => {
        const customFonts = fonts.filter(f => f && f.isCustom && f.variants && f.variants.length > 0);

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
        (async () => {
            let newFontsAdded = false;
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
                        setTimeout(() => toast({ variant: "default", title: "No fonts found", description: "The ZIP file did not contain any valid font files." }), 0);
                        return;
                }

                setFonts(currentFonts => {
                    const fontMap = new Map<string, FontOption>();
                    currentFonts.filter(f => f && f.isCustom).forEach(f => fontMap.set(f.family, { ...f, variants: [...(f.variants || [])] }));

                    resolvedFontsData.forEach(data => {
                        const fontFamily = data.familyName;
                        if (!fontMap.has(fontFamily)) {
                            fontMap.set(fontFamily, {
                                name: fontFamily,
                                value: `c-${fontFamily.replace(/\s+/g, '-').toLowerCase()}`,
                                family: fontFamily,
                                className: '',
                                isCustom: true,
                                variants: [],
                            });
                        }
                        const fontOption = fontMap.get(fontFamily)!;
                        const variantExists = fontOption.variants!.some(v => v.weight === data.weight && v.style === data.style);
                        if (!variantExists) {
                            fontOption.variants!.push({
                                weight: data.weight,
                                style: data.style,
                                src: data.src,
                            });
                            newFontsAdded = true;
                        }
                    });
                    
                    if (newFontsAdded) {
                        const updatedFonts = [
                            ...currentFonts.filter(f => f && !f.isCustom), 
                            ...Array.from(fontMap.values())
                        ];
                        const customFontsToSave = updatedFonts.filter(f => f && f.isCustom);
                        localStorage.setItem('page-weaver-custom-fonts', JSON.stringify(customFontsToSave));
                        return updatedFonts;
                    }
                    
                    return currentFonts;
                });

                setTimeout(() => {
                    if (newFontsAdded) {
                        toast({ title: "Fonts updated!", description: `New fonts and variants have been added.` });
                    } else {
                        toast({ title: "No new fonts found", description: "All fonts in the ZIP file already exist." });
                    }
                }, 0);

            } catch (error) {
                console.error("Failed to process ZIP file", error);
                setTimeout(() => toast({ variant: "destructive", title: "Error", description: "Could not process the ZIP file." }), 0);
            }
        })();
    }, [toast]);
    
    const deleteCustomFont = useCallback((fontValue: string) => {
        let fontName = '';
        let wasDeleted = false;

        setFonts(currentFonts => {
            const fontToDelete = currentFonts.find(f => f && f.value === fontValue);
            if (!fontToDelete || !fontToDelete.isCustom) {
                wasDeleted = false;
                return currentFonts;
            }

            wasDeleted = true;
            fontName = fontToDelete.name;
            const updatedFonts = currentFonts.filter(f => f && f.value !== fontValue);
            
            const customFontsToSave = updatedFonts.filter(f => f && f.isCustom);
            localStorage.setItem('page-weaver-custom-fonts', JSON.stringify(customFontsToSave));
            return updatedFonts;
        });

        setTimeout(() => {
            if (wasDeleted) {
                toast({
                    title: 'Font Deleted',
                    description: `The font "${fontName}" has been removed.`,
                });
            } else {
                toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: 'Cannot delete a default font.',
                });
            }
        }, 0);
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
    if (context === undefined) {
        return null;
    }
    return context;
};
