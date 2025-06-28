"use client"

import React, { createContext, useState, ReactNode } from 'react'

interface Theme {
  headerBg: string | null;
  footerBg: string | null;
  blockBg: string | null;
  pageOpacity: number;
  pageSkin: string | null;
  pageVideoSkin: string | null;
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
  pageVideoSkin: null,
}

export const ThemeContext = createContext<ThemeContextProps | undefined>(undefined)

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<Theme>(defaultTheme)
  
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <div className="fixed inset-0 z-[-2] bg-background" />
      <div 
        className="fixed inset-0 z-[-1]" 
        style={{ opacity: theme.pageOpacity }}
      >
        {theme.pageSkin && (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${theme.pageSkin})`,
            }}
          />
        )}
        {theme.pageVideoSkin && (
          <video
            key={theme.pageVideoSkin}
            autoPlay
            loop
            muted
            playsInline
            src={theme.pageVideoSkin}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
      </div>
      {children}
    </ThemeContext.Provider>
  )
}
