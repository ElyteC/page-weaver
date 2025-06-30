"use client";

import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import LoginDialog from "./LoginDialog";
import { LogOut, Save } from "lucide-react";
import { Skeleton } from "../ui/skeleton";

export default function AuthControls() {
  const { isAuthenticated, isReady, logout, savePage } = useAuth();

  if (!isReady) {
      return (
          <div className="fixed bottom-4 right-4 z-50">
              <Skeleton className="h-10 w-24" />
          </div>
      )
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2">
      {isAuthenticated ? (
        <>
          <Button onClick={savePage}><Save className="mr-2 h-4 w-4" /> Save</Button>
          <Button variant="outline" onClick={logout}><LogOut className="mr-2 h-4 w-4" /> Log Out</Button>
        </>
      ) : (
        <LoginDialog />
      )}
    </div>
  );
}
