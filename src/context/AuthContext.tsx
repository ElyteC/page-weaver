
'use client';

import React, { createContext, useState, ReactNode, useEffect, useContext, useCallback, useMemo, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

// This is NOT secure for production. For demo purposes only.
const MASTER_USER_EMAIL = "tradex@tradex.bot";
const MASTER_USER_PASS = "TradeX@2580";

interface User {
  email: string;
}

type SaveHandler = () => Promise<void>;

interface AuthContextProps {
  isAuthenticated: boolean;
  currentUser: User | null;
  isReady: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (email: string, password: string) => Promise<boolean>;
  recoverPassword: (email: string) => Promise<void>;
  checkUserExists: () => boolean;
  savePage: () => Promise<void>;
  registerSaveHandler: (handler: SaveHandler) => void;
  unregisterSaveHandler: (handler: SaveHandler) => void;
}

export const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const saveHandlersRef = useRef<Set<SaveHandler>>(new Set());
  
  const pathname = usePathname();
  const { toast } = useToast();

  const getStorageKey = useCallback(() => `page-weaver-user-${pathname || '/'}`, [pathname]);

  useEffect(() => {
    // Check session storage on load to maintain login state across reloads
    try {
      const sessionUser = sessionStorage.getItem('page-weaver-session-user');
      if (sessionUser) {
        setCurrentUser(JSON.parse(sessionUser));
        setIsAuthenticated(true);
      }
    } catch (e) {
      console.error("Failed to parse session user", e);
    }
    setIsReady(true);
  }, []);

  const checkUserExists = useCallback(() => {
    if (typeof window === 'undefined') return false;
    const key = getStorageKey();
    return localStorage.getItem(key) !== null;
  }, [getStorageKey]);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    // Master user check
    if (email === MASTER_USER_EMAIL && password === MASTER_USER_PASS) {
      const user = { email };
      setCurrentUser(user);
      setIsAuthenticated(true);
      sessionStorage.setItem('page-weaver-session-user', JSON.stringify(user));
      toast({ title: "Login Successful", description: "Welcome, Master User." });
      return true;
    }

    // Page-specific user check
    const key = getStorageKey();
    const storedUser = localStorage.getItem(key);
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      if (userData.email === email && userData.password === password) {
        const user = { email };
        setCurrentUser(user);
        setIsAuthenticated(true);
        sessionStorage.setItem('page-weaver-session-user', JSON.stringify(user));
        toast({ title: "Login Successful" });
        return true;
      }
    }

    toast({ variant: "destructive", title: "Login Failed", description: "Invalid email or password." });
    return false;
  }, [getStorageKey, toast]);

  const register = useCallback(async (email: string, password: string): Promise<boolean> => {
    const key = getStorageKey();
    if (localStorage.getItem(key)) {
      toast({ variant: "destructive", title: "Registration Failed", description: "A user is already registered for this page." });
      return false;
    }
    
    const userData = { email, password };
    localStorage.setItem(key, JSON.stringify(userData));
    
    const user = { email };
    setCurrentUser(user);
    setIsAuthenticated(true);
    sessionStorage.setItem('page-weaver-session-user', JSON.stringify(user));
    toast({ title: "Registration Successful", description: "You are now logged in." });
    return true;
  }, [getStorageKey, toast]);

  const logout = useCallback(() => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    sessionStorage.removeItem('page-weaver-session-user');
    toast({ title: "Logged Out" });
    // Force a reload to ensure all state is cleared and the page re-renders in view mode.
    window.location.reload();
  }, [toast]);
  
  const recoverPassword = useCallback(async (email: string): Promise<void> => {
    const key = getStorageKey();
    const storedUser = localStorage.getItem(key);

    if (storedUser) {
      const userData = JSON.parse(storedUser);
      if (userData.email === email) {
        toast({
          title: "Password Recovery (Simulated)",
          description: `An email has been 'sent'. Your password is: ${userData.password}`,
          duration: 10000,
        });
        return;
      }
    }

    toast({ variant: "destructive", title: "Recovery Failed", description: "No user with that email found for this page." });
  }, [getStorageKey, toast]);

  const registerSaveHandler = useCallback((handler: SaveHandler) => {
    saveHandlersRef.current.add(handler);
  }, []);

  const unregisterSaveHandler = useCallback((handler: SaveHandler) => {
    saveHandlersRef.current.delete(handler);
  }, []);

  const savePage = useCallback(async () => {
    try {
        for (const handler of saveHandlersRef.current) {
            await handler();
        }
        toast({ title: "Page Saved!", description: "Your changes have been saved successfully." });
    } catch (error) {
        console.error("A critical error occurred during the save process:", error);
        
        let description = "An unexpected error occurred. Check the console for details.";
        if (error instanceof Error && (error.name === 'QuotaExceededError' || error.message.includes('exceeded the quota'))) {
            description = "Could not save page data. Content like a large image or video might be too large for browser storage. Please try using smaller files."
        }

        toast({
          variant: 'destructive',
          title: 'Save Failed',
          description,
        });
    }
  }, [toast]);
  
  const value = useMemo(() => ({
    isAuthenticated,
    currentUser,
    isReady,
    login,
    logout,
    register,
    recoverPassword,
    checkUserExists,
    savePage,
    registerSaveHandler,
    unregisterSaveHandler,
  }), [isAuthenticated, currentUser, isReady, login, logout, register, recoverPassword, checkUserExists, savePage, registerSaveHandler, unregisterSaveHandler]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
