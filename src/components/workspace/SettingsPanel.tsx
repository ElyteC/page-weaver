
"use client"

import { useContext, useState } from 'react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { ThemeContext } from '@/context/ThemeContext'
import { NavigationContext } from '@/context/NavigationContext'
import { Separator } from '@/components/ui/separator'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Trash2 } from 'lucide-react'
import { useFonts } from '@/context/FontContext'

interface SettingsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function SettingsPanel({ open, onOpenChange }: SettingsPanelProps) {
  const themeContext = useContext(ThemeContext)
  const navContext = useContext(NavigationContext)
  const fontContext = useFonts();
  const [newMenuItemName, setNewMenuItemName] = useState("")

  if (!themeContext || !navContext || !fontContext) {
    return null;
  }

  const { theme, setTheme } = themeContext
  const { menuItems, addMenuItem, deleteMenuItem } = navContext
  const { fonts, addCustomFonts, deleteCustomFont } = fontContext

  const handleColorChange = (key: 'headerBg' | 'footerBg' | 'blockBg' | 'menuFontColor', value: string) => {
    setTheme(prev => ({ ...prev, [key]: value }))
  }

  const handleOpacityChange = (key: 'pageOpacity' | 'headerOpacity' | 'footerOpacity', value: number[]) => {
    setTheme(prev => ({ ...prev, [key]: value[0] }))
  }
  
  const handleImageSkinUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setTheme(prev => ({ ...prev, pageSkin: e.target?.result as string, pageVideoSkin: null }))
      }
      reader.readAsDataURL(file);
    }
  }

  const removeImageSkin = () => {
    setTheme(t => ({...t, pageSkin: null}));
  }
  
  const handleVideoSkinUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
       const reader = new FileReader();
      reader.onload = (e) => {
        setTheme(prev => ({ ...prev, pageVideoSkin: e.target?.result as string, pageSkin: null }))
      }
      reader.readAsDataURL(file);
    }
  }

  const removeVideoSkin = () => {
    setTheme(t => ({...t, pageVideoSkin: null}));
  }

  const handleHeaderImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setTheme(prev => ({ ...prev, headerBgImage: e.target?.result as string, headerBgVideo: null }))
      }
      reader.readAsDataURL(file);
    }
  }

  const removeHeaderImage = () => {
    setTheme(t => ({...t, headerBgImage: null}));
  }

  const handleHeaderVideoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setTheme(prev => ({ ...prev, headerBgVideo: e.target?.result as string, headerBgImage: null }))
      }
      reader.readAsDataURL(file);
    }
  }

  const removeHeaderVideo = () => {
    setTheme(t => ({...t, headerBgVideo: null}));
  }

  const handleFooterImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setTheme(prev => ({ ...prev, footerBgImage: e.target?.result as string, footerBgVideo: null }))
      }
      reader.readAsDataURL(file);
    }
  }

  const removeFooterImage = () => {
    setTheme(t => ({...t, footerBgImage: null}));
  }

  const handleFooterVideoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setTheme(prev => ({ ...prev, footerBgVideo: e.target?.result as string, footerBgImage: null }))
      }
      reader.readAsDataURL(file);
    }
  }

  const removeFooterVideo = () => {
    setTheme(t => ({...t, footerBgVideo: null}));
  }

  const handleAddMenuItem = () => {
    if (newMenuItemName.trim()) {
      addMenuItem(newMenuItemName.trim());
      setNewMenuItemName("");
    }
  };

  const handleFontUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        addCustomFonts(file);
        event.target.value = ''; // Reset file input
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[350px] sm:w-[400px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Global Settings</SheetTitle>
          <SheetDescription>
            Customize the look and feel of your page.
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-6 py-6">
          <Accordion type="multiple" className="w-full" defaultValue={['page-skin']}>

             <AccordionItem value="page-skin">
              <AccordionTrigger className="text-base">Page Skin</AccordionTrigger>
              <AccordionContent>
                 <div className="grid grid-cols-1 gap-4 pt-2">
                  <div className="grid grid-cols-1 items-center gap-2">
                      <Label htmlFor="skin-upload">Upload Image Skin</Label>
                      <Input id="skin-upload" type="file" accept="image/*" onChange={handleImageSkinUpload} />
                      {theme.pageSkin && <Button variant="outline" size="sm" onClick={removeImageSkin}>Remove Image Skin</Button>}
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                      <Label htmlFor="video-skin-upload">Upload Video Skin</Label>
                      <Input id="video-skin-upload" type="file" accept="video/*" onChange={handleVideoSkinUpload} />
                      {theme.pageVideoSkin && <Button variant="outline" size="sm" onClick={removeVideoSkin}>Remove Video Skin</Button>}
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label htmlFor="opacity-slider">Page Background Opacity</Label>
                    <Slider
                      id="opacity-slider"
                      value={[theme.pageOpacity]}
                      min={0}
                      max={1}
                      step={0.05}
                      onValueChange={(v) => handleOpacityChange('pageOpacity', v)}
                    />
                    <span className="text-sm text-muted-foreground text-center">{Math.round(theme.pageOpacity * 100)}%</span>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="default-colors">
              <AccordionTrigger className="text-base">Default Colors</AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-1 gap-4 pt-2">
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label htmlFor="header-bg">Header Background</Label>
                    <input type="color" id="header-bg" value={theme.headerBg || '#ffffff'} onChange={(e) => handleColorChange('headerBg', e.target.value)} className="w-full h-10 p-1 border border-input rounded-md cursor-pointer bg-card" />
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label htmlFor="footer-bg">Footer Background</Label>
                    <input type="color" id="footer-bg" value={theme.footerBg || '#ffffff'} onChange={(e) => handleColorChange('footerBg', e.target.value)} className="w-full h-10 p-1 border border-input rounded-md cursor-pointer bg-card" />
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label htmlFor="block-bg">Block Background</Label>
                    <input type="color" id="block-bg" value={theme.blockBg || '#ffffff'} onChange={(e) => handleColorChange('blockBg', e.target.value)} className="w-full h-10 p-1 border border-input rounded-md cursor-pointer bg-card" />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="header-background">
              <AccordionTrigger className="text-base">Header Background</AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-1 gap-4 pt-2">
                  <h4 className="font-semibold">Header Background Media</h4>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label htmlFor="header-skin-upload">Upload Image</Label>
                    <Input id="header-skin-upload" type="file" accept="image/*" onChange={handleHeaderImageUpload} />
                    {theme.headerBgImage && <Button variant="outline" size="sm" onClick={removeHeaderImage}>Remove Image</Button>}
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label htmlFor="header-video-skin-upload">Upload Video</Label>
                    <Input id="header-video-skin-upload" type="file" accept="video/*" onChange={handleHeaderVideoUpload} />
                    {theme.headerBgVideo && <Button variant="outline" size="sm" onClick={removeHeaderVideo}>Remove Video</Button>}
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label htmlFor="header-opacity-slider">Header Background Opacity</Label>
                    <Slider id="header-opacity-slider" value={[theme.headerOpacity]} min={0} max={1} step={0.05} onValueChange={(v) => handleOpacityChange('headerOpacity', v)} />
                    <span className="text-sm text-muted-foreground text-center">{Math.round(theme.headerOpacity * 100)}%</span>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="footer-background">
              <AccordionTrigger className="text-base">Footer Background</AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-1 gap-4 pt-2">
                  <h4 className="font-semibold">Footer Background Media</h4>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label htmlFor="footer-skin-upload">Upload Image</Label>
                    <Input id="footer-skin-upload" type="file" accept="image/*" onChange={handleFooterImageUpload} />
                    {theme.footerBgImage && <Button variant="outline" size="sm" onClick={removeFooterImage}>Remove Image</Button>}
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label htmlFor="footer-video-skin-upload">Upload Video</Label>
                    <Input id="footer-video-skin-upload" type="file" accept="video/*" onChange={handleFooterVideoUpload} />
                    {theme.footerBgVideo && <Button variant="outline" size="sm" onClick={removeFooterVideo}>Remove Video</Button>}
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label htmlFor="footer-opacity-slider">Footer Background Opacity</Label>
                    <Slider id="footer-opacity-slider" value={[theme.footerOpacity]} min={0} max={1} step={0.05} onValueChange={(v) => handleOpacityChange('footerOpacity', v)} />
                    <span className="text-sm text-muted-foreground text-center">{Math.round(theme.footerOpacity * 100)}%</span>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="typography">
              <AccordionTrigger className="text-base">Typography</AccordionTrigger>
              <AccordionContent>
                 <div className="grid grid-cols-1 gap-4 pt-2">
                  <h4 className="font-semibold">Custom Fonts</h4>
                    <div className="grid grid-cols-1 items-center gap-2">
                        <Label htmlFor="font-upload">Upload Fonts (ZIP)</Label>
                        <Input id="font-upload" type="file" accept=".zip" onChange={handleFontUpload} className="text-xs"/>
                        <p className="text-xs text-muted-foreground">Upload a .zip file containing .ttf, .otf, .woff, or .woff2 files.</p>
                    </div>
                  <Separator />
                  <h4 className="font-semibold">Installed Fonts</h4>
                  <div className="space-y-2">
                    {fonts.filter(Boolean).map(font => (
                      <div key={font.value} className="flex items-center justify-between bg-muted p-2 rounded-md">
                        <span className="text-sm font-medium" style={{ fontFamily: font.isCustom ? font.family : 'inherit' }}>
                          {font.name}
                        </span>
                        {font.isCustom && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => deleteCustomFont(font.value)}
                            title={`Delete ${font.name}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                 </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="menu">
              <AccordionTrigger className="text-base">MENU</AccordionTrigger>
              <AccordionContent>
                 <div className="grid grid-cols-1 gap-4 pt-2">
                  <h4 className="font-semibold">Menu Items</h4>
                  <div className="space-y-2">
                    {menuItems && menuItems.map(item => (
                      <div key={item.id} className="flex items-center justify-between bg-muted p-2 rounded-md">
                        <span className="text-sm">{item.name}</span>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteMenuItem(item.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                      <Input 
                        placeholder="New category name"
                        value={newMenuItemName}
                        onChange={(e) => setNewMenuItemName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddMenuItem()}
                      />
                      <Button onClick={handleAddMenuItem}>Add</Button>
                  </div>
                  <Separator className="my-2" />
                  <h4 className="font-semibold">Menu Styling</h4>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label>Font Family</Label>
                    <Select value={theme.menuFontFamily} onValueChange={(v) => setTheme(p => ({...p, menuFontFamily: v}))}>
                      <SelectTrigger><SelectValue placeholder="Select font" /></SelectTrigger>
                      <SelectContent>
                        {fonts.filter(Boolean).map(font => (
                            <SelectItem key={font.value} value={font.family} style={{fontFamily: font.isCustom ? font.family : 'inherit'}} className={!font.isCustom ? font.className : ''}>
                                {font.name}
                            </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label>Font Color</Label>
                    <input type="color" value={theme.menuFontColor || '#000000'} onChange={(e) => handleColorChange('menuFontColor', e.target.value)} className="w-full h-10 p-1 border border-input rounded-md cursor-pointer bg-card" />
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label>Font Size</Label>
                    <Slider 
                        value={[theme.menuFontSize || 14]} 
                        min={10} 
                        max={24} 
                        step={1} 
                        onValueChange={(v) => setTheme(p => ({...p, menuFontSize: v[0]}))}
                    />
                    <span className="text-sm text-muted-foreground text-center">{theme.menuFontSize || 14}px</span>
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label>Alignment</Label>
                    <Select value={theme.menuJustifyContent} onValueChange={(v: any) => setTheme(p => ({...p, menuJustifyContent: v}))}>
                       <SelectTrigger><SelectValue placeholder="Select alignment" /></SelectTrigger>
                       <SelectContent>
                         <SelectItem value="flex-start">Left</SelectItem>
                         <SelectItem value="center">Center</SelectItem>
                         <SelectItem value="flex-end">Right</SelectItem>
                         <SelectItem value="space-between">Space Between</SelectItem>
                       </SelectContent>
                    </Select>
                  </div>
                 </div>
              </AccordionContent>
            </AccordionItem>

          </Accordion>
        </div>
      </SheetContent>
    </Sheet>
  )
}
