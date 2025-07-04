
'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode, useRef, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { useHistory } from '@/hooks/useHistory';
import type { Block as BlockType, Element as ElementType } from "@/lib/types";
import { useAuth } from './AuthContext';
import { useToast } from '@/hooks/use-toast';
import { isLargeDataUri, saveFile } from '@/lib/fileStorage';
import { useView } from './ViewContext';
import type { ViewMode } from './ViewContext';

const generateId = () => `id-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

const createNewBlock = (): BlockType => ({
  id: generateId(),
  elements: [],
  minHeight: 400,
});

interface PageDataState {
    blocks: BlockType[];
    groups: Record<string, string[]>;
}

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
  clipboard: ElementType[] | null;
  copySelection: () => void;
  pasteSelection: (blockId: string) => void;
  selectedElementIds: string[];
  selectElement: (elementId: string, shiftKey: boolean) => void;
  clearSelection: () => void;
  setSelectedElementIds: React.Dispatch<React.SetStateAction<string[]>>;
  
  handleDragStart: () => void;
  handleGroupDrag: (blockId: string, containerRect: DOMRect, dx: number, dy: number) => void;
  handleDragEnd: () => void;

  groupSelection: () => void;
  ungroupSelection: () => void;
  deleteSelection: () => void;
  isSelectionGrouped: boolean;
}

const PageDataContext = createContext<PageDataContextProps | undefined>(undefined);

export const PageDataProvider = ({ children }: { children: ReactNode }) => {
    const { state, set, updatePresent, reset, undo, redo, canUndo, canRedo, history } = useHistory<PageDataState>({ blocks: [], groups: {} });
    const [isClient, setIsClient] = useState(false);
    const [clipboard, setClipboard] = useState<ElementType[] | null>(null);
    const [selectedElementIds, setSelectedElementIds] = useState<string[]>([]);
    const [dragStartPositions, setDragStartPositions] = useState<{[id:string]: {x:number, y:number}} | null>(null);

    const { blocks, groups } = state;
    
    const { toast } = useToast();
    const pathname = usePathname();
    const { registerSaveHandler, unregisterSaveHandler } = useAuth();
    const { viewMode } = useView();

    const getStorageKey = useCallback(() => {
        const key = pathname || '/';
        return `page-weaver-data-${key}`;
    }, [pathname]);

    const stateRef = useRef(history.present);
    useEffect(() => {
        stateRef.current = history.present;
    }, [history.present]);

    useEffect(() => {
        setIsClient(true);
        const storageKey = getStorageKey();
        const savedData = localStorage.getItem(storageKey);
        
        const initialData: PageDataState = { blocks: [createNewBlock()], groups: {} };

        if (savedData) {
            try {
                const parsedData = JSON.parse(savedData);
                if (Array.isArray(parsedData)) {
                    initialData.blocks = parsedData.length > 0 ? parsedData : [createNewBlock()];
                } else if (typeof parsedData === 'object' && parsedData !== null) {
                    initialData.blocks = (parsedData.blocks && parsedData.blocks.length > 0) ? parsedData.blocks : [createNewBlock()];
                    initialData.groups = parsedData.groups || {};
                }
            } catch (e) {
                console.error("Failed to parse saved data, starting fresh.", e);
            }
        }
        reset(initialData);
    }, [pathname, getStorageKey, reset]);

    const handleSave = useCallback(async () => {
      if (isClient) {
        try {
          const stateToSave: PageDataState = JSON.parse(JSON.stringify(stateRef.current));
  
          for (const block of stateToSave.blocks) {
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
          
          reset(stateToSave);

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
        set(current => ({...current, blocks: [...current.blocks, createNewBlock()]}));
    }, [set]);
    
    const cloneBlock = useCallback((blockId: string) => {
        set(current => {
            const blockToClone = current.blocks.find((b) => b.id === blockId);
            if (!blockToClone) return current;

            const newBlock: BlockType = {
                ...blockToClone,
                id: generateId(),
                elements: blockToClone.elements.map((el) => ({ ...el, id: generateId() })),
            };
            const index = current.blocks.findIndex((b) => b.id === blockId);
            const newBlocks = [...current.blocks];
            newBlocks.splice(index + 1, 0, newBlock);
            return {...current, blocks: newBlocks};
        });
    }, [set]);

    const deleteBlock = useCallback((blockId: string) => {
        set(current => {
          if (current.blocks.length <= 1) {
            return {...current, blocks: [createNewBlock()]};
          } else {
            return {...current, blocks: current.blocks.filter((b) => b.id !== blockId)};
          }
        });
    }, [set]);
    
    const updateBlock = useCallback((blockId: string, newProps: Partial<BlockType>) => {
        set(current => ({ ...current, blocks: current.blocks.map(b => b.id === blockId ? { ...b, ...newProps } : b)}));
    }, [set]);

    const updateBlockElements = useCallback((blockId:string, elements: ElementType[]) => {
        set(current => ({ ...current, blocks: current.blocks.map((b) => (b.id === blockId ? { ...b, elements } : b))}));
    }, [set]);

    const copySelection = useCallback(() => {
        if (selectedElementIds.length === 0) return;
        const elementsToCopy = blocks.flatMap(b => b.elements.filter(el => selectedElementIds.includes(el.id)));
        setClipboard(elementsToCopy);
        toast({ title: `${elementsToCopy.length} element(s) copied` });
    }, [selectedElementIds, blocks, toast]);

    const pasteSelection = useCallback((blockId: string) => {
        if (!clipboard || clipboard.length === 0) return;
        set(current => {
            const newBlocks = current.blocks.map(block => {
                if (block.id === blockId) {
                    const maxZIndex = block.elements.reduce((max, el) => Math.max(max, el.zIndex || 0), 0);
                    const newElements = clipboard.map((elToPaste, index) => ({
                        ...elToPaste,
                        id: generateId(),
                        position: {
                            x: elToPaste.position.x + (index * 2),
                            y: elToPaste.position.y + (index * 2),
                        },
                        zIndex: maxZIndex + 1 + index,
                    }));
                    return { ...block, elements: [...block.elements, ...newElements] };
                }
                return block;
            });
            return { ...current, blocks: newBlocks };
        });
        toast({ title: `${clipboard.length} element(s) pasted` });
    }, [clipboard, set, toast]);

    const clearSelection = useCallback(() => {
      setSelectedElementIds([]);
    }, []);

    const handleDragStart = useCallback(() => {
        const currentBlocks = stateRef.current.blocks;
        if (!currentBlocks || selectedElementIds.length === 0) return;
        
        const positions: { [id: string]: { x: number, y: number } } = {};
        for (const block of currentBlocks) {
            for (const el of block.elements) {
                if (selectedElementIds.includes(el.id)) {
                    const overridePos = el.viewOverrides?.[viewMode]?.position;
                    positions[el.id] = overridePos ?? el.position;
                }
            }
        }
        setDragStartPositions(positions);
    }, [selectedElementIds, viewMode]);

    const handleGroupDrag = useCallback((blockId: string, containerRect: DOMRect, dx: number, dy: number) => {
        if (!dragStartPositions || containerRect.width === 0 || containerRect.height === 0) return;

        const dxPercent = (dx / containerRect.width) * 100;
        const dyPercent = (dy / containerRect.height) * 100;
        
        updatePresent(currentState => ({
            ...currentState,
            blocks: currentState.blocks.map(block => ({
                ...block,
                elements: block.elements.map(el => {
                    if (selectedElementIds.includes(el.id) && dragStartPositions[el.id]) {
                        const startPos = dragStartPositions[el.id];
                        const newX = startPos.x + dxPercent;
                        const newY = startPos.y + dyPercent;
                        
                        const effectiveSize = el.viewOverrides?.[viewMode]?.size ?? el.size;
                        const clampedX = Math.max(0, Math.min(newX, 100 - effectiveSize.width));
                        const clampedY = Math.max(0, Math.min(newY, 100 - effectiveSize.height));
                        const clampedPos = { x: clampedX, y: clampedY };
                        
                        if (viewMode === 'desktop') {
                            return { ...el, position: clampedPos };
                        } else {
                            const newOverrides = {
                                ...(el.viewOverrides || {}),
                                [viewMode]: {
                                    ...(el.viewOverrides?.[viewMode] || {}),
                                    position: clampedPos
                                }
                            };
                            return { ...el, viewOverrides: newOverrides };
                        }
                    }
                    return el;
                })
            }))
        }));
    }, [dragStartPositions, selectedElementIds, updatePresent, viewMode]);

    const handleDragEnd = useCallback(() => {
        if (dragStartPositions) {
            set(current => ({...current}));
            setDragStartPositions(null);
        }
    }, [dragStartPositions, set]);

    const selectElement = useCallback((elementId: string, shiftKey: boolean) => {
        const containingGroupId = Object.keys(groups).find(gId => groups[gId].includes(elementId));
        
        if (shiftKey) {
            setSelectedElementIds(prev => {
                const newSelection = new Set(prev);
                if (containingGroupId) {
                    const groupElements = groups[containingGroupId];
                    const isGroupInSelection = groupElements.every(id => newSelection.has(id));
                    if (isGroupInSelection) {
                        groupElements.forEach(id => newSelection.delete(id));
                    } else {
                        groupElements.forEach(id => newSelection.add(id));
                    }
                } else {
                    if (newSelection.has(elementId)) {
                        newSelection.delete(elementId);
                    } else {
                        newSelection.add(elementId);
                    }
                }
                return Array.from(newSelection);
            });
        } else {
            if (containingGroupId) {
                if (JSON.stringify(groups[containingGroupId].sort()) === JSON.stringify([...selectedElementIds].sort())) {
                   return;
                }
                setSelectedElementIds(groups[containingGroupId]);
            } else {
                if (selectedElementIds.length === 1 && selectedElementIds[0] === elementId) {
                    return;
                }
                setSelectedElementIds([elementId]);
            }
        }
    }, [groups, selectedElementIds]);

    const groupSelection = useCallback(() => {
      if (selectedElementIds.length < 2) return;
      const newGroupId = `group-${generateId()}`;
      set(current => ({
          ...current,
          groups: {
              ...current.groups,
              [newGroupId]: selectedElementIds
          }
      }));
    }, [selectedElementIds, set]);

    const findGroupOfSelection = useCallback((currentGroups: Record<string, string[]>, selection: string[]) => {
      if (selection.length === 0) return null;
      for (const groupId in currentGroups) {
          const groupElements = new Set(currentGroups[groupId]);
          const selectionElements = new Set(selection);
          if (groupElements.size === selectionElements.size && [...groupElements].every(id => selectionElements.has(id))) {
              return groupId;
          }
      }
      return null;
    }, []);
    
    const isSelectionGrouped = useMemo(() => {
        return findGroupOfSelection(groups, selectedElementIds) !== null;
    }, [groups, selectedElementIds, findGroupOfSelection]);

    const ungroupSelection = useCallback(() => {
        const groupIdToUngroup = findGroupOfSelection(groups, selectedElementIds);
        if (!groupIdToUngroup) return;
        set(current => {
            const newGroups = { ...current.groups };
            delete newGroups[groupIdToUngroup];
            return { ...current, groups: newGroups };
        });
    }, [selectedElementIds, groups, set, findGroupOfSelection]);

    const deleteSelection = useCallback(() => {
        if (selectedElementIds.length === 0) return;
        set(current => {
            const newBlocks = current.blocks.map(block => ({
                ...block,
                elements: block.elements.filter(el => !selectedElementIds.includes(el.id))
            }));
            
            const newGroups = { ...current.groups };
            const selectionSet = new Set(selectedElementIds);
            for (const groupId in newGroups) {
                newGroups[groupId] = newGroups[groupId].filter(id => !selectionSet.has(id));
                if (newGroups[groupId].length < 2) {
                     delete newGroups[groupId];
                }
            }
            return { blocks: newBlocks, groups: newGroups };
        });
        clearSelection();
    }, [selectedElementIds, set, clearSelection]);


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
        copySelection,
        pasteSelection: pasteSelection,
        selectedElementIds,
        selectElement,
        clearSelection,
        setSelectedElementIds,
        handleDragStart,
        handleGroupDrag,
        handleDragEnd,
        groupSelection,
        ungroupSelection,
        deleteSelection,
        isSelectionGrouped,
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
