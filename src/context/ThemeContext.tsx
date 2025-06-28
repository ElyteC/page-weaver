"use client"

import React, { createContext, useState, ReactNode } from 'react'

interface Theme {
  headerBg: string | null;
  footerBg: string | null;
  blockBg: string | null;
  pageOpacity: number;
  pageSkin: string | null;
  pageWidth: number;
}

interface ThemeContextProps {
  theme: Theme;
  setTheme: React.Dispatch<React.SetStateAction<Theme>>;
}

const defaultTheme: Theme = {
  headerBg: null,
  footerBg: null,
  blockBg: null,
  pageOpacity: 1,
  pageSkin: null,
  pageWidth: 100,
}

export const ThemeContext = createContext<ThemeContextProps | undefined>(undefined)

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<Theme>(defaultTheme)
  
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <div
        className="fixed inset-0 z-[-1] bg-background"
        style={{
          backgroundImage: theme.pageSkin ? `url(${theme.pageSkin})` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          opacity: theme.pageOpacity,
        }}
      />
      {children}
    </ThemeContext.Provider>
  )
}
