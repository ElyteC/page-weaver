"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { usePathname } from 'next/navigation'
import { useToast } from "@/hooks/use-toast"
import type { Block as BlockType, Element as ElementType } from "@/lib/types"
import BlockComponent from "./Block"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { isLargeDataUri, saveFile } from "@/lib/fileStorage"
import { useHistory } from "@/hooks/useHistory"
import { UndoRedoContext } from "@/context/UndoRedoContext"

const generateId = () => `id-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`

const createNewBlock = (): BlockType => ({
  id: generateId(),
  elements: [],
  minHeight: 400,
});

export default function Workspace() {
  const { state: blocks, set: setBlocks, reset: resetBlocks, undo, redo, canUndo, canRedo, history } = useHistory<BlockType[]>([]);
  const [isClient, setIsClient] = useState(false)
  
  const { toast } = useToast()
  const pathname = usePathname()
  const { isAuthenticated, isReady, registerSaveHandler, unregisterSaveHandler } = useAuth()
  
  const getStorageKey = useCallback(() => {
    const key = pathname || '/';
    return `page-weaver-blocks-${key}`;
  }, [pathname]);

  const stateRef = useRef(history.present);
  useEffect(() => {
      stateRef.current = history.present;
  }, [history.present]);

  useEffect(() => {
    setIsClient(true)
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
        
        // After a successful save, we can reset the history
        // so "Undo" is disabled, as the current state is the new baseline.
        resetBlocks(stateToSave);

        toast({ title: "Page Saved!", description: "Your changes have been saved successfully." });

      } catch (error) {
        console.error("Failed to save data:", error);
        
        let description = 'Could not save page data.';
        if (error instanceof Error && (error.name === 'QuotaExceededError' || error.message.includes('exceeded the quota'))) {
            description = "Could not save page data. Content like a large pasted image might be too large for browser storage. Please try uploading smaller files or using the upload buttons instead."
        }

        toast({
          variant: 'destructive',
          title: 'Save Failed',
          description,
        });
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

  const updateBlockElements = useCallback((blockId: string, elements: ElementType[]) => {
    setBlocks((prevBlocks) =>
      prevBlocks.map((b) => (b.id === blockId ? { ...b, elements } : b))
    )
  }, [setBlocks])

  if (!isClient || !isReady) {
    return (
      <div className="flex items-center justify-center py-10">
        <p className="text-muted-foreground">Loading Editor...</p>
      </div>
    )
  }

  return (
    <UndoRedoContext.Provider value={{ undo, redo, canUndo, canRedo }}>
      <div className="w-full h-auto">
        {blocks.map((block) => (
          <BlockComponent
            key={block.id}
            block={block}
            onClone={cloneBlock}
            onDelete={deleteBlock}
            onUpdate={updateBlock}
            onUpdateElements={updateBlockElements}
            generateId={generateId}
            isAuthenticated={isAuthenticated}
          />
        ))}
        <div className="flex justify-center my-8">
          <Button onClick={addBlock} variant="outline" className="py-6 px-8 rounded-full border-dashed border-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-solid">
            <PlusCircle className="mr-2 h-5 w-5" />
            Add New Block
          </Button>
        </div>
      </div>
    </UndoRedoContext.Provider>
  )
}
