
"use client";

import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import LoginDialog from "./LoginDialog";
import { LogOut, Save, Undo2, Redo2 } from "lucide-react";
import { Skeleton } from "../ui/skeleton";
import { usePageData } from "@/context/PageDataContext";

function AuthenticatedControls() {
  const { logout, savePage } = useAuth();
  const { undo, redo, canUndo, canRedo } = usePageData();

  return (
    <>
      <Button variant="outline" onClick={undo} disabled={!canUndo}><Undo2 className="mr-2 h-4 w-4" /> Undo</Button>
      <Button variant="outline" onClick={redo} disabled={!canRedo}><Redo2 className="mr-2 h-4 w-4" /> Redo</Button>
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
