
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
  clipboard: ElementType | null;
  copyElement: (element: ElementType) => void;
  pasteElement: (blockId: string) => void;
  selectedElementIds: string[];
  selectElement: (elementId: string, shiftKey: boolean) => void;
  clearSelection: () => void;
  setSelectedElementIds: React.Dispatch<React.SetStateAction<string[]>>;
  
  // Group Drag Props
  handleDragStart: () => void;
  handleGroupDrag: (blockId: string, containerRect: DOMRect, dx: number, dy: number) => void;
  handleDragEnd: () => void;
}

const PageDataContext = createContext<PageDataContextProps | undefined>(undefined);

export const PageDataProvider = ({ children }: { children: ReactNode }) => {
    const { state: blocks, set: setBlocks, updatePresent: updatePresentBlocks, reset: resetBlocks, undo, redo, canUndo, canRedo, history } = useHistory<BlockType[]>([]);
    const [isClient, setIsClient] = useState(false);
    const [clipboard, setClipboard] = useState<ElementType | null>(null);
    const [selectedElementIds, setSelectedElementIds] = useState<string[]>([]);
    const [dragStartPositions, setDragStartPositions] = useState<{[id:string]: {x:number, y:number}} | null>(null);

    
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
        setBlocks(prevBlocks => [...prevBlocks, createNewBlock()]);
      }, [setBlocks])
    
    const cloneBlock = useCallback((blockId: string) => {
        setBlocks(prevBlocks => {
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
        });
    }, [setBlocks])

    const deleteBlock = useCallback((blockId: string) => {
        setBlocks(prevBlocks => {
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
        setBlocks(prevBlocks =>
            prevBlocks.map((b) => (b.id === blockId ? { ...b, elements } : b))
        );
    }, [setBlocks]);

    const copyElement = useCallback((element: ElementType) => {
        setClipboard(element);
        toast({ title: "Element copied" });
    }, [toast]);

    const pasteElement = useCallback((blockId: string) => {
        if (!clipboard) return;

        setBlocks(prevBlocks => {
            const newElement = {
                ...clipboard,
                id: generateId(),
                position: { x: 10, y: 10 },
                zIndex: 0,
            };

            const newBlocks = prevBlocks.map(block => {
                if (block.id === blockId) {
                    const maxZIndex = block.elements.reduce((max, el) => Math.max(max, el.zIndex || 0), 0);
                    newElement.zIndex = maxZIndex + 1;
                    return { ...block, elements: [...block.elements, newElement] };
                }
                return block;
            });
            return newBlocks;
        });
        toast({ title: "Element pasted" });
    }, [clipboard, setBlocks, toast]);

    const selectElement = useCallback((elementId: string, shiftKey: boolean) => {
      setSelectedElementIds(prev => {
        if (shiftKey) {
          return prev.includes(elementId) ? prev.filter(id => id !== elementId) : [...prev, elementId];
        } else {
          return [elementId];
        }
      });
    }, []);

    const clearSelection = useCallback(() => {
      setSelectedElementIds([]);
    }, []);

    const handleDragStart = useCallback(() => {
        const currentBlocks = stateRef.current;
        if (!currentBlocks || selectedElementIds.length === 0) return;
        
        const positions: { [id: string]: { x: number, y: number } } = {};
        for (const block of currentBlocks) {
            for (const el of block.elements) {
                if (selectedElementIds.includes(el.id)) {
                    positions[el.id] = el.position;
                }
            }
        }
        setDragStartPositions(positions);
    }, [selectedElementIds]);

    const handleGroupDrag = useCallback((blockId: string, containerRect: DOMRect, dx: number, dy: number) => {
        if (!dragStartPositions || containerRect.width === 0 || containerRect.height === 0) return;

        const dxPercent = (dx / containerRect.width) * 100;
        const dyPercent = (dy / containerRect.height) * 100;
        
        const newBlocks = stateRef.current.map(block => ({
            ...block,
            elements: block.elements.map(el => {
                if (selectedElementIds.includes(el.id) && dragStartPositions[el.id]) {
                    const startPos = dragStartPositions[el.id];
                    const newX = startPos.x + dxPercent;
                    const newY = startPos.y + dyPercent;
                    
                    const clampedX = Math.max(0, Math.min(newX, 100 - el.size.width));
                    const clampedY = Math.max(0, Math.min(newY, 100 - el.size.height));

                    return { ...el, position: { x: clampedX, y: clampedY } };
                }
                return el;
            })
        }));
        
        updatePresentBlocks(newBlocks);
    }, [dragStartPositions, selectedElementIds, updatePresentBlocks]);

    const handleDragEnd = useCallback(() => {
        if (dragStartPositions) {
            setBlocks(currentBlocks => currentBlocks); // Commit the final state to history
            setDragStartPositions(null);
        }
    }, [dragStartPositions, setBlocks]);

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
        clipboard,
        copyElement,
        pasteElement,
        selectedElementIds,
        selectElement,
        clearSelection,
        setSelectedElementIds,
        handleDragStart,
        handleGroupDrag,
        handleDragEnd,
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
