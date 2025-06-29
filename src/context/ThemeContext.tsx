"use client"

import React, { createContext, useState, ReactNode, useEffect } from 'react'

interface Theme {
  headerBg: string | null;
  footerBg: string | null;
  blockBg: string | null;
  pageOpacity: number;
  pageSkin: string | null;
  pageVideoSkin: string | null;
  logoSrc: string | null;
  logoWidth: number;
  logoHeight: number;
  titleText: string;
  titleFont: string;
  titleSize: number;
  titleWeight: 'bold' | 'normal';
  titleStyle: 'italic' | 'normal';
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
  logoSrc: null,
  logoWidth: 32,
  logoHeight: 32,
  titleText: 'Page Weaver',
  titleFont: 'font-headline',
  titleSize: 20,
  titleWeight: 'bold',
  titleStyle: 'normal',
}

export const ThemeContext = createContext<ThemeContextProps | undefined>(undefined)

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<Theme>(defaultTheme)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('page-weaver-theme');
      if (savedTheme) {
        setTheme(prevTheme => ({ ...prevTheme, ...JSON.parse(savedTheme) }));
      }
    } catch (error) {
      console.error("Could not load theme from localStorage", error);
    }
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem('page-weaver-theme', JSON.stringify(theme));
      } catch (error) {
        console.error("Could not save theme to localStorage", error);
      }
    }
  }, [theme, isLoaded])
  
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
