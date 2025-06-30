"use client"

import React, { createContext, useState, ReactNode, useEffect } from 'react';
import type { SocialLink, CompanyLink } from '@/lib/types';

interface FooterData {
  socialLinks: SocialLink[];
  companyLinks: CompanyLink[];
  copyrightText: string;
  creationYear: string;
}

interface FooterContextProps {
  footerData: FooterData;
  setFooterData: React.Dispatch<React.SetStateAction<FooterData>>;
}

const generateId = () => `footer-item-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

const defaultFooterData: FooterData = {
  socialLinks: [
    { id: generateId(), name: 'Twitter', url: '#' },
    { id: generateId(), name: 'Instagram', url: '#' },
    { id: generateId(), name: 'LinkedIn', url: '#' },
  ],
  companyLinks: [
    { id: generateId(), name: 'Privacy Policy', url: '#' },
    { id: generateId(), name: 'Terms of Service', url: '#' },
  ],
  copyrightText: 'Page Weaver. All rights reserved.',
  creationYear: new Date().getFullYear().toString(),
};

export const FooterContext = createContext<FooterContextProps | undefined>(undefined);

export const FooterProvider = ({ children }: { children: ReactNode }) => {
  const [footerData, setFooterData] = useState<FooterData>(defaultFooterData);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedData = localStorage.getItem('page-weaver-footer');
      if (savedData) {
        setFooterData(JSON.parse(savedData));
      }
    } catch (error) {
      console.error("Could not load footer data from localStorage", error);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem('page-weaver-footer', JSON.stringify(footerData));
      } catch (error) {
        console.error("Could not save footer data to localStorage", error);
      }
    }
  }, [footerData, isLoaded]);

  return (
    <FooterContext.Provider value={{ footerData, setFooterData }}>
      {children}
    </FooterContext.Provider>
  );
};
