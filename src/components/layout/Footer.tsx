"use client"

import { Twitter, Instagram, Linkedin, Puzzle } from 'lucide-react';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { useContext } from 'react';
import { ThemeContext } from '@/context/ThemeContext';

const Footer = () => {
  const themeContext = useContext(ThemeContext)

  if (themeContext === undefined) {
    throw new Error("Footer must be used within a ThemeProvider")
  }

  const { theme } = themeContext

  return (
    <footer 
      className="bg-card text-card-foreground border-t"
      style={{ backgroundColor: theme.footerBg || undefined }}
    >
      <div className="container py-8 px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col items-center md:items-start gap-2">
            <div className="flex items-center gap-2">
              <Puzzle className="h-6 w-6 text-primary" />
              <h3 className="font-headline text-lg font-bold">Page Weaver</h3>
            </div>
            <p className="text-sm text-muted-foreground text-center md:text-left">Craft your web, your way. Visually design and build modern websites without writing code.</p>
          </div>
          <div className="flex justify-around">
            <div>
              <h4 className="font-semibold mb-2">Navigate</h4>
              <ul className="space-y-2">
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Home</Link></li>
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Features</Link></li>
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Templates</Link></li>
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Legal</h4>
              <ul className="space-y-2">
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Privacy Policy</Link></li>
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col items-center md:items-end">
             <h4 className="font-semibold mb-2">Follow Us</h4>
             <div className="flex gap-4">
                <Button variant="ghost" size="icon" asChild>
                  <Link href="#" aria-label="Twitter"><Twitter className="h-5 w-5 text-muted-foreground" /></Link>
                </Button>
                <Button variant="ghost" size="icon" asChild>
                  <Link href="#" aria-label="Instagram"><Instagram className="h-5 w-5 text-muted-foreground" /></Link>
                </Button>
                <Button variant="ghost" size="icon" asChild>
                  <Link href="#" aria-label="LinkedIn"><Linkedin className="h-5 w-5 text-muted-foreground" /></Link>
                </Button>
              </div>
          </div>
        </div>
        <Separator className="my-6" />
        <div className="text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Page Weaver. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
