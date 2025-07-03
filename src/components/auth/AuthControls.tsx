
"use client";

import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import LoginDialog from "./LoginDialog";
import { LogOut, Save, Undo2, Redo2, Monitor, Tablet, Smartphone } from "lucide-react";
import { Skeleton } from "../ui/skeleton";
import { usePageData } from "@/context/PageDataContext";
import { useView } from "@/context/ViewContext";
import { Separator } from "../ui/separator";

function AuthenticatedControls() {
  const { logout, savePage } = useAuth();
  const { undo, redo, canUndo, canRedo } = usePageData();
  const { viewMode, setViewMode } = useView();

  return (
    <>
      <Button variant="outline" onClick={undo} disabled={!canUndo}><Undo2 className="mr-2 h-4 w-4" /> Undo</Button>
      <Button variant="outline" onClick={redo} disabled={!canRedo}><Redo2 className="mr-2 h-4 w-4" /> Redo</Button>

      <Separator orientation="vertical" className="h-10 mx-1" />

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
      
      <Button onClick={savePage}><Save className="mr-2 h-4 w-4" /> Save</Button>
      <Button variant="outline" onClick={logout}><LogOut className="mr-2 h-4 w-4" /> Log Out</Button>
    </>
  )
}

export default function AuthControls() {
  const { isAuthenticated, isReady } = useAuth();

  if (!isReady) {
      return (
          <div className="fixed bottom-4 right-4 z-50">
              <Skeleton className="h-10 w-36" />
          </div>
      )
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2">
      {isAuthenticated ? <AuthenticatedControls /> : <LoginDialog />}
    </div>
  );
}
