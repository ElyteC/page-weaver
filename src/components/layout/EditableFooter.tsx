"use client"

import { useState, useEffect, useCallback, useRef, useContext } from "react";
import type { Block, Element, ElementType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Plus, Type, Image as ImageIcon, Video, LayoutGrid, ClipboardPaste } from "lucide-react";
import { TextElement } from "../elements/TextElement";
import { ImageElement } from "../elements/ImageElement";
import { VideoElement } from "../elements/VideoElement";
import { GridElement } from "../elements/GridElement";
import { DraggableElement } from "../workspace/DraggableElement";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context/AuthContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { ThemeContext } from "@/context/ThemeContext";
import { useClipboard } from "@/context/ClipboardContext";
import { useToast } from "@/hooks/use-toast";
import { saveFile, isLargeDataUri } from "@/lib/fileStorage";

const STORAGE_KEY = 'page-weaver-footer-block';
const generateId = () => `id-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

const createNewFooterBlock = (): Block => ({
  id: 'footer-block',
  elements: [],
  minHeight: 250,
  width: 100,
  opacity: 1,
  bgImage: null,
  bgVideo: null,
  marginTop: 0,
  marginBottom: 0
});

export default function EditableFooter() {
  const [footerBlock, setFooterBlock] = useState<Block>(createNewFooterBlock());
  const [isClient, setIsClient] = useState(false);
  
  const { isAuthenticated, setSavePage } = useAuth();
  const isMobile = useIsMobile();
  const themeContext = useContext(ThemeContext);
  const containerRef = useRef<HTMLDivElement>(null);
  const { clipboardItem, setClipboardItem } = useClipboard();
  const { toast } = useToast();

  const canEdit = isAuthenticated && !isMobile;

  const stateRef = useRef(footerBlock);
  useEffect(() => {
      stateRef.current = footerBlock;
  }, [footerBlock]);

  const handleSaveFooter = useCallback(async () => {
    if (isClient) {
      try {
        const stateToSave: Block = JSON.parse(JSON.stringify(stateRef.current));

        if (stateToSave.bgImage && isLargeDataUri(stateToSave.bgImage)) {
          stateToSave.bgImage = await saveFile(stateToSave.bgImage);
        }
        if (stateToSave.bgVideo && isLargeDataUri(stateToSave.bgVideo)) {
          stateToSave.bgVideo = await saveFile(stateToSave.bgVideo);
        }
        for (const element of stateToSave.elements) {
          if (element.src && isLargeDataUri(element.src)) {
            element.src = await saveFile(element.src);
          }
          if (element.style?.gridBgImage && isLargeDataUri(element.style.gridBgImage)) {
            element.style.gridBgImage = await saveFile(element.style.gridBgImage);
          }
        }
        
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
        setFooterBlock(stateToSave); // Update state with new db keys
      } catch (error) {
        console.error("Failed to save footer data:", error);
      }
    }
  }, [isClient]);

  useEffect(() => {
    setIsClient(true);
    try {
      const savedData = localStorage.getItem(STORAGE_KEY);
      if (savedData) {
        setFooterBlock(JSON.parse(savedData));
      } else {
        setFooterBlock(createNewFooterBlock());
      }
    } catch (error) {
      console.error("Failed to load footer data from localStorage.", error);
      setFooterBlock(createNewFooterBlock());
    }
  }, []);

  useEffect(() => {
    // This is a bit of a hack to add another save handler.
    // A better implementation would have a centralized save manager.
    if (setSavePage) {
      setSavePage(prev => async () => {
        if (prev) await prev();
        await handleSaveFooter();
      });
    }
    return () => {
      if (setSavePage) {
        setSavePage(null);
      }
    }
  }, [setSavePage, handleSaveFooter]);

  const addElement = (type: ElementType) => {
    const newElement: Element = { 
      id: generateId(), 
      type,
      position: { x: 10, y: 10 },
      size: { width: 30, height: type === 'text' ? 15 : 25 },
      zIndex: footerBlock.elements.length,
    }
    setFooterBlock(prev => ({ ...prev, elements: [...prev.elements, newElement] }));
  }

  const updateElement = (elementId: string, newProps: Partial<Element>) => {
    setFooterBlock(prev => ({
      ...prev,
      elements: prev.elements.map(el => (el.id === elementId ? { ...el, ...newProps } : el))
    }));
  }

  const deleteElement = (elementId: string) => {
    setFooterBlock(prev => ({ ...prev, elements: prev.elements.filter(el => el.id !== elementId) }));
  }
  
  const handleElementOrderChange = (elementId: string, direction: 'front' | 'back') => {
    let newElements = [...footerBlock.elements];
    const zIndexes = newElements.map(el => el.zIndex || 0);
    const targetElement = newElements.find(el => el.id === elementId);

    if (!targetElement) return;

    if (direction === 'front') {
      const maxZ = zIndexes.length > 0 ? Math.max(...zIndexes) : 0;
      targetElement.zIndex = maxZ + 1;
    } else {
      const minZ = zIndexes.length > 0 ? Math.min(...zIndexes) : 0;
      targetElement.zIndex = minZ - 1;
    }
    setFooterBlock(prev => ({...prev, elements: newElements}));
  };
  
  const handleCut = (element: Element) => {
    setClipboardItem({ element, sourceBlockId: footerBlock.id });
    toast({ title: "Element Cut", description: "Paste it in another block." });
  };

  const handleCopy = (element: Element) => {
    setClipboardItem({ element, sourceBlockId: null });
    toast({ title: "Element Copied" });
  };
  
  const handlePaste = () => {
    if (!clipboardItem) return;

    const { element: elementToPaste, sourceBlockId } = clipboardItem;
    
    // If cut from the footer itself, do nothing on paste
    if(sourceBlockId === footerBlock.id) return;
    
    const newElement = {
        ...elementToPaste,
        id: generateId(), 
        position: { x: 10, y: 10 },
        zIndex: footerBlock.elements.length,
    };
    
    setFooterBlock(prev => ({ ...prev, elements: [...prev.elements, newElement]}));
    
    if(sourceBlockId) {
       toast({ title: "Pasted, but source not cleared.", description: "Cut/Paste from page to footer moves as a copy."});
       setClipboardItem(null);
    }
  };

  const renderElement = (element: Element) => {
    switch (element.type) {
      case 'text':
        return <TextElement key={element.id} element={element} onUpdate={updateElement} canEdit={canEdit} />
      case 'image':
        return <ImageElement key={element.id} element={element} onUpdate={updateElement} canEdit={canEdit} />
      case 'video':
        return <VideoElement key={element.id} element={element} onUpdate={updateElement} canEdit={canEdit} />
      case 'grid':
        return <GridElement key={element.id} element={element} onUpdate={updateElement} canEdit={canEdit} />
      default:
        return null
    }
  }
  
  if (!themeContext) return null;
  const { theme } = themeContext;
  const blockClasses = canEdit ? "group/block" : "";

  return (
    <footer 
      className={`relative border-t overflow-hidden ${blockClasses}`}
      style={{ backgroundColor: theme.footerBg || 'hsl(var(--card))' }}
    >
      {canEdit && (
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover/block:opacity-100 transition-opacity z-40">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8"><Plus /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Add Element</DropdownMenuLabel>
              <DropdownMenuItem onSelect={() => addElement('text')}><Type className="mr-2 h-4 w-4" />Text</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => addElement('image')}><ImageIcon className="mr-2 h-4 w-4" />Image</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => addElement('video')}><Video className="mr-2 h-4 w-4" />Video</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => addElement('grid')}><LayoutGrid className="mr-2 h-4 w-4" />Grid</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={handlePaste} disabled={!clipboardItem || clipboardItem.sourceBlockId === footerBlock.id}><ClipboardPaste className="mr-2 h-4 w-4" />Paste</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      <div className="relative z-10 mx-auto" style={{ maxWidth: `${footerBlock.width}%` }}>
        <div ref={containerRef} className="relative w-full py-8" style={{ minHeight: `${footerBlock.minHeight}px` }}>
          {footerBlock.elements.map((element) => (
             <DraggableElement 
              key={element.id} 
              element={element} 
              onUpdate={updateElement} 
              onDelete={deleteElement}
              onOrderChange={handleElementOrderChange}
              onCopy={handleCopy}
              onCut={handleCut}
              containerRef={containerRef}
              isAuthenticated={isAuthenticated}
            >
              {renderElement(element)}
            </DraggableElement>
          ))}
        </div>
      </div>
    </footer>
  );
}
