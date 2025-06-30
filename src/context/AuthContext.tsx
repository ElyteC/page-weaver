'use client';

import React, { createContext, useState, ReactNode, useEffect, useContext, useCallback, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

// This is NOT secure for production. For demo purposes only.
const MASTER_USER_EMAIL = "tradex@tradex.bot";
const MASTER_USER_PASS = "TradeX@2580";

interface User {
  email: string;
}

interface AuthContextProps {
  isAuthenticated: boolean;
  currentUser: User | null;
  isReady: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (email: string, password: string) => Promise<boolean>;
  recoverPassword: (email: string) => Promise<void>;
  checkUserExists: () => boolean;
  savePage: () => void;
  setSavePage: (handler: (() => void) | null) => void;
}

export const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [savePageHandler, setSavePageHandler] = useState<(() => void) | null>(null);
  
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

  const savePage = useCallback(() => {
    if (savePageHandler) {
      savePageHandler();
      toast({ title: "Page Saved!", description: "Your changes have been saved successfully." });
    } else {
       toast({ variant: "destructive", title: "Save Error", description: "Could not save the page." });
    }
  }, [savePageHandler, toast]);

  const setSavePage = useCallback((handler: (() => void) | null) => {
    setSavePageHandler(() => handler);
  }, []);
  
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
    setSavePage
  }), [isAuthenticated, currentUser, isReady, login, logout, register, recoverPassword, checkUserExists, savePage, setSavePage]);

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
