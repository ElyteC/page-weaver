"use client"

import { Puzzle, Settings, Menu as MenuIcon, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useContext, useState } from 'react';
import SettingsPanel from '../workspace/SettingsPanel';
import { ThemeContext } from '@/context/ThemeContext';
import { NavigationContext } from '@/context/NavigationContext';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';

const NavLinks = ({ items, isMobile = false, onLinkClick }: { items: any[], isMobile?: boolean, onLinkClick?: () => void }) => {
  if (!items || items.length === 0) return null;

  const LinkComponent = ({ item, className }: { item: any, className?: string }) => (
    <Button variant="ghost" asChild className={className}>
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
                <AccordionTrigger className="flex justify-between w-full py-2 px-4 text-left">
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
              <Button variant="ghost">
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
  
  const themeContext = useContext(ThemeContext)
  const navContext = useContext(NavigationContext)

  if (themeContext === undefined) {
    throw new Error("Header must be used within a ThemeProvider");
  }
  if (navContext === undefined) {
    throw new Error("Header must be used within a NavigationProvider");
  }

  const { theme } = themeContext
  const { menuItems } = navContext;

  return (
    <>
      <header 
        className="sticky top-0 z-50 w-full border-b bg-card/80 backdrop-blur-sm"
        style={{ backgroundColor: theme.headerBg || undefined }}
      >
        <div className="container flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <Puzzle className="h-7 w-7 text-primary" />
            <span className="font-headline text-xl font-bold">Page Weaver</span>
          </Link>
          <div className="flex items-center gap-2">
            <nav className="hidden md:flex items-center space-x-1 text-sm font-medium">
              <Button variant="ghost" asChild><Link href="/">Home</Link></Button>
              <NavLinks items={menuItems} />
            </nav>
            <div className="hidden md:flex items-center gap-2">
              <Button>Get Started</Button>
              <Button variant="outline" size="icon" onClick={() => setIsSettingsOpen(true)}>
                <Settings className="h-5 w-5" />
                <span className="sr-only">Open Settings</span>
              </Button>
            </div>
            <div className="md:hidden flex items-center">
               <Button variant="outline" size="icon" onClick={() => setIsSettingsOpen(true)} className="mr-2">
                <Settings className="h-5 w-5" />
                <span className="sr-only">Open Settings</span>
              </Button>
              <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon">
                    <MenuIcon className="h-5 w-5" />
                    <span className="sr-only">Open Menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <div className="flex flex-col space-y-4 pt-8">
                    <Button variant="ghost" asChild className="w-full justify-start py-2 px-4"><Link href="/" onClick={() => setIsMobileMenuOpen(false)}>Home</Link></Button>
                    <NavLinks items={menuItems} isMobile onLinkClick={() => setIsMobileMenuOpen(false)} />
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
