"use client"

import { useState, useEffect, useCallback } from "react"
import { usePathname } from 'next/navigation'
import { useToast } from "@/hooks/use-toast"
import type { Block as BlockType, Element as ElementType } from "@/lib/types"
import BlockComponent from "./Block"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"

const generateId = () => `id-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`

const defaultBlock: BlockType = {
  id: generateId(),
  elements: [
    {
      id: generateId(),
      type: 'image',
      position: { x: 5, y: 10 },
      size: { width: 35, height: 50 },
      src: 'https://placehold.co/600x400.png',
    },
    {
      id: generateId(),
      type: 'text',
      position: { x: 45, y: 15 },
      size: { width: 50, height: 25 },
      content: 'This is editable text. You can move, resize, and style it.',
      style: {
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        fontFamily: 'font-playfair',
      },
    },
    {
      id: generateId(),
      type: 'video',
      position: { x: 45, y: 45 },
      size: { width: 50, height: 40 },
      url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm',
      src: undefined,
    }
  ],
  minHeight: 600,
  width: 100,
  opacity: 1,
  bgImage: null,
  bgVideo: null
};

export default function Workspace() {
  const [blocks, setBlocks] = useState<BlockType[]>([])
  const [isClient, setIsClient] = useState(false)
  const { toast } = useToast()
  const pathname = usePathname()

  const getStorageKey = useCallback(() => `page-weaver-blocks-${pathname || '/'}`, [pathname]);

  useEffect(() => {
    setIsClient(true)
    try {
      const savedBlocks = localStorage.getItem(getStorageKey());
      if (savedBlocks) {
        setBlocks(JSON.parse(savedBlocks));
      } else {
        setBlocks([defaultBlock]);
      }
    } catch (error) {
      console.error("Failed to load blocks from localStorage", error);
      setBlocks([defaultBlock]);
    }
  }, [pathname, getStorageKey])

  useEffect(() => {
    if (isClient) {
      try {
        localStorage.setItem(getStorageKey(), JSON.stringify(blocks));
      } catch (error) {
        console.error("Failed to save blocks to localStorage", error);
      }
    }
  }, [blocks, isClient, getStorageKey]);

  const addBlock = useCallback(() => {
    setBlocks((prevBlocks) => [...prevBlocks, { 
      ...defaultBlock,
      id: generateId(),
      elements: [] // New blocks should be empty
    }])
    toast({
      title: "Block Added",
      description: "A new empty block has been added to your page.",
    })
  }, [toast])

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
    toast({
      title: "Block Cloned",
      description: "The block has been successfully duplicated.",
    })
  }, [toast])

  const deleteBlock = useCallback((blockId: string) => {
    if (blocks.length <= 1) {
      toast({
        variant: "destructive",
        title: "Action Forbidden",
        description: "You cannot delete the last block.",
      })
      return
    }
    setBlocks((prevBlocks) => prevBlocks.filter((b) => b.id !== blockId))
    toast({
      title: "Block Deleted",
      description: "The block has been removed from your page.",
    })
  }, [blocks.length, toast])

  const updateBlock = useCallback((blockId: string, newProps: Partial<BlockType>) => {
    setBlocks(prevBlocks => prevBlocks.map(b => b.id === blockId ? { ...b, ...newProps } : b));
  }, []);

  const updateBlockElements = useCallback((blockId: string, elements: ElementType[]) => {
    setBlocks((prevBlocks) =>
      prevBlocks.map((b) => (b.id === blockId ? { ...b, elements } : b))
    )
  }, [])

  if (!isClient) {
    return (
      <div className="flex items-center justify-center py-10">
        <p className="text-muted-foreground">Loading Workspace...</p>
      </div>
    )
  }

  return (
    <div className="w-full">
      {blocks.map((block) => (
        <BlockComponent
          key={block.id}
          block={block}
          onClone={cloneBlock}
          onDelete={deleteBlock}
          onUpdate={updateBlock}
          onUpdateElements={updateBlockElements}
          generateId={generateId}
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
