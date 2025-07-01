
"use client"

import { useState, useEffect, useCallback } from "react"
import { usePathname } from 'next/navigation'
import { useToast } from "@/hooks/use-toast"
import type { Block as BlockType, Element as ElementType } from "@/lib/types"
import BlockComponent from "./Block"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"
import { useAuth } from "@/context/AuthContext"

const generateId = () => `id-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`

const createNewBlock = (): BlockType => ({
  id: generateId(),
  elements: [],
  minHeight: 400,
});

export default function Workspace() {
  const [blocks, setBlocks] = useState<BlockType[]>([createNewBlock()])
  const [isClient, setIsClient] = useState(false)
  
  const { toast } = useToast()
  const pathname = usePathname()
  const { isAuthenticated, isReady, setSavePage } = useAuth()
  
  const getStorageKey = useCallback(() => {
    const key = pathname || '/';
    return `page-weaver-blocks-${key}`;
  }, [pathname]);

  useEffect(() => {
    setIsClient(true)
    try {
      const storageKey = getStorageKey();
      const savedData = localStorage.getItem(storageKey);
      if (savedData) {
        const parsedBlocks = JSON.parse(savedData);
        setBlocks(parsedBlocks.length > 0 ? parsedBlocks : [createNewBlock()]);
      } else {
        setBlocks([createNewBlock()]);
      }
    } catch (error) {
      console.error("Failed to load or parse data from localStorage, starting fresh.", error);
      setBlocks([createNewBlock()]);
    }
  }, [pathname, getStorageKey])

  const handleSave = useCallback(() => {
    if (isClient) {
      try {
        localStorage.setItem(getStorageKey(), JSON.stringify(blocks));
      } catch (error) {
        console.error("Failed to save data to localStorage", error);
        toast({
          variant: 'destructive',
          title: 'Save Failed',
          description: 'Could not save page data. You might be out of browser storage space.',
        });
      }
    }
  }, [isClient, getStorageKey, blocks, toast]);

  // Register the save handler with the AuthContext
  useEffect(() => {
    if (setSavePage) {
      setSavePage(() => handleSave);
    }
    // Cleanup on unmount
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
