import { Puzzle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const Header = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/80 backdrop-blur-sm">
      <div className="container flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <Puzzle className="h-7 w-7 text-primary" />
          <span className="font-headline text-xl font-bold">Page Weaver</span>
        </Link>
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
      </div>
    </header>
  );
};

export default Header;
