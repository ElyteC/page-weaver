"use client";

import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import LoginDialog from "./LoginDialog";
import { LogOut, Save, Edit, Eye } from "lucide-react";
import { Skeleton } from "../ui/skeleton";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

export default function AuthControls() {
  const { isAuthenticated, isReady, logout, savePage } = useAuth();
  const pathname = usePathname();

  const isEditorPage = useMemo(() => pathname.startsWith('/editor'), [pathname]);

  const toggleLink = useMemo(() => {
    if (isEditorPage) {
      return pathname.substring(7) || '/';
    }
    return `/editor${pathname === '/' ? '' : pathname}`;
  }, [pathname, isEditorPage]);


  if (!isReady) {
      return (
          <div className="fixed bottom-4 right-4 z-50">
              <Skeleton className="h-10 w-36" />
          </div>
      )
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2">
      {isAuthenticated ? (
        <>
          <Button variant="outline" asChild>
            <Link href={toggleLink}>
              {isEditorPage ? (
                <>
                  <Eye className="mr-2 h-4 w-4" />
                  View Page
                </>
              ) : (
                <>
                  <Edit className="mr-2 h-4 w-4" />
                  Editor
                </>
              )}
            </Link>
          </Button>
          {isEditorPage && <Button onClick={savePage}><Save className="mr-2 h-4 w-4" /> Save</Button>}
          <Button variant="outline" onClick={logout}><LogOut className="mr-2 h-4 w-4" /> Log Out</Button>
        </>
      ) : (
        <LoginDialog />
      )}
    </div>
  );
}
