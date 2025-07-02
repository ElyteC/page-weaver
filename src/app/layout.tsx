import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { ThemeProvider } from '@/context/ThemeContext';
import { NavigationProvider } from '@/context/NavigationContext';
import { AuthProvider } from '@/context/AuthContext';
import AuthControls from '@/components/auth/AuthControls';
import EditableFooter from '@/components/layout/EditableFooter';
import { FontProvider } from '@/context/FontContext';

export const metadata: Metadata = {
  title: 'Page Weaver',
  description: 'Craft your web, your way.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="font-body antialiased">
        <AuthProvider>
          <FontProvider>
            <ThemeProvider>
              <NavigationProvider>
                {children}
                <EditableFooter />
                <Toaster />
                <AuthControls />
              </NavigationProvider>
            </ThemeProvider>
          </FontProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
