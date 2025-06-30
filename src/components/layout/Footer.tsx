"use client"

import { Twitter, Instagram, Linkedin, Puzzle } from 'lucide-react';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { useContext } from 'react';
import { ThemeContext } from '@/context/ThemeContext';
import { FooterContext } from '@/context/FooterContext';
import { SocialIcon } from '../icons/SocialIcons';

const Footer = () => {
  const themeContext = useContext(ThemeContext);
  const footerContext = useContext(FooterContext);

  if (themeContext === undefined) {
    throw new Error("Footer must be used within a ThemeProvider");
  }
  if (footerContext === undefined) {
    throw new Error("Footer must be used within a FooterProvider");
  }

  const { theme } = themeContext;
  const { footerData } = footerContext;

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
              <h4 className="font-semibold mb-2">Company</h4>
               <ul className="space-y-2">
                {footerData.companyLinks.map(link => (
                  <li key={link.id}>
                    <Link href={link.url} className="text-sm text-muted-foreground hover:text-primary" target="_blank" rel="noopener noreferrer">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="flex flex-col items-center md:items-end">
             <h4 className="font-semibold mb-2">Follow Us</h4>
             <div className="flex gap-2">
                {footerData.socialLinks.map(link => (
                   <Button key={link.id} variant="ghost" size="icon" asChild>
                     <Link href={link.url} aria-label={link.name} target="_blank" rel="noopener noreferrer">
                       <SocialIcon name={link.name} className="h-5 w-5 text-muted-foreground" />
                     </Link>
                   </Button>
                ))}
              </div>
          </div>
        </div>
        <Separator className="my-6" />
        <div className="text-center text-sm text-muted-foreground">
          <p>&copy; {footerData.creationYear} {footerData.copyrightText}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
