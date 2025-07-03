
"use client"

import { Puzzle, Settings, Menu as MenuIcon, ChevronDown, Upload, Trash2, Bold, Italic, Monitor, Tablet, Smartphone } from 'lucide-react';
import Image from 'next/image'
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useContext, useState, useRef } from 'react';
import SettingsPanel from '../workspace/SettingsPanel';
import { ThemeContext } from '@/context/ThemeContext';
import { NavigationContext } from '@/context/NavigationContext';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Label } from '../ui/label';
import { Slider } from '../ui/slider';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { useStoredFile } from '@/hooks/useStoredFile';
import { Skeleton } from '../ui/skeleton';
import { useFonts } from '@/context/FontContext';
import { useView } from '@/context/ViewContext';

const NavLinks = ({ items, isMobile = false, onLinkClick, fontFamily, fontColor, fontSize }: { items: any[], isMobile?: boolean, onLinkClick?: () => void, fontFamily?: string, fontColor?: string, fontSize?: number }) => {
  if (!items || items.length === 0) return null;
  const fontContext = useFonts();
  
  if (!fontContext) return null;
  
  const { fonts } = fontContext;
  const selectedFont = fonts && fonts.find(f => f && f.family === fontFamily);
  const isCustomFont = selectedFont?.isCustom;
  const linkClassName = !isCustomFont ? selectedFont?.className : '';

  const LinkComponent = ({ item, className }: { item: any, className?: string }) => (
    <Button variant="ghost" asChild 
      className={cn(className, linkClassName)} 
      style={{ 
        color: fontColor, 
        fontFamily: isCustomFont ? fontFamily : undefined,
        fontSize: fontSize ? `${fontSize}px` : undefined
      }}
    >
      <Link href={item.path} onClick={onLinkClick}>{item.name}</Link>
    </Button>
  );

  if (isMobile) {
    return (
      <Accordion type="multiple" className="w-full">
        {items.map((item) => (
          <AccordionItem value={item.id} key={item.id}>
            {item.subItems && item.subItems.length > 0 ? (
              <>
                <AccordionTrigger 
                  className={cn("flex justify-between w-full py-2 px-4 text-left", linkClassName)} 
                  style={{ 
                    color: fontColor, 
                    fontFamily: isCustomFont ? fontFamily : undefined,
                    fontSize: fontSize ? `${fontSize}px` : undefined
                  }}
                >
                  {item.name}
                </AccordionTrigger>
                <AccordionContent>
                  <div className="flex flex-col pl-4 border-l">
                    <LinkComponent item={item} className="w-full justify-start"/>
                    {item.subItems.map((subItem: any) => (
                      <LinkComponent key={subItem.id} item={subItem} className="w-full justify-start text-muted-foreground"/>
                    ))}
                  </div>
                </AccordionContent>
              </>
            ) : (
              <LinkComponent item={item} className="w-full justify-start py-2 px-4"/>
            )}
          </AccordionItem>
        ))}
      </Accordion>
    )
  }

  return (
    <>
      {items.map((item) => (
        item.subItems && item.subItems.length > 0 ? (
          <Popover key={item.id}>
            <PopoverTrigger asChild>
              <Button variant="ghost" 
                className={cn(linkClassName)} 
                style={{ 
                  color: fontColor, 
                  fontFamily: isCustomFont ? fontFamily : undefined,
                  fontSize: fontSize ? `${fontSize}px` : undefined
                }}
              >
                {item.name} <ChevronDown className="h-4 w-4 ml-1" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 p-1">
              <div className="flex flex-col">
                <LinkComponent item={item} />
                <div className='pl-2'>
                  {item.subItems.map((subItem: any) => (
                    <LinkComponent key={subItem.id} item={subItem} className="text-muted-foreground" />
                  ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>
        ) : (
          <LinkComponent key={item.id} item={item} />
        )
      ))}
    </>
  );
};

const Header = () => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const themeContext = useContext(ThemeContext);
  const navContext = useContext(NavigationContext);
  const fontContext = useFonts();
  const { isAuthenticated } = useAuth();
  const { viewMode, setViewMode } = useView();
  const logoInputRef = useRef<HTMLInputElement>(null);

  if (themeContext === undefined || navContext === undefined || fontContext === undefined) {
    return null;
  }

  const { theme, setTheme, isLoaded } = themeContext
  const { menuItems } = navContext;
  const { fonts } = fontContext;
  
  const displayLogoSrc = useStoredFile(theme.logoSrc);
  const displayHeaderBgImage = useStoredFile(theme.headerBgImage);
  const displayHeaderBgVideo = useStoredFile(theme.headerBgVideo);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (readEvent) => {
            const result = readEvent.target?.result as string;
            setTheme(prev => ({ ...prev, logoSrc: result }));
        }
        reader.readAsDataURL(file);
    }
  };

  const removeLogo = () => {
    setTheme(t => ({...t, logoSrc: null}));
  };
  
  const handleTitleStyleToggle = (style: 'fontWeight' | 'fontStyle') => {
    if (style === 'fontWeight') {
        setTheme(t => ({...t, titleWeight: t.titleWeight === 'bold' ? 'normal' : 'bold'}));
    }
    if (style === 'fontStyle') {
        setTheme(t => ({...t, titleStyle: t.titleStyle === 'italic' ? 'normal' : 'italic'}));
    }
  };
  
  const selectedTitleFont = fonts && fonts.find(f => f && f.family === theme.titleFont);
  const isCustomTitleFont = selectedTitleFont?.isCustom;

  const selectedMenuFont = fonts && fonts.find(f => f && f.family === theme.menuFontFamily);
  const isCustomMenuFont = selectedMenuFont?.isCustom;
  const menuLinkClassName = !isCustomMenuFont ? selectedMenuFont?.className : '';

  return (
    <>
      <header 
        className="sticky top-0 z-50 w-full border-b relative overflow-hidden"
      >
        {!(displayHeaderBgImage || displayHeaderBgVideo) && (
          <div 
            className="absolute inset-0 backdrop-blur-sm z-[-2]" 
            style={{ 
              backgroundColor: theme.headerBg || 'hsl(var(--card))',
              opacity: theme.headerOpacity
            }}
          />
        )}

        {displayHeaderBgImage && (
            <div className="absolute inset-0 z-[-1] bg-cover bg-center" style={{ backgroundImage: `url(${displayHeaderBgImage})`, opacity: theme.headerOpacity }} />
        )}
        {displayHeaderBgVideo && (
            <video
            key={displayHeaderBgVideo}
            autoPlay
            loop
            muted
            playsInline
            src={displayHeaderBgVideo}
            className="absolute inset-0 z-[-1] w-full h-full object-cover"
            style={{ opacity: theme.headerOpacity }}
            />
        )}

        <div className="container flex h-auto py-2 items-center justify-between px-4">
          <div className='flex items-center gap-2'>
            { !isLoaded ? (
              <>
                <Skeleton className="h-8 w-8" />
                <Skeleton className="h-6 w-32" />
              </>
            ) : (
              <>
                <Popover>
                  <PopoverTrigger asChild disabled={!isAuthenticated}>
                    <Link href="/" className={cn("p-1 rounded-md", isAuthenticated && "hover:bg-muted cursor-pointer")} title="Go to Homepage / Customize Logo">
                      <div>
                        {displayLogoSrc ? (
                          <Image src={displayLogoSrc} alt="Logo" width={theme.logoWidth} height={theme.logoHeight} className="object-contain" style={{ maxHeight: '64px', maxWidth: '200px' }} unoptimized/>
                        ) : (
                          <Puzzle className="h-8 w-8 text-primary" />
                        )}
                      </div>
                    </Link>
                  </PopoverTrigger>
                  <PopoverContent className="w-80" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); }}>
                    <div className="grid gap-4">
                      <div className="space-y-2">
                        <h4 className="font-medium leading-none">Customize Logo</h4>
                        <p className="text-sm text-muted-foreground">Upload and resize your logo.</p>
                      </div>
                      <div className="grid gap-4">
                        <Button variant="outline" onClick={() => logoInputRef.current?.click()}>
                          <Upload className="mr-2 h-4 w-4" /> Upload Image
                        </Button>
                        <Input type="file" accept="image/*" ref={logoInputRef} className="hidden" onChange={handleLogoUpload} />

                        <div className="grid gap-2">
                          <Label>Width ({theme.logoWidth}px)</Label>
                          <Slider value={[theme.logoWidth]} onValueChange={(v) => setTheme(t => ({...t, logoWidth: v[0]}))} min={20} max={200} step={1} />
                        </div>
                        <div className="grid gap-2">
                          <Label>Height ({theme.logoHeight}px)</Label>
                          <Slider value={[theme.logoHeight]} onValueChange={(v) => setTheme(t => ({...t, logoHeight: v[0]}))} min={20} max={100} step={1} />
                        </div>
                        {theme.logoSrc && (
                          <Button variant="destructive" size="sm" onClick={removeLogo}>
                            <Trash2 className="mr-2 h-4 w-4" /> Remove Logo
                          </Button>
                        )}
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>

                <Popover>
                  <PopoverTrigger asChild disabled={!isAuthenticated}>
                    <Link href="/" className={cn("p-1 rounded-md", isAuthenticated && "hover:bg-muted cursor-pointer")} title="Go to Homepage / Customize Title">
                      <span
                        className={cn(
                          "text-xl",
                          !isCustomTitleFont && selectedTitleFont?.className,
                          theme.titleWeight === 'bold' && 'font-bold',
                          theme.titleStyle === 'italic' && 'italic',
                        )}
                        style={{ 
                          fontSize: `${theme.titleSize}px`, 
                          fontFamily: isCustomTitleFont ? theme.titleFont : undefined,
                          color: theme.titleColor || undefined,
                        }}
                      >
                        {theme.titleText}
                      </span>
                    </Link>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="grid gap-4">
                      <div className="space-y-2">
                        <h4 className="font-medium leading-none">Customize Title</h4>
                        <p className="text-sm text-muted-foreground">Edit the site title and its style.</p>
                      </div>
                      <div className="grid gap-4">
                        <div className="grid gap-2">
                          <Label>Text</Label>
                          <Input 
                            value={theme.titleText} 
                            onChange={(e) => setTheme(t => ({...t, titleText: e.target.value}))} 
                            className="h-8"
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label>Font</Label>
                          <Select
                            value={theme.titleFont}
                            onValueChange={(value) => setTheme(t => ({...t, titleFont: value}))}
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue placeholder="Select a font" />
                            </SelectTrigger>
                            <SelectContent>
                              {fonts && fonts.filter(Boolean).map(font => (
                                <SelectItem key={font.value} value={font.family} style={{fontFamily: font.isCustom ? font.family : 'inherit'}} className={!font.isCustom ? font.className : ''}>
                                  {font.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label>Size ({theme.titleSize}px)</Label>
                          <Slider 
                            value={[theme.titleSize]} 
                            onValueChange={(v) => setTheme(t => ({...t, titleSize: v[0]}))} 
                            min={12} max={48} step={1} 
                          />
                        </div>
                        <div className="grid gap-2">
                            <Label>Color</Label>
                            <Input
                                type="color"
                                value={theme.titleColor || '#000000'}
                                onChange={(e) => setTheme(t => ({...t, titleColor: e.target.value}))}
                                className="h-9 p-1 bg-card"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                          <Label>Style</Label>
                          <Button 
                            variant={theme.titleWeight === 'bold' ? 'secondary' : 'outline'} 
                            size="icon" 
                            className="h-8 w-8"
                            onClick={() => handleTitleStyleToggle('fontWeight')}
                          >
                            <Bold className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant={theme.titleStyle === 'italic' ? 'secondary' : 'outline'} 
                            size="icon" 
                            className="h-8 w-8"
                            onClick={() => handleTitleStyleToggle('fontStyle')}
                          >
                            <Italic className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </>
            )}
          </div>
          
          {isAuthenticated && (
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden md:flex">
              <div className="flex items-center gap-1 bg-background border rounded-full p-1 shadow-sm">
                <Button variant={viewMode === 'desktop' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8 rounded-full" onClick={() => setViewMode('desktop')} title="Desktop View">
                  <Monitor className="h-4 w-4" />
                </Button>
                <Button variant={viewMode === 'tablet' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8 rounded-full" onClick={() => setViewMode('tablet')} title="Tablet View">
                  <Tablet className="h-4 w-4" />
                </Button>
                <Button variant={viewMode === 'mobile' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8 rounded-full" onClick={() => setViewMode('mobile')} title="Mobile View">
                  <Smartphone className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 flex-grow" style={{justifyContent: theme.menuJustifyContent}}>
            <nav className="hidden md:flex items-center space-x-1 text-sm font-medium">
              <Button variant="ghost" asChild className={cn(menuLinkClassName)} style={{color: theme.menuFontColor, fontFamily: isCustomMenuFont ? theme.menuFontFamily : undefined, fontSize: theme.menuFontSize ? `${theme.menuFontSize}px` : undefined}}><Link href="/">Home</Link></Button>
              <NavLinks items={menuItems} fontFamily={theme.menuFontFamily} fontColor={theme.menuFontColor} fontSize={theme.menuFontSize} />
            </nav>
            <div className="hidden md:flex items-center gap-2">
              <Button>Get Started</Button>
              {isAuthenticated && (
                <Button variant="outline" size="icon" onClick={() => setIsSettingsOpen(true)}>
                  <Settings className="h-5 w-5" />
                  <span className="sr-only">Open Settings</span>
                </Button>
              )}
            </div>
            <div className="md:hidden flex items-center">
              {isAuthenticated && (
                <Button variant="outline" size="icon" onClick={() => setIsSettingsOpen(true)} className="mr-2">
                  <Settings className="h-5 w-5" />
                  <span className="sr-only">Open Settings</span>
                </Button>
               )}
              <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon">
                    <MenuIcon className="h-5 w-5" />
                    <span className="sr-only">Open Menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <div className="flex flex-col space-y-4 pt-8">
                    <Button variant="ghost" asChild className="w-full justify-start py-2 px-4" style={{fontSize: theme.menuFontSize ? `${theme.menuFontSize}px` : undefined}}><Link href="/" onClick={() => setIsMobileMenuOpen(false)}>Home</Link></Button>
                    <NavLinks items={menuItems} isMobile onLinkClick={() => setIsMobileMenuOpen(false)} fontFamily={theme.menuFontFamily} fontColor={theme.menuFontColor} fontSize={theme.menuFontSize}/>
                    <Button className="mt-4">Get Started</Button>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>
      <SettingsPanel open={isSettingsOpen} onOpenChange={setIsSettingsOpen} />
    </>
  );
};

export default Header;
