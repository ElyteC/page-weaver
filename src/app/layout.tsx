
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { ThemeProvider } from '@/context/ThemeContext';
import { NavigationProvider } from '@/context/NavigationContext';
import { AuthProvider } from '@/context/AuthContext';
import AuthControls from '@/components/auth/AuthControls';
import EditableFooter from '@/components/layout/EditableFooter';
import { FontProvider } from '@/context/FontContext';
import { PageDataProvider } from '@/context/PageDataContext';
import { ViewProvider } from '@/context/ViewContext';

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
      </head>
      <body className="font-body antialiased">
        <AuthProvider>
          <PageDataProvider>
            <FontProvider>
              <ThemeProvider>
                <NavigationProvider>
                  <ViewProvider>
                    {children}
                    <EditableFooter />
                    <Toaster />
                    <AuthControls />
                  </ViewProvider>
                </NavigationProvider>
              </ThemeProvider>
            </FontProvider>
          </PageDataProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
