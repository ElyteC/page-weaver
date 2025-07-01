"use client";

import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import PublicPage from '@/components/renderer/PublicPage';
import Workspace from '@/components/workspace/Workspace';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';

export default function DynamicPage({ params }: { params: { slug: string[] } }) {
  const { isAuthenticated, isReady } = useAuth();
  
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        {!isReady ? (
          <div className="container py-20">
            <div className="space-y-4">
              <Skeleton className="h-8 w-1/2" />
              <Skeleton className="h-96 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        ) : isAuthenticated ? (
          <Workspace />
        ) : (
          <PublicPage />
        )}
      </main>
      <Footer />
    </div>
  );
}
