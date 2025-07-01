
"use client"

import { useState, useEffect, useCallback, useRef } from "react"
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
  width: 100,
  opacity: 1,
  bgImage: null,
  bgVideo: null,
  marginTop: 16,
  marginBottom: 16,
});

interface PageData {
  blocks: BlockType[];
}

export default function Workspace() {
  const [blocks, setBlocks] = useState<BlockType[]>([createNewBlock()])
  const blocksRef = useRef(blocks);
  const [isClient, setIsClient] = useState(false)
  
  const { toast } = useToast()
  const pathname = usePathname()
  const { isAuthenticated, isReady, setSavePage } = useAuth()

  useEffect(() => {
    blocksRef.current = blocks;
  }, [blocks]);

  const getStorageKey = useCallback(() => {
    const key = pathname || '/';
    return `page-weaver-data-${key}`;
  }, [pathname]);

  useEffect(() => {
    setIsClient(true)
    try {
      const storageKey = getStorageKey();
      const oldStorageKey = storageKey.replace('page-weaver-data-', 'page-weaver-blocks-');

      const savedNewData = localStorage.getItem(storageKey);
      const savedOldData = localStorage.getItem(oldStorageKey);
      
      if (savedNewData) {
        const pageData = JSON.parse(savedNewData) as PageData;
        setBlocks(pageData.blocks && pageData.blocks.length > 0 ? pageData.blocks : [createNewBlock()]);
      } else if (savedOldData) {
        const parsedBlocks = JSON.parse(savedOldData) as BlockType[];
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
        const stateToSave = blocksRef.current.map(block => {
          const { elements, bgImage, bgVideo, ...restOfBlock } = block;

          const lightElements = elements.map(el => {
            // Create a new element object, excluding properties that might contain large data URIs
            const { src, url, style, ...restOfEl } = el;
            const newEl: Partial<ElementType> = { ...restOfEl };

            // Only include 'src' if it's not a data URI
            if (src && !src.startsWith('data:')) {
              newEl.src = src;
            }
            // Only include 'url' if it's not a data URI
            if (url && !url.startsWith('data:')) {
              newEl.url = url;
            }
            
            // Handle styles, specifically filtering out data URIs from grid backgrounds
            if (style) {
                const { gridBgImage, ...restOfStyle } = style;
                const newStyle: typeof style = {...restOfStyle};
                if (gridBgImage && !gridBgImage.startsWith('data:')) {
                    newStyle.gridBgImage = gridBgImage;
                }
                newEl.style = newStyle;
            }

            return newEl as ElementType;
          });

          const newBlock: Partial<BlockType> = { ...restOfBlock, elements: lightElements };
          if (bgImage && !bgImage.startsWith('data:')) {
            newBlock.bgImage = bgImage;
          }
          if (bgVideo && !bgVideo.startsWith('data:')) {
            newBlock.bgVideo = bgVideo;
          }

          return newBlock;
        });
        
        const pageData: PageData = { blocks: stateToSave as BlockType[] };
        const storageKey = getStorageKey();
        localStorage.setItem(storageKey, JSON.stringify(pageData));
        
        const oldStorageKey = storageKey.replace('page-weaver-data-', 'page-weaver-blocks-');
        if (localStorage.getItem(oldStorageKey)) {
          localStorage.removeItem(oldStorageKey);
        }

      } catch (error) {
        console.error("Failed to save data to localStorage", error);
        if (error instanceof DOMException && error.name === 'QuotaExceededError') {
           toast({
              variant: 'destructive',
              title: 'Save Failed: Storage Full',
              description: 'Your browser storage is full. This can happen if you paste very large images or videos directly. Please try uploading files instead.',
              duration: 10000,
           });
        } else {
           toast({
              variant: 'destructive',
              title: 'Save Failed',
              description: 'Could not save page data.',
           });
        }
      }
    }
  }, [isClient, getStorageKey, toast]);

  useEffect(() => {
    if (setSavePage) {
      setSavePage(handleSave);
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
