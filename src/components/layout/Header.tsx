"use client"

import { Puzzle, Settings } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useContext, useState } from 'react';
import SettingsPanel from '../workspace/SettingsPanel';
import { ThemeContext } from '@/context/ThemeContext';

const Header = () => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const themeContext = useContext(ThemeContext)

  if (themeContext === undefined) {
    throw new Error("Header must be used within a ThemeProvider");
  }

  const { theme } = themeContext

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
            <nav className="hidden md:flex items-center space-x-2 text-sm font-medium">
              <Button variant="ghost" asChild>
                <Link href="#">Home</Link>
              </Button>
              <Button variant="ghost" className="text-muted-foreground" asChild>
                <Link href="#">Features</Link>
              </Button>
              <Button variant="ghost" className="text-muted-foreground" asChild>
                <Link href="#">Templates</Link>
              </Button>
              <Button variant="ghost" className="text-muted-foreground" asChild>
                <Link href="#">About</Link>
              </Button>
            </nav>
            <Button>Get Started</Button>
            <Button variant="outline" size="icon" onClick={() => setIsSettingsOpen(true)}>
              <Settings className="h-5 w-5" />
              <span className="sr-only">Open Settings</span>
            </Button>
          </div>
        </div>
      </header>
      <SettingsPanel open={isSettingsOpen} onOpenChange={setIsSettingsOpen} />
    </>
  );
};

export default Header;
