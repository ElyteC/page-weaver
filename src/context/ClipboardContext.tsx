"use client"
import type { Element } from '@/lib/types';
import React, { createContext, useState, ReactNode, useContext } from 'react';

interface ClipboardItem {
  element: Element;
  sourceBlockId: string | null; // null for copy, blockId for cut
}

interface ClipboardContextProps {
  clipboardItem: ClipboardItem | null;
  setClipboardItem: (item: ClipboardItem | null) => void;
}

export const ClipboardContext = createContext<ClipboardContextProps | undefined>(undefined);

export const ClipboardProvider = ({ children }: { children: ReactNode }) => {
    const [clipboardItem, setClipboardItem] = useState<ClipboardItem | null>(null);
    const value = { clipboardItem, setClipboardItem };

    return (
        <ClipboardContext.Provider value={value}>
            {children}
        </ClipboardContext.Provider>
    );
};

export const useClipboard = () => {
  const context = useContext(ClipboardContext);
  if (!context) {
    throw new Error('useClipboard must be used within a ClipboardProvider');
  }
  return context;
};
