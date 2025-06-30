
"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { usePathname } from 'next/navigation'
import { useToast } from "@/hooks/use-toast"
import type { Block as BlockType, Element as ElementType } from "@/lib/types"
import BlockComponent from "./Block"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import Ruler from "./Ruler"
import Guide from "./Guide"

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

interface GuideType {
  id: string;
  position: number;
}

interface PageData {
  blocks: BlockType[];
  guides: {
    horizontal: GuideType[];
    vertical: GuideType[];
  };
}

export default function Workspace() {
  const [blocks, setBlocks] = useState<BlockType[]>([])
  const [guides, setGuides] = useState<{ horizontal: GuideType[], vertical: GuideType[] }>({ horizontal: [], vertical: [] });
  const [newGuide, setNewGuide] = useState<{ orientation: 'horizontal' | 'vertical', position: number } | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [scrollPos, setScrollPos] = useState({ top: 0, left: 0 });
  
  const { toast } = useToast()
  const pathname = usePathname()
  const { isAuthenticated, isReady, setSavePage } = useAuth()
  
  const workspaceRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{
      type: 'new' | 'existing';
      orientation: 'horizontal' | 'vertical';
      id: string | null;
      offset: number;
  } | null>(null);


  const getStorageKey = useCallback(() => {
    let key = pathname || '/';
    if (key.startsWith('/editor')) {
      key = key.substring(7) || '/';
    }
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
        setGuides(pageData.guides || { horizontal: [], vertical: [] });
      } else if (savedOldData) {
        // Migrate from old format
        const parsedBlocks = JSON.parse(savedOldData) as BlockType[];
        setBlocks(parsedBlocks.length > 0 ? parsedBlocks : [createNewBlock()]);
        setGuides({ horizontal: [], vertical: [] });
      } else {
        // No data exists, start fresh
        setBlocks([createNewBlock()]);
        setGuides({ horizontal: [], vertical: [] });
      }
    } catch (error) {
      console.error("Failed to load or parse data from localStorage, starting fresh.", error);
      setBlocks([createNewBlock()]);
      setGuides({ horizontal: [], vertical: [] });
    }
  }, [pathname, getStorageKey])

  const handleSave = useCallback(() => {
    if (isClient) {
      try {
        const stateToSave = blocks.map(block => {
          const { elements, ...restOfBlock } = block;
          const lightElements = elements.map(el => {
            const { src, url, ...restOfEl } = el;
            const newEl: Partial<ElementType> = { ...restOfEl };
            if (src && !src.startsWith('db:')) newEl.src = src;
            else if (src) newEl.src = src;
            if (url) newEl.url = url;
            return newEl as ElementType;
          });
          return { ...restOfBlock, elements: lightElements };
        });

        const pageData: PageData = { blocks: stateToSave, guides };
        const storageKey = getStorageKey();
        localStorage.setItem(storageKey, JSON.stringify(pageData));
        
        const oldStorageKey = storageKey.replace('page-weaver-data-', 'page-weaver-blocks-');
        if (localStorage.getItem(oldStorageKey)) {
          localStorage.removeItem(oldStorageKey);
        }

      } catch (error) {
        console.error("Failed to save data to localStorage", error);
        toast({
            variant: 'destructive',
            title: 'Save Failed',
            description: 'Could not save page data. The data might be too large.',
        });
      }
    }
  }, [blocks, guides, isClient, getStorageKey, toast]);

  useEffect(() => {
    if (setSavePage) setSavePage(() => handleSave);
    return () => { if (setSavePage) setSavePage(null); }
  }, [setSavePage, handleSave]);


  const handleGuideMouseMove = useCallback((e: MouseEvent) => {
    if (!dragState.current || !workspaceRef.current) return;

    const rect = workspaceRef.current.getBoundingClientRect();
    const { orientation } = dragState.current;
    
    let newPosition;
    if (orientation === 'horizontal') {
      newPosition = e.pageY - rect.top + workspaceRef.current.scrollTop;
    } else {
      newPosition = e.pageX - rect.left + workspaceRef.current.scrollLeft;
    }

    if (dragState.current.type === 'new') {
      setNewGuide({ orientation, position: newPosition });
    } else if (dragState.current.id) {
      setGuides(prev => ({
        ...prev,
        [orientation]: prev[orientation].map(g =>
          g.id === dragState.current!.id ? { ...g, position: newPosition } : g
        ),
      }));
    }
  }, []);
  
  const handleGuideMouseUp = useCallback(() => {
    if (dragState.current?.type === 'new' && newGuide) {
      setGuides(prev => ({
        ...prev,
        [newGuide.orientation]: [
          ...prev[newGuide.orientation],
          { id: generateId(), position: newGuide.position },
        ],
      }));
    }
    dragState.current = null;
    setNewGuide(null);
    window.removeEventListener('mousemove', handleGuideMouseMove);
    window.removeEventListener('mouseup', handleGuideMouseUp);
  }, [newGuide, handleGuideMouseMove]);


  const handleRulerDragStart = useCallback((orientation: 'horizontal' | 'vertical', startPosition: number) => {
      if (!workspaceRef.current) return;
      dragState.current = { type: 'new', orientation, id: null, offset: 0 };
      const rect = workspaceRef.current.getBoundingClientRect();
      const initialPos = orientation === 'horizontal' ? startPosition - rect.top + workspaceRef.current.scrollTop : startPosition - rect.left + workspaceRef.current.scrollLeft;
      setNewGuide({ orientation, position: initialPos });
      window.addEventListener('mousemove', handleGuideMouseMove);
      window.addEventListener('mouseup', handleGuideMouseUp);
    }, [handleGuideMouseMove, handleGuideMouseUp]);

  const handleGuideDragStart = useCallback((e: React.MouseEvent, orientation: 'horizontal' | 'vertical', id: string) => {
      e.stopPropagation();
      dragState.current = { type: 'existing', orientation, id, offset: 0 };
      window.addEventListener('mousemove', handleGuideMouseMove);
      window.addEventListener('mouseup', handleGuideMouseUp);
    },[handleGuideMouseMove, handleGuideMouseUp]);
    
  const deleteGuide = useCallback((orientation: 'horizontal' | 'vertical', id: string) => {
    setGuides(prev => ({
      ...prev,
      [orientation]: prev[orientation].filter(g => g.id !== id),
    }));
  }, []);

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
    if (blocks.length <= 1) {
      setBlocks([createNewBlock()]);
    } else {
       setBlocks((prevBlocks) => prevBlocks.filter((b) => b.id !== blockId))
    }
  }, [blocks.length])

  const updateBlock = useCallback((blockId: string, newProps: Partial<BlockType>) => {
    setBlocks(prevBlocks => prevBlocks.map(b => b.id === blockId ? { ...b, ...newProps } : b));
  }, []);

  const updateBlockElements = useCallback((blockId: string, elements: ElementType[]) => {
    setBlocks((prevBlocks) =>
      prevBlocks.map((b) => (b.id === blockId ? { ...b, elements } : b))
    )
  }, [])

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollPos({ top: e.currentTarget.scrollTop, left: e.currentTarget.scrollLeft });
  };


  if (!isClient || !isReady) {
    return (
      <div className="flex items-center justify-center py-10">
        <p className="text-muted-foreground">Loading Editor...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center py-10">
        <p className="text-muted-foreground">You must be logged in to access the editor.</p>
      </div>
    )
  }

  return (
    <div className="w-full h-[calc(100vh_-_100px)] relative pl-[30px] pt-[30px]">
        <div className="absolute top-0 left-0 w-[30px] h-[30px] bg-card border-b border-r border-border z-50" />
        <Ruler orientation="horizontal" scrollPos={scrollPos.left} onGuideDragStart={handleRulerDragStart} />
        <Ruler orientation="vertical" scrollPos={scrollPos.top} onGuideDragStart={handleRulerDragStart} />
        <div 
          ref={workspaceRef} 
          className="relative h-full overflow-auto"
          onScroll={handleScroll}
        >
          {/* Render Existing Guides */}
          {guides.horizontal.map(guide => (
            <Guide key={guide.id} {...guide} orientation="horizontal" onDelete={deleteGuide} onDragStart={handleGuideDragStart} />
          ))}
          {guides.vertical.map(guide => (
            <Guide key={guide.id} {...guide} orientation="vertical" onDelete={deleteGuide} onDragStart={handleGuideDragStart} />
          ))}

          {/* Render New Guide being dragged */}
          {newGuide && (
             <div
              className={`absolute z-50 bg-green-500 ${newGuide.orientation === 'horizontal' ? 'w-full h-[1px]' : 'h-full w-[1px]'}`}
              style={newGuide.orientation === 'horizontal' ? { top: newGuide.position } : { left: newGuide.position }}
            />
          )}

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
    </div>
  )
}
