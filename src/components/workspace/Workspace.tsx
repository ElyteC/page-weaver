"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { usePathname } from 'next/navigation'
import { useToast } from "@/hooks/use-toast"
import type { Block as BlockType, Element as ElementType } from "@/lib/types"
import BlockComponent from "./Block"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { useClipboard } from "@/context/ClipboardContext"
import { isLargeDataUri, saveFile } from "@/lib/fileStorage"

const generateId = () => `id-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`

const createNewBlock = (): BlockType => ({
  id: generateId(),
  elements: [],
  minHeight: 400,
});

export default function Workspace() {
  const [blocks, setBlocks] = useState<BlockType[]>([])
  const [isClient, setIsClient] = useState(false)
  
  const { toast } = useToast()
  const pathname = usePathname()
  const { isAuthenticated, isReady, setSavePage } = useAuth()
  const { clipboardItem, setClipboardItem } = useClipboard();
  
  const getStorageKey = useCallback(() => {
    const key = pathname || '/';
    return `page-weaver-blocks-${key}`;
  }, [pathname]);

  const stateRef = useRef(blocks);
  useEffect(() => {
      stateRef.current = blocks;
  }, [blocks]);

  useEffect(() => {
    setIsClient(true)
    const storageKey = getStorageKey();

    const savedData = localStorage.getItem(storageKey);
    if (savedData) {
      try {
        const parsedBlocks = JSON.parse(savedData);
        setBlocks(parsedBlocks.length > 0 ? parsedBlocks : [createNewBlock()]);
      } catch (e) {
        setBlocks([createNewBlock()]);
      }
    } else {
      setBlocks([createNewBlock()]);
    }

  }, [pathname, getStorageKey]);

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
        
        setBlocks(stateToSave);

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
  }, [isClient, getStorageKey, toast, setBlocks]);

  useEffect(() => {
    if (setSavePage) {
      setSavePage(() => handleSave);
    }
    return () => { 
      if (setSavePage) {
        setSavePage(null);
      }
    }
  }, [setSavePage, handleSave]);


  const addBlock = useCallback(() => {
    setBlocks((prevBlocks) => [...prevBlocks, createNewBlock()])
  }, [])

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
  }, [])

  const deleteBlock = useCallback((blockId: string) => {
    setBlocks((prevBlocks) => {
      if (prevBlocks.length <= 1) {
        return [createNewBlock()];
      } else {
        return prevBlocks.filter((b) => b.id !== blockId);
      }
    });
  }, [])

  const updateBlock = useCallback((blockId: string, newProps: Partial<BlockType>) => {
    setBlocks(prevBlocks => prevBlocks.map(b => b.id === blockId ? { ...b, ...newProps } : b));
  }, []);

  const updateBlockElements = useCallback((blockId: string, elements: ElementType[]) => {
    setBlocks((prevBlocks) =>
      prevBlocks.map((b) => (b.id === blockId ? { ...b, elements } : b))
    )
  }, [])

  const cloneElement = useCallback((blockId: string, elementToClone: ElementType) => {
    setBlocks(prevBlocks => {
      const newBlocks = [...prevBlocks];
      const blockIndex = newBlocks.findIndex(b => b.id === blockId);
      if (blockIndex === -1) return prevBlocks;

      const block = { ...newBlocks[blockIndex] };
      const newElements = [...block.elements];
      
      const newElement: ElementType = {
        ...elementToClone,
        id: generateId(),
        position: {
          x: Math.min(elementToClone.position.x + 2, 100 - elementToClone.size.width),
          y: Math.min(elementToClone.position.y + 2, 100 - elementToClone.size.height),
        },
        zIndex: newElements.length,
      };

      const index = newElements.findIndex(el => el.id === elementToClone.id);
      newElements.splice(index + 1, 0, newElement);
      block.elements = newElements;
      newBlocks[blockIndex] = block;
      return newBlocks;
    });
  }, []);
  
  const handlePaste = useCallback((targetBlockId: string) => {
    if (!clipboardItem) return;

    const { element: elementToPaste, sourceBlockId } = clipboardItem;

    setBlocks(prevBlocks => {
        let newBlocks = [...prevBlocks];
        let wasCut = false;
        
        // If it was a 'cut' operation, remove element from the source block first
        if (sourceBlockId) {
            const sourceBlockIndex = newBlocks.findIndex(b => b.id === sourceBlockId);
            if (sourceBlockIndex !== -1) {
                const sourceBlock = { ...newBlocks[sourceBlockIndex] };
                if (sourceBlock.elements.some(el => el.id === elementToPaste.id)) {
                  sourceBlock.elements = sourceBlock.elements.filter(el => el.id !== elementToPaste.id);
                  newBlocks[sourceBlockIndex] = sourceBlock;
                  wasCut = true;
                }
            }
        }
        
        // Find target block and add the element
        const targetBlockIndex = newBlocks.findIndex(b => b.id === targetBlockId);
        if (targetBlockIndex === -1) return prevBlocks; 

        const targetBlock = { ...newBlocks[targetBlockIndex] };
        const newElement = {
            ...elementToPaste,
            id: wasCut ? elementToPaste.id : generateId(), 
            position: { x: 10, y: 10 },
            zIndex: targetBlock.elements.length,
        };
        targetBlock.elements = [...targetBlock.elements, newElement];
        newBlocks[targetBlockIndex] = targetBlock;
        
        // Clear clipboard only after a successful cut & paste
        if (wasCut) {
            setClipboardItem(null);
        }

        return newBlocks;
    });
  }, [clipboardItem, setClipboardItem]);


  if (!isClient || !isReady) {
    return (
      <div className="flex items-center justify-center py-10">
        <p className="text-muted-foreground">Loading Editor...</p>
      </div>
    )
  }

  return (
    <div className="w-full h-auto">
      {blocks.map((block) => (
        <BlockComponent
          key={block.id}
          block={block}
          onClone={cloneBlock}
          onDelete={deleteBlock}
          onUpdate={updateBlock}
          onUpdateElements={updateBlockElements}
          onCloneElement={cloneElement}
          onPaste={handlePaste}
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
  )
}
