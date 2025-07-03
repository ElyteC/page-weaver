
"use client";

import React, { createContext, useState, useContext, ReactNode, useMemo } from 'react';

type ViewMode = 'desktop' | 'tablet' | 'mobile';

interface ViewContextProps {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
}

const ViewContext = createContext<ViewContextProps | undefined>(undefined);

export const ViewProvider = ({ children }: { children: ReactNode }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('desktop');

  const value = useMemo(() => ({
    viewMode,
    setViewMode,
  }), [viewMode]);

  return (
    <ViewContext.Provider value={value}>
      {children}
    </ViewContext.Provider>
  );
};

export const useView = () => {
  const context = useContext(ViewContext);
  if (context === undefined) {
    throw new Error('useView must be used within a ViewProvider');
  }
  return context;
};
