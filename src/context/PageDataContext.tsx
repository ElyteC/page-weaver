'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useHistory } from '@/hooks/useHistory';
import type { Block as BlockType, Element } from "@/lib/types";
import { useAuth } from './AuthContext';
import { useToast } from '@/hooks/use-toast';
import { isLargeDataUri, saveFile } from '@/lib/fileStorage';

const generateId = () => `id-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

const createNewBlock = (): BlockType => ({
  id: generateId(),
  elements: [],
  minHeight: 400,
});

interface PageDataContextProps {
  blocks: BlockType[];
  selectedElementId: string | null;
  setSelectedElementId: (id: string | null) => void;
  addBlock: () => void;
  cloneBlock: (blockId: string) => void;
  deleteBlock: (blockId: string) => void;
  updateBlock: (blockId: string, newProps: Partial<BlockType>) => void;
  updateBlockElements: (blockId: string, elements: BlockType['elements']) => void;
  updateElement: (elementId: string, newProps: Partial<Element>) => void;
  updatePresent: (elementId: string, newProps: Partial<Element>) => void;
  generateId: () => string;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const PageDataContext = createContext<PageDataContextProps | undefined>(undefined);

export const PageDataProvider = ({ children }: { children: ReactNode }) => {
    const { state: blocks, set, updatePresent: updateHistoryPresent, reset, undo, redo, canUndo, canRedo, history } = useHistory<BlockType[]>([createNewBlock()]);
    const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
    const [isClient, setIsClient] = useState(false);
    
    const { toast } = useToast();
    const pathname = usePathname();
    const { registerSaveHandler, unregisterSaveHandler } = useAuth();

    const getStorageKey = useCallback(() => {
        const key = pathname || '/';
        return `page-weaver-blocks-${key}`;
    }, [pathname]);

    const stateRef = useRef(history.present);
    useEffect(() => {
        stateRef.current = history.present;
    }, [history.present]);

    useEffect(() => {
        setIsClient(true);
        const storageKey = getStorageKey();
        // This is intentionally set to null to clear the canvas as requested.
        const savedData = null;
        if (savedData) {
            try {
                const parsedBlocks = JSON.parse(savedData);
                reset(parsedBlocks.length > 0 ? parsedBlocks : [createNewBlock()]);
            } catch (e) {
                console.error("Failed to parse saved data, starting fresh.", e);
                reset([createNewBlock()]);
            }
        } else {
            reset([createNewBlock()]);
        }
    }, [pathname, getStorageKey, reset]);

    const handleSave = useCallback(async () => {
      if (isClient) {
        try {
          const blocksToSave: BlockType[] = JSON.parse(JSON.stringify(stateRef.current));
  
          for (const block of blocksToSave) {
            if (block.bgImage && isLargeDataUri(block.bgImage)) {
              block.bgImage = await saveFile(block.bgImage);
            }
            if (block.bgVideo && isLargeDataUri(block.bgVideo)) {
              block.bgVideo = await saveFile(block.bgVideo);
            }
            for (const element of block.elements) {
              if (element.src && isLargeDataUri(element.src)) {
                element.src = await saveFile(element.src);
              }
              if (element.style?.gridBgImage && isLargeDataUri(element.style.gridBgImage)) {
                element.style.gridBgImage = await saveFile(element.style.gridBgImage);
              }
            }
          }
  
          const storageKey = getStorageKey();
          localStorage.setItem(storageKey, JSON.stringify(blocksToSave));
          
          reset(blocksToSave);

        } catch (error) {
          console.error("Failed to save page data:", error);
          
          let description = 'Could not save page data.';
          if (error instanceof Error && (error.name === 'QuotaExceededError' || error.message.includes('exceeded the quota'))) {
              description = "Could not save page data. Content like a large pasted image might be too large for browser storage. Please try uploading smaller files or using the upload buttons instead."
          }
  
          toast({
            variant: 'destructive',
            title: 'Save Failed',
            description,
          });
          throw error;
        }
      }
    }, [isClient, getStorageKey, toast, reset]);
      
    useEffect(() => {
      if (registerSaveHandler && unregisterSaveHandler) {
          registerSaveHandler(handleSave);
      }
      return () => {
          if (unregisterSaveHandler) {
              unregisterSaveHandler(handleSave);
          }
      }
    }, [registerSaveHandler, unregisterSaveHandler, handleSave]);

    const addBlock = useCallback(() => {
        set(currentBlocks => [...currentBlocks, createNewBlock()]);
    }, [set]);
    
    const cloneBlock = useCallback((blockId: string) => {
        set(currentBlocks => {
            const blockToClone = currentBlocks.find((b) => b.id === blockId);
            if (!blockToClone) return currentBlocks;

            const newBlock: BlockType = {
                ...blockToClone,
                id: generateId(),
                elements: blockToClone.elements.map((el) => ({ ...el, id: generateId() })),
            };
            const index = currentBlocks.findIndex((b) => b.id === blockId);
            const newBlocks = [...currentBlocks];
            newBlocks.splice(index + 1, 0, newBlock);
            return newBlocks;
        });
    }, [set]);

    const deleteBlock = useCallback((blockId: string) => {
        set(currentBlocks => {
          if (currentBlocks.length <= 1) {
            return [createNewBlock()];
          } else {
            return currentBlocks.filter((b) => b.id !== blockId);
          }
        });
    }, [set]);
    
    const updateBlock = useCallback((blockId: string, newProps: Partial<BlockType>) => {
        set(currentBlocks => currentBlocks.map(b => b.id === blockId ? { ...b, ...newProps } : b));
    }, [set]);

    const updateBlockElements = useCallback((blockId: string, elements: BlockType['elements']) => {
        set(currentBlocks => currentBlocks.map((b) => (b.id === blockId ? { ...b, elements } : b)));
    }, [set]);

    const updateElement = useCallback((elementId: string, newProps: Partial<Element>) => {
      set(currentBlocks => currentBlocks.map(block => ({
        ...block,
        elements: block.elements.map(el => el.id === elementId ? { ...el, ...newProps } : el)
      })));
    }, [set]);
    
    const updatePresent = useCallback((elementId: string, newProps: Partial<Element>) => {
      updateHistoryPresent(currentBlocks => currentBlocks.map(block => ({
        ...block,
        elements: block.elements.map(el => el.id === elementId ? { ...el, ...newProps } : el)
      })));
    }, [updateHistoryPresent]);

    
    const contextValue = {
        blocks,
        selectedElementId,
        setSelectedElementId,
        addBlock,
        cloneBlock,
        deleteBlock,
        updateBlock,
        updateBlockElements,
        updateElement,
        updatePresent,
        generateId,
        undo,
        redo,
        canUndo,
        canRedo,
    };
    
    return (
        <PageDataContext.Provider value={contextValue}>
            {children}
        </PageDataContext.Provider>
    )
}

export const usePageData = () => {
    const context = useContext(PageDataContext);
    if (context === undefined) {
        throw new Error('usePageData must be used within a PageDataProvider');
    }
    return context;
}
