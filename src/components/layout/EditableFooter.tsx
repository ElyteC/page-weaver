
"use client"

import { useState, useEffect, useCallback, useRef, useContext } from "react";
import type { Block, Element, ElementType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Plus, Type, Image as ImageIcon, Video, LayoutGrid } from "lucide-react";
import { TextElement } from "../elements/TextElement";
import { ImageElement } from "../elements/ImageElement";
import { VideoElement } from "../elements/VideoElement";
import { GridElement } from "../elements/GridElement";
import { DraggableElement } from "../workspace/DraggableElement";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context/AuthContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { ThemeContext } from "@/context/ThemeContext";
import { useToast } from "@/hooks/use-toast";
import { saveFile, isLargeDataUri } from "@/lib/fileStorage";
import { useStoredFile } from "@/hooks/useStoredFile";

const STORAGE_KEY = 'page-weaver-footer-block';
const generateId = () => `id-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

const createText = (
  id: string,
  content: string,
  { x, y, w, h }: { x: number; y: number; w: number; h: number },
  options: Partial<Element> = {}
): Element => {
  let finalContent = content;
  if (options.style?.fontWeight === 'bold') {
    finalContent = `<b>${finalContent}</b>`;
  }
  if (options.style?.fontStyle === 'italic') {
    finalContent = `<i>${finalContent}</i>`;
  }
  
  return {
    id,
    type: 'text',
    content: finalContent,
    position: { x, y },
    size: { width: w, height: h },
    zIndex: (options.zIndex || 1),
    link: options.link,
    style: {
      fontSize: 14,
      textAlign: 'left',
      ...options.style,
      fontWeight: undefined,
      fontStyle: undefined,
    },
  };
};

const createDefaultFooterBlock = (): Block => ({
  id: 'footer-block',
  elements: [
    // Column 1: Company
    createText('footer-company-title', 'Company', { x: 5, y: 10, w: 20, h: 10 }, { style: { fontWeight: 'bold', fontSize: 16 } }),
    createText('footer-about-link', 'About Us', { x: 5, y: 25, w: 20, h: 8 }, { link: '#' }),
    createText('footer-team-link', 'Team', { x: 5, y: 35, w: 20, h: 8 }, { link: '#' }),
    createText('footer-contact-link', 'Contact', { x: 5, y: 45, w: 20, h: 8 }, { link: 'mailto:info@example.com' }),

    // Column 2: Legal
    createText('footer-legal-title', 'Legal', { x: 30, y: 10, w: 20, h: 10 }, { style: { fontWeight: 'bold', fontSize: 16 } }),
    createText('footer-terms-link', 'Terms & Conditions', { x: 30, y: 25, w: 20, h: 8 }, { link: '#' }),
    createText('footer-privacy-link', 'Privacy Policy', { x: 30, y: 35, w: 20, h: 8 }, { link: '#' }),
    createText('footer-cookies-link', 'Cookies', { x: 30, y: 45, w: 20, h: 8 }, { link: '#' }),
    
    // Column 3: Social Media
    createText('footer-social-title', 'Social', { x: 55, y: 10, w: 20, h: 10 }, { style: { fontWeight: 'bold', fontSize: 16 } }),
    createText('footer-twitter-link', 'Twitter / X', { x: 55, y: 25, w: 20, h: 8 }, { link: '#' }),
    createText('footer-linkedin-link', 'LinkedIn', { x: 55, y: 35, w: 20, h: 8 }, { link: '#' }),
    createText('footer-instagram-link', 'Instagram', { x: 55, y: 45, w: 20, h: 8 }, { link: '#' }),
    
    // Bottom copyright
    createText('footer-copyright', '© 2024 Page Weaver. All Rights Reserved.', { x: 5, y: 85, w: 90, h: 10 }, { style: { fontSize: 12, textAlign: 'center' } }),
  ],
  minHeight: 250,
  width: 100,
  marginTop: 0,
  marginBottom: 0
});

export default function EditableFooter() {
  const [footerBlock, setFooterBlock] = useState<Block>(createDefaultFooterBlock());
  const [isClient, setIsClient] = useState(false);
  
  const { isAuthenticated, registerSaveHandler, unregisterSaveHandler } = useAuth();
  const isMobile = useIsMobile();
  const themeContext = useContext(ThemeContext);
  const containerRef = useRef<HTMLDivElement>(null);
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
        setFooterBlock(createDefaultFooterBlock());
      }
    } catch (error) {
      console.error("Failed to load footer data from localStorage.", error);
      setFooterBlock(createDefaultFooterBlock());
    }
  }, []);

  useEffect(() => {
    if (registerSaveHandler && unregisterSaveHandler) {
      registerSaveHandler(handleSaveFooter);
    }
    return () => {
      if (unregisterSaveHandler) {
        unregisterSaveHandler(handleSaveFooter);
      }
    }
  }, [registerSaveHandler, unregisterSaveHandler, handleSaveFooter]);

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
  
  const handleDuplicate = (elementToDuplicate: Element) => {
    const newElement = {
      ...elementToDuplicate,
      id: generateId(),
      position: {
        x: elementToDuplicate.position.x + 2,
        y: elementToDuplicate.position.y + 2,
      },
      zIndex: footerBlock.elements.length + 1,
    };
    setFooterBlock(prev => ({ ...prev, elements: [...prev.elements, newElement]}));
    toast({ title: "Element Duplicated" });
  };
  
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

  const displayFooterBgImage = useStoredFile(theme.footerBgImage);
  const displayFooterBgVideo = useStoredFile(theme.footerBgVideo);

  const hasPageSkin = !!(theme.pageSkin || theme.pageVideoSkin);
  const hasFooterBgMedia = !!(displayFooterBgImage || displayFooterBgVideo);
  const blockBackgroundColor = hasFooterBgMedia
    ? 'transparent' 
    : theme.footerBg || (hasPageSkin ? 'transparent' : 'hsl(var(--card))');

  return (
    <footer 
      className={`relative border-t overflow-hidden ${blockClasses}`}
      style={{ 
        backgroundColor: blockBackgroundColor
      }}
    >
      {displayFooterBgImage && (
        <div className="absolute inset-0 z-0 bg-cover bg-center" style={{ backgroundImage: `url(${displayFooterBgImage})`, opacity: theme.footerOpacity }} />
      )}
      {displayFooterBgVideo && (
        <video
          key={displayFooterBgVideo}
          autoPlay
          loop
          muted
          playsInline
          src={displayFooterBgVideo}
          className="absolute inset-0 z-0 w-full h-full object-cover"
          style={{ opacity: theme.footerOpacity }}
        />
      )}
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
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      <div className="relative z-10 mx-auto" style={{ maxWidth: `${footerBlock.width}%` }}>
        <div ref={containerRef} className="relative w-full py-8 px-4 md:px-8" style={{ minHeight: `${footerBlock.minHeight}px` }}>
          {footerBlock.elements.map((element) => (
             <DraggableElement 
              key={element.id} 
              element={element} 
              onUpdate={updateElement} 
              onDelete={deleteElement}
              onOrderChange={handleElementOrderChange}
              onDuplicate={handleDuplicate}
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
