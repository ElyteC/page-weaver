"use client"

import React, { createContext, useState, useEffect, ReactNode } from 'react'

interface Theme {
  headerBg: string;
  footerBg: string;
  blockBg: string;
  pageOpacity: number;
  pageSkin: string | null;
}

interface ThemeContextProps {
  theme: Theme;
  setTheme: React.Dispatch<React.SetStateAction<Theme>>;
}

const defaultTheme: Theme = {
  headerBg: '', // Will use default from CSS
  footerBg: '', // Will use default from CSS
  blockBg: '', // Will use default from CSS
  pageOpacity: 1,
  pageSkin: null,
}

export const ThemeContext = createContext<ThemeContextProps | undefined>(undefined)

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<Theme>(defaultTheme)

  useEffect(() => {
    // Apply global styles to body
    if (theme.pageSkin) {
      document.body.style.backgroundImage = `url(${theme.pageSkin})`
      document.body.style.backgroundSize = 'cover'
      document.body.style.backgroundPosition = 'center'
      document.body.style.backgroundAttachment = 'fixed'
    } else {
      document.body.style.backgroundImage = ''
    }
    document.body.style.opacity = theme.pageOpacity.toString()
  }, [theme])
  
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
