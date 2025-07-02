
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

  // Extract style
  if (/\b(italic|oblique)\b/i.test(baseName)) {
    style = 'italic';
    baseName = baseName.replace(/\b(italic|oblique)\b/gi, '').trim();
  }

  // Extract weight from common keywords
  const nameParts = baseName.split(/[-_\s]+/);
  let weightFound = false;
  for (let i = nameParts.length - 1; i >= 0; i--) {
    const part = nameParts[i].toLowerCase();
    if (FONT_WEIGHTS[part]) {
      weight = FONT_WEIGHTS[part];
      nameParts.splice(i, 1);
      weightFound = true;
      break; 
    }
  }

  let familyName = nameParts.join(' ').replace(/[-_]/g, ' ').trim();
  if (!familyName) familyName = 'Untitled';

  return { familyName, weight, style };
}


export const FontProvider = ({ children }: { children: ReactNode }) => {
    const [fonts, setFonts] = useState<FontOption[]>(defaultFonts);
    const { toast } = useToast();

    useEffect(() => {
        try {
            const savedCustomFontsJSON = localStorage.getItem('page-weaver-custom-fonts');
            if (savedCustomFontsJSON) {
                const savedFonts: FontOption[] = JSON.parse(savedCustomFontsJSON);

                // Filter for valid custom fonts to prevent loading corrupted data
                const validCustomFonts = savedFonts.filter(
                    (font) => font.isCustom && font.name && font.value && font.family && Array.isArray(font.variants)
                );
                
                // Consolidate fonts by family to remove duplicates
                const fontMap = new Map<string, FontOption>();
                validCustomFonts.forEach(font => {
                    if (fontMap.has(font.value)) {
                        // Merge variants if family already exists
                        const existingFont = fontMap.get(font.value)!;
                        const existingVariants = new Set(existingFont.variants!.map(v => `${v.weight}-${v.style}`));
                        font.variants?.forEach(newVariant => {
                            if (!existingVariants.has(`${newVariant.weight}-${newVariant.style}`)) {
                                existingFont.variants!.push(newVariant);
                            }
                        });
                    } else {
                        fontMap.set(font.value, font);
                    }
                });

                const consolidatedFonts = Array.from(fontMap.values());
                
                // If consolidation happened, update localStorage with the clean data
                if (consolidatedFonts.length !== savedFonts.length) {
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


    const addCustomFonts = useCallback(async (zipFile: File) => {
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

            const newFontFamilies: { [key: string]: FontOption } = {};
            resolvedFontsData.forEach(data => {
                const familyCssName = `c-${data.familyName.replace(/\s+/g, '-').toLowerCase()}`;
                if (!newFontFamilies[familyCssName]) {
                    newFontFamilies[familyCssName] = {
                        name: data.familyName,
                        value: familyCssName,
                        family: familyCssName,
                        className: '',
                        isCustom: true,
                        variants: [],
                    };
                }
                newFontFamilies[familyCssName].variants!.push({
                    weight: data.weight,
                    style: data.style,
                    src: data.src,
                });
            });

            setFonts(currentFonts => {
                const updatedFonts = [...currentFonts];
                let fontsWereUpdated = false;

                Object.values(newFontFamilies).forEach(newFamily => {
                    const existingFont = updatedFonts.find(f => f.value === newFamily.value);

                    if (existingFont) { // Family exists, merge variants
                        const existingVariants = new Set(existingFont.variants!.map(v => `${v.weight}-${v.style}`));
                        newFamily.variants!.forEach(newVariant => {
                            if (!existingVariants.has(`${newVariant.weight}-${newVariant.style}`)) {
                                existingFont.variants!.push(newVariant);
                                fontsWereUpdated = true;
                            }
                        });
                    } else { // New family, add it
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
