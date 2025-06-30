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
import { Separator } from '@/components/ui/separator'
import { NavigationContext } from '@/context/NavigationContext'
import { Plus, Trash2 } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { generateDbKey, slugify } from '@/lib/utils'
import { deleteFile, saveFile } from '@/lib/indexedDB'
import { FooterContext } from '@/context/FooterContext'
import { socialIconsList } from '../icons/SocialIcons'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'

const generateId = () => `id-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

interface SettingsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const FooterSettings = () => {
  const footerContext = useContext(FooterContext);
  if (!footerContext) {
    throw new Error("FooterSettings must be used within a FooterProvider");
  }

  const { footerData, setFooterData } = footerContext;

  const handleSocialChange = (index: number, field: 'name' | 'url', value: string) => {
    const newSocialLinks = [...footerData.socialLinks];
    newSocialLinks[index] = { ...newSocialLinks[index], [field]: value };
    setFooterData(prev => ({ ...prev, socialLinks: newSocialLinks }));
  };

  const addSocialLink = () => {
    const newLink = { id: generateId(), name: 'Twitter', url: '#' };
    setFooterData(prev => ({ ...prev, socialLinks: [...prev.socialLinks, newLink] }));
  };

  const deleteSocialLink = (id: string) => {
    setFooterData(prev => ({ ...prev, socialLinks: prev.socialLinks.filter(l => l.id !== id) }));
  };

  const handleCompanyLinkChange = (index: number, field: 'name' | 'url', value: string) => {
    const newCompanyLinks = [...footerData.companyLinks];
    newCompanyLinks[index] = { ...newCompanyLinks[index], [field]: value };
    setFooterData(prev => ({ ...prev, companyLinks: newCompanyLinks }));
  };

  const addCompanyLink = () => {
    const newLink = { id: generateId(), name: 'New Link', url: '#' };
    setFooterData(prev => ({ ...prev, companyLinks: [...prev.companyLinks, newLink] }));
  };

  const deleteCompanyLink = (id: string) => {
    setFooterData(prev => ({ ...prev, companyLinks: prev.companyLinks.filter(l => l.id !== id) }));
  };

  const handleCopyrightChange = (field: 'creationYear' | 'copyrightText', value: string) => {
    setFooterData(prev => ({...prev, [field]: value }));
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <h4 className="font-semibold">Footer Settings</h4>

      <div className="space-y-4">
        <div>
          <Label className="font-medium text-sm text-muted-foreground">Social Links</Label>
          <div className="space-y-2 mt-2">
            {footerData.socialLinks.map((link, index) => (
              <div key={link.id} className="flex items-center gap-2 p-2 border rounded-md">
                <div className="flex-grow space-y-2">
                  <Select onValueChange={(value) => handleSocialChange(index, 'name', value)} value={link.name}>
                    <SelectTrigger className="h-9"><SelectValue placeholder="Select Icon" /></SelectTrigger>
                    <SelectContent>
                      {socialIconsList.map(icon => <SelectItem key={icon.name} value={icon.name}>{icon.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Input value={link.url} onChange={(e) => handleSocialChange(index, 'url', e.target.value)} placeholder="URL (e.g., https://twitter.com/user)" className="h-9" />
                </div>
                <Button onClick={() => deleteSocialLink(link.id)} variant="ghost" size="icon" className="text-destructive h-9 w-9 flex-shrink-0"><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
          </div>
          <Button onClick={addSocialLink} variant="outline" size="sm" className="mt-2 w-full"><Plus className="mr-2 h-4 w-4" /> Add Social Link</Button>
        </div>

        <Separator />
        
        <div>
          <Label className="font-medium text-sm text-muted-foreground">Company Links</Label>
          <div className="space-y-2 mt-2">
            {footerData.companyLinks.map((link, index) => (
              <div key={link.id} className="flex items-center gap-2 p-2 border rounded-md">
                 <div className="flex-grow space-y-2">
                  <Input value={link.name} onChange={(e) => handleCompanyLinkChange(index, 'name', e.target.value)} placeholder="Link Name" className="h-9" />
                  <Input value={link.url} onChange={(e) => handleCompanyLinkChange(index, 'url', e.target.value)} placeholder="URL" className="h-9"/>
                </div>
                <Button onClick={() => deleteCompanyLink(link.id)} variant="ghost" size="icon" className="text-destructive h-9 w-9 flex-shrink-0"><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
          </div>
          <Button onClick={addCompanyLink} variant="outline" size="sm" className="mt-2 w-full"><Plus className="mr-2 h-4 w-4" /> Add Company Link</Button>
        </div>
        
        <Separator />

        <div>
          <Label className="font-medium text-sm text-muted-foreground">Copyright</Label>
          <div className="space-y-2 mt-2">
            <div className="flex items-center gap-2">
              <Input value={footerData.creationYear} onChange={(e) => handleCopyrightChange('creationYear', e.target.value)} placeholder="Year" className="h-9 w-24" />
              <Input value={footerData.copyrightText} onChange={(e) => handleCopyrightChange('copyrightText', e.target.value)} placeholder="Copyright Text" className="h-9 flex-grow" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


const NavigationSettings = () => {
  const navContext = useContext(NavigationContext);
  if (!navContext) {
    throw new Error("NavigationSettings must be used within a NavigationProvider");
  }

  const { menuItems, addMenuItem, updateMenuItem, deleteMenuItem, addSubItem } = navContext;
  const [newItemName, setNewItemName] = useState("");

  const handleAddMenuItem = () => {
    if (newItemName.trim()) {
      addMenuItem(newItemName.trim());
      setNewItemName("");
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4">
      <h4 className="font-semibold">Navigation Menu</h4>
      
      <Accordion type="multiple" className="w-full">
        {menuItems.map((item) => (
          <AccordionItem value={item.id} key={item.id}>
            <AccordionTrigger>
              <span className="flex-1 text-left font-medium">{item.name}</span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4 pl-2 pt-2">
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Rename category..."
                    value={item.name}
                    onChange={(e) => updateMenuItem(item.id, { name: e.target.value })}
                    className="h-9"
                  />
                  <Button size="icon" variant="ghost" onClick={() => deleteMenuItem(item.id)} className="text-destructive h-9 w-9 flex-shrink-0">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                
                <Separator />

                <h5 className="font-medium text-sm text-muted-foreground pt-2">Sub-items</h5>
                <div className="space-y-2">
                  {item.subItems.map((subItem) => (
                    <div key={subItem.id} className="flex items-center gap-2">
                      <Input
                        value={subItem.name}
                        onChange={(e) => updateMenuItem(subItem.id, { name: e.target.value })}
                        className="h-8 text-sm"
                      />
                      <Button size="icon" variant="ghost" onClick={() => deleteMenuItem(subItem.id)} className="text-destructive h-8 w-8 flex-shrink-0">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <Button size="sm" variant="outline" className="w-full" onClick={() => {
                  const subItemName = prompt("Enter sub-item name:");
                  if (subItemName) addSubItem(item.id, subItemName);
                }}>
                  <Plus className="h-4 w-4 mr-2" /> Add Sub-item
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <div className="flex items-center gap-2 pt-4">
        <Input
          placeholder="New menu category..."
          value={newItemName}
          onChange={(e) => setNewItemName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddMenuItem()}
        />
        <Button onClick={handleAddMenuItem}>Add Category</Button>
      </div>
    </div>
  );
};


export default function SettingsPanel({ open, onOpenChange }: SettingsPanelProps) {
  const context = useContext(ThemeContext)

  if (!context) {
    throw new Error("SettingsPanel must be used within a ThemeProvider")
  }

  const { theme, setTheme } = context

  const handleColorChange = (key: 'headerBg' | 'footerBg' | 'blockBg', value: string) => {
    setTheme(prev => ({ ...prev, [key]: value }))
  }

  const handleOpacityChange = (value: number[]) => {
    setTheme(prev => ({ ...prev, pageOpacity: value[0] }))
  }

  const handleImageSkinUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (theme.pageSkin?.startsWith('db:')) await deleteFile(theme.pageSkin);
      if (theme.pageVideoSkin?.startsWith('db:')) await deleteFile(theme.pageVideoSkin);
      const dbKey = generateDbKey('db:pageskin');
      await saveFile(dbKey, file);
      setTheme(prev => ({ ...prev, pageSkin: dbKey, pageVideoSkin: null }))
    }
  }

  const removeImageSkin = async () => {
    if (theme.pageSkin?.startsWith('db:')) await deleteFile(theme.pageSkin);
    setTheme(t => ({...t, pageSkin: null}));
  }
  
  const handleVideoSkinUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (theme.pageSkin?.startsWith('db:')) await deleteFile(theme.pageSkin);
      if (theme.pageVideoSkin?.startsWith('db:')) await deleteFile(theme.pageVideoSkin);
      const dbKey = generateDbKey('db:pagevideo');
      await saveFile(dbKey, file);
      setTheme(prev => ({ ...prev, pageVideoSkin: dbKey, pageSkin: null }))
    }
  }

  const removeVideoSkin = async () => {
    if (theme.pageVideoSkin?.startsWith('db:')) await deleteFile(theme.pageVideoSkin);
    setTheme(t => ({...t, pageVideoSkin: null}));
  }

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
          <Accordion type="multiple" className="w-full">
            <AccordionItem value="navigation">
              <AccordionTrigger className="text-base">Navigation</AccordionTrigger>
              <AccordionContent>
                <NavigationSettings />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="colors">
              <AccordionTrigger className="text-base">Colors & Skin</AccordionTrigger>
              <AccordionContent>
                 <div className="grid grid-cols-1 gap-4 pt-2">
                  <h4 className="font-semibold">Colors</h4>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label htmlFor="header-bg">Header Background</Label>
                    <input
                      type="color"
                      id="header-bg"
                      value={theme.headerBg || '#ffffff'}
                      onChange={(e) => handleColorChange('headerBg', e.target.value)}
                      className="w-full h-10 p-1 border border-input rounded-md cursor-pointer bg-card"
                    />
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label htmlFor="footer-bg">Footer Background</Label>
                    <input
                      type="color"
                      id="footer-bg"
                      value={theme.footerBg || '#ffffff'}
                      onChange={(e) => handleColorChange('footerBg', e.target.value)}
                      className="w-full h-10 p-1 border border-input rounded-md cursor-pointer bg-card"
                    />
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label htmlFor="block-bg">Default Block Background</Label>
                    <input
                      type="color"
                      id="block-bg"
                      value={theme.blockBg || '#ffffff'}
                      onChange={(e) => handleColorChange('blockBg', e.target.value)}
                      className="w-full h-10 p-1 border border-input rounded-md cursor-pointer bg-card"
                    />
                  </div>
                  <Separator className="my-2" />
                  <h4 className="font-semibold">Page Skin & Opacity</h4>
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
                      defaultValue={[theme.pageOpacity]}
                      min={0}
                      max={1}
                      step={0.05}
                      onValueChange={handleOpacityChange}
                    />
                    <span className="text-sm text-muted-foreground text-center">{Math.round(theme.pageOpacity * 100)}%</span>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
             <AccordionItem value="footer">
              <AccordionTrigger className="text-base">Footer</AccordionTrigger>
              <AccordionContent>
                <FooterSettings />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </SheetContent>
    </Sheet>
  )
}
