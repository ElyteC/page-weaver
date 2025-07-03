
"use client"

import React, { createContext, useState, ReactNode, useEffect, useRef, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { isLargeDataUri, saveFile } from '@/lib/fileStorage'
import { useStoredFile } from '@/hooks/useStoredFile'
import type { Theme } from '@/lib/types'

interface ThemeContextProps {
  theme: Theme;
  setTheme: React.Dispatch<React.SetStateAction<Theme>>;
  isLoaded: boolean;
}

const defaultTheme: Theme = {
  headerBg: null,
  headerBgImage: null,
  headerBgVideo: null,
  headerOpacity: 1,
  footerBg: null,
  footerBgImage: null,
  footerBgVideo: null,
  footerOpacity: 1,
  blockBg: null,
  pageOpacity: 1,
  pageSkin: null,
  pageVideoSkin: null,
  logoSrc: null,
  logoWidth: 32,
  logoHeight: 32,
  titleText: 'Page Weaver',
  titleFont: 'font-body',
  titleSize: 20,
  titleWeight: 'bold',
  titleStyle: 'normal',
  titleColor: '#000000',
  menuFontFamily: 'font-body',
  menuFontColor: '#000000',
  menuFontSize: 14,
  menuJustifyContent: 'flex-start',
}

export const ThemeContext = createContext<ThemeContextProps | undefined>(undefined)

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<Theme>(defaultTheme)
  const [isLoaded, setIsLoaded] = useState(false)
  const { registerSaveHandler, unregisterSaveHandler } = useAuth();
  
  const themeRef = useRef(theme);
  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('page-weaver-theme');
      if (savedTheme) {
        setTheme(prevTheme => ({ ...defaultTheme, ...JSON.parse(savedTheme) }));
      }
    } catch (error) {
      console.error("Could not load theme from localStorage", error);
    }
    setIsLoaded(true)
  }, [])
  
  const handleSaveTheme = useCallback(async () => {
    if (isLoaded) {
      const themeToSave = { ...themeRef.current };
      
      if (themeToSave.logoSrc && isLargeDataUri(themeToSave.logoSrc)) {
        themeToSave.logoSrc = await saveFile(themeToSave.logoSrc);
      }
      if (themeToSave.pageSkin && isLargeDataUri(themeToSave.pageSkin)) {
        themeToSave.pageSkin = await saveFile(themeToSave.pageSkin);
      }
      if (themeToSave.pageVideoSkin && isLargeDataUri(themeToSave.pageVideoSkin)) {
        themeToSave.pageVideoSkin = await saveFile(themeToSave.pageVideoSkin);
      }
      if (themeToSave.headerBgImage && isLargeDataUri(themeToSave.headerBgImage)) {
        themeToSave.headerBgImage = await saveFile(themeToSave.headerBgImage);
      }
      if (themeToSave.headerBgVideo && isLargeDataUri(themeToSave.headerBgVideo)) {
        themeToSave.headerBgVideo = await saveFile(themeToSave.headerBgVideo);
      }
      if (themeToSave.footerBgImage && isLargeDataUri(themeToSave.footerBgImage)) {
        themeToSave.footerBgImage = await saveFile(themeToSave.footerBgImage);
      }
      if (themeToSave.footerBgVideo && isLargeDataUri(themeToSave.footerBgVideo)) {
        themeToSave.footerBgVideo = await saveFile(themeToSave.footerBgVideo);
      }

      localStorage.setItem('page-weaver-theme', JSON.stringify(themeToSave));
      setTheme(themeToSave);
    }
  }, [isLoaded]);

  useEffect(() => {
    if (registerSaveHandler) {
      registerSaveHandler(handleSaveTheme);
    }
    return () => {
      if (unregisterSaveHandler) {
        unregisterSaveHandler(handleSaveTheme);
      }
    };
  }, [registerSaveHandler, unregisterSaveHandler, handleSaveTheme]);
  
  const displayPageSkin = useStoredFile(theme.pageSkin);
  const displayPageVideoSkin = useStoredFile(theme.pageVideoSkin);
  
  useEffect(() => {
    const isSkinActive = !!(displayPageSkin || displayPageVideoSkin);
    if (isSkinActive) {
      document.body.classList.add('page-skin-active');
    } else {
      document.body.classList.remove('page-skin-active');
    }
    return () => {
        document.body.classList.remove('page-skin-active');
    }
  }, [displayPageSkin, displayPageVideoSkin]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isLoaded }}>
      <div 
        className="fixed inset-0 z-[-1]" 
        style={{ opacity: theme.pageOpacity }}
      >
        {displayPageSkin && (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${displayPageSkin})`,
            }}
          />
        )}
        {displayPageVideoSkin && (
          <video
            key={displayPageVideoSkin}
            autoPlay
            loop
            muted
            playsInline
            src={displayPageVideoSkin}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
      </div>
      {children}
    </ThemeContext.Provider>
  )
}
