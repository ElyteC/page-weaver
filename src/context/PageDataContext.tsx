
'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useHistory } from '@/hooks/useHistory';
import type { Block as BlockType, Element as ElementType } from "@/lib/types";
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
  addBlock: () => void;
  cloneBlock: (blockId: string) => void;
  deleteBlock: (blockId: string) => void;
  updateBlock: (blockId: string, newProps: Partial<BlockType>) => void;
  updateBlockElements: (blockId: string, elements: ElementType[]) => void;
  generateId: () => string;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const PageDataContext = createContext<PageDataContextProps | undefined>(undefined);

export const PageDataProvider = ({ children }: { children: ReactNode }) => {
    const { state: blocks, set: setBlocks, reset: resetBlocks, undo, redo, canUndo, canRedo, history } = useHistory<BlockType[]>([]);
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
        const savedData = localStorage.getItem(storageKey);
        if (savedData) {
            try {
                const parsedBlocks = JSON.parse(savedData);
                resetBlocks(parsedBlocks.length > 0 ? parsedBlocks : [createNewBlock()]);
            } catch (e) {
                resetBlocks([createNewBlock()]);
            }
        } else {
            resetBlocks([createNewBlock()]);
        }
    }, [pathname, getStorageKey, resetBlocks]);

    const handleSave = useCallback(async () => {
        if (isClient) {
          try {
            const stateToSave: BlockType[] = JSON.parse(JSON.stringify(stateRef.current));
    
            for (const block of stateToSave) {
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
            localStorage.setItem(storageKey, JSON.stringify(stateToSave));
            
            resetBlocks(stateToSave);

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
            // Re-throw so the global save handler knows it failed
            throw error;
          }
        }
      }, [isClient, getStorageKey, toast, resetBlocks]);
      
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
        setBlocks((prevBlocks) => [...prevBlocks, createNewBlock()])
      }, [setBlocks])
    
    const cloneBlock = useCallback((blockId: string) => {
    setBlocks((prevBlocks) => {
        const blockToClone = prevBlocks.find((b) => b.id === blockId)
        if (!blockToClone) return prevBlocks

        const newBlock: BlockType = {
        ...blockToClone,
        id: generateId(),
        elements: blockToClone.elements.map((el) => ({ ...el, id: generateId() })),
        }
        const index = prevBlocks.findIndex((b) => b.id === blockId)
        const newBlocks = [...prevBlocks]
        newBlocks.splice(index + 1, 0, newBlock)
        return newBlocks
    })
    }, [setBlocks])

    const deleteBlock = useCallback((blockId: string) => {
        setBlocks((prevBlocks) => {
          if (prevBlocks.length <= 1) {
            return [createNewBlock()];
          } else {
            return prevBlocks.filter((b) => b.id !== blockId);
          }
        });
      }, [setBlocks])
    
    const updateBlock = useCallback((blockId: string, newProps: Partial<BlockType>) => {
    setBlocks(prevBlocks => prevBlocks.map(b => b.id === blockId ? { ...b, ...newProps } : b));
    }, [setBlocks]);

    const updateBlockElements = useCallback((blockId:string, elements: ElementType[]) => {
        setBlocks((prevBlocks) =>
            prevBlocks.map((b) => (b.id === blockId ? { ...b, elements } : b))
        )
    }, [setBlocks]);

    const contextValue = {
        blocks,
        addBlock,
        cloneBlock,
        deleteBlock,
        updateBlock,
        updateBlockElements,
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
