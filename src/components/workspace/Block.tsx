
"use client"

import { useContext, useState, useCallback, useEffect, useRef } from "react"
import type { Block, Element, ElementType } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Copy, Trash2, GripVertical, Settings2, Plus, Type, Image as ImageIcon, Video, LayoutGrid, Paintbrush, Minus, MoveRight, Square, Circle, ClipboardPaste } from "lucide-react"
import { TextElement } from "../elements/TextElement"
import { ImageElement } from "../elements/ImageElement"
import { VideoElement } from "../elements/VideoElement"
import { GridElement } from "../elements/GridElement"
import { ShapeElement } from "../elements/ShapeElement"
import { ThemeContext } from "@/context/ThemeContext"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { DraggableElement } from "./DraggableElement"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuPortal, DropdownMenuSubContent } from "@/components/ui/dropdown-menu"
import { useIsMobile } from "@/hooks/use-mobile"
import { useToast } from "@/hooks/use-toast"
import { useStoredFile } from "@/hooks/useStoredFile"
import { cn } from "@/lib/utils"

interface BlockProps {
  block: Block
  onClone: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, newProps: Partial<Block>) => void
  onUpdateElements: (elements: Element[]) => void;
  generateId: () => string
  isAuthenticated: boolean;
}

export default function BlockComponent({ 
  block, onClone, onDelete, onUpdate, onUpdateElements,
  generateId, isAuthenticated
}: BlockProps) {
  const { id, elements, minHeight = 400, width = 100, opacity = 1, bgImage = null, bgVideo = null, bgColor = null, marginTop = 16, marginBottom = 16 } = block
  const themeContext = useContext(ThemeContext)
  const [isResizing, setIsResizing] = useState(false)
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null)
  const [clipboard, setClipboard] = useState<Element | null>(null)
  
  const containerRef = useRef<HTMLDivElement>(null)
  const isMobile = useIsMobile()
  const { toast } = useToast()

  if (!themeContext) {
    throw new Error("ThemeContext not found")
  }

  const { theme } = themeContext
  const canEdit = isAuthenticated && !isMobile

  const displayBgImage = useStoredFile(bgImage);
  const displayBgVideo = useStoredFile(bgVideo);

  const addElement = (type: ElementType) => {
    const newElement: Element = { 
      id: generateId(), 
      type,
      position: { x: 10, y: 10 },
      size: { width: 30, height: type === 'text' ? 15 : 25 },
      zIndex: elements.length,
    }
    if (type === 'text') {
      newElement.content = 'New text element'
      newElement.style = { textAlign: 'left', fontWeight: 'normal', fontStyle: 'normal' }
    }
    if (type === 'grid') {
      newElement.size = { width: 80, height: 30 };
    }
    if (type === 'square' || type === 'circle') {
      newElement.lockAspectRatio = true;
      newElement.size = { width: 20, height: 20 };
      newElement.style = {
        strokeColor: '#000000',
        strokeWidth: 2,
        fillColor: 'transparent'
      }
    }
    if (type === 'line' || type === 'arrow') {
        newElement.size = { width: 20, height: 20 };
        newElement.style = {
            strokeColor: '#000000',
            strokeWidth: 2
        }
    }
    onUpdateElements([...elements, newElement])
  }

  const updateElement = (elementId: string, newProps: Partial<Element>) => {
    onUpdateElements(
        elements.map((el) => {
            if (el.id === elementId) {
                const newStyle = { ...(el.style || {}), ...(newProps.style || {}) };
                return { ...el, ...newProps, style: newStyle };
            }
            return el;
        })
    );
  };

  const deleteElement = (elementId: string) => {
    onUpdateElements(elements.filter((el) => el.id !== elementId))
  }
  
  const copyElement = (elementToCopy: Element) => {
    setClipboard(elementToCopy);
    toast({ title: "Element Copied" });
  };

  const pasteElement = () => {
    if (!clipboard) return;
    
    const newElement: Element = {
      ...clipboard,
      id: generateId(),
      position: {
        x: clipboard.position.x + 2,
        y: clipboard.position.y + 2,
      },
      zIndex: elements.length + 1,
    };
    onUpdateElements([...elements, newElement]);
    toast({ title: "Element Pasted" });
  };
  
  const handleElementOrderChange = (elementId: string, direction: 'front' | 'back') => {
    let newElements = [...elements];
    const zIndexes = newElements.map(el => el.zIndex || 0);
    const targetElement = newElements.find(el => el.id === elementId);

    if (!targetElement) return;

    if (direction === 'front') {
      const maxZ = zIndexes.length > 0 ? Math.max(...zIndexes) : 0;
      targetElement.zIndex = maxZ + 1;
    } else { // 'back'
      const minZ = zIndexes.length > 0 ? Math.min(...zIndexes) : 0;
      targetElement.zIndex = minZ - 1;
    }
    onUpdateElements(newElements);
  };
  
  const handleElementSelect = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSelectedElementId(id);
  };

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    if (!canEdit) return;
    e.preventDefault()
    setIsResizing(true)
  }

  const handleResizeMouseMove = useCallback((e: MouseEvent) => {
    if (isResizing) {
      const newHeight = minHeight + e.movementY
      onUpdate(id, { minHeight: Math.max(200, newHeight) })
    }
  }, [isResizing, id, minHeight, onUpdate])

  const handleResizeMouseUp = useCallback(() => {
    setIsResizing(false)
  }, [])

  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleResizeMouseMove)
      document.addEventListener('mouseup', handleResizeMouseUp)
    } else {
      document.removeEventListener('mousemove', handleResizeMouseMove)
      document.removeEventListener('mouseup', handleResizeMouseUp)
    }
    return () => {
      document.removeEventListener('mousemove', handleResizeMouseMove)
      document.removeEventListener('mouseup', handleResizeMouseUp)
    }
  }, [isResizing, handleResizeMouseMove, handleResizeMouseUp])

  const handleBgImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        onUpdate(id, { bgImage: e.target?.result as string, bgVideo: null, bgColor: null });
      }
      reader.readAsDataURL(file);
    }
  }
  
  const removeBgImage = () => {
    onUpdate(id, { bgImage: null });
  }

  const handleBgVideoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
       const reader = new FileReader();
      reader.onload = (e) => {
        onUpdate(id, { bgVideo: e.target?.result as string, bgImage: null, bgColor: null });
      }
      reader.readAsDataURL(file);
    }
  }

  const removeBgVideo = () => {
    onUpdate(id, { bgVideo: null });
  }

  const renderElement = (element: Element) => {
    return (
      <DraggableElement 
        key={element.id} 
        element={element} 
        onUpdate={updateElement} 
        onDelete={deleteElement}
        onOrderChange={handleElementOrderChange}
        onCopy={() => copyElement(element)}
        containerRef={containerRef}
        isAuthenticated={isAuthenticated}
        isSelected={selectedElementId === element.id}
        onSelect={handleElementSelect}
      >
        {element.type === 'text' && <TextElement element={element} onUpdate={updateElement} canEdit={canEdit} />}
        {element.type === 'image' && <ImageElement element={element} onUpdate={updateElement} canEdit={canEdit} />}
        {element.type === 'video' && <VideoElement element={element} onUpdate={updateElement} canEdit={canEdit} />}
        {element.type === 'grid' && <GridElement element={element} onUpdate={updateElement} canEdit={canEdit} />}
        {(element.type === 'line' || element.type === 'arrow' || element.type === 'square' || element.type === 'circle') && <ShapeElement element={element} onUpdate={updateElement} canEdit={canEdit} />}
      </DraggableElement>
    )
  }

  const blockClasses = canEdit ? "group/block" : "";

  const hasPageSkin = !!(theme.pageSkin || theme.pageVideoSkin);
  const hasBlockBgMedia = !!(displayBgImage || displayBgVideo);
  const blockEffectiveBgColor = bgColor || theme.blockBg || (hasPageSkin ? 'transparent' : 'hsl(var(--card))');

  return (
    <div 
      className={`relative border-y overflow-hidden ${blockClasses}`}
      style={{ 
        backgroundColor: 'transparent',
        marginTop: `${marginTop}px`,
        marginBottom: `${marginBottom}px`
      }}
      onClick={() => setSelectedElementId(null)}
    >
      {!hasBlockBgMedia && blockEffectiveBgColor !== 'transparent' && (
        <div 
          className="absolute inset-0 z-0" 
          style={{ 
            backgroundColor: blockEffectiveBgColor, 
            opacity: opacity 
          }} 
        />
      )}
      {displayBgImage && (
        <div className="absolute inset-0 z-0 bg-cover bg-center" style={{ backgroundImage: `url(${displayBgImage})`, opacity: opacity }} />
      )}
      {displayBgVideo && (
        <video
          key={displayBgVideo}
          autoPlay
          loop
          muted
          playsInline
          src={displayBgVideo}
          className="absolute inset-0 z-0 w-full h-full object-cover"
          style={{ opacity: opacity }}
        />
      )}

      {canEdit && (
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover/block:opacity-100 transition-opacity z-40">
           <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Plus />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <DropdownMenuLabel>Add Element</DropdownMenuLabel>
              <DropdownMenuItem onSelect={pasteElement} disabled={!clipboard}>
                <ClipboardPaste className="mr-2 h-4 w-4" />
                <span>Paste Element</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
               <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                      <Paintbrush className="mr-2 h-4 w-4" />
                      <span>Shapes</span>
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                      <DropdownMenuSubContent>
                          <DropdownMenuItem onSelect={() => addElement('line')}>
                              <Minus className="mr-2 h-4 w-4" />
                              <span>Line</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => addElement('arrow')}>
                              <MoveRight className="mr-2 h-4 w-4" />
                              <span>Arrow</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => addElement('square')}>
                              <Square className="mr-2 h-4 w-4" />
                              <span>Square</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => addElement('circle')}>
                              <Circle className="mr-2 h-4 w-4" />
                              <span>Circle</span>
                          </DropdownMenuItem>
                      </DropdownMenuSubContent>
                  </DropdownMenuPortal>
              </DropdownMenuSub>
              <DropdownMenuItem onSelect={() => addElement('text')}>
                <Type className="mr-2 h-4 w-4" />
                <span>Text</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => addElement('image')}>
                <ImageIcon className="mr-2 h-4 w-4" />
                <span>Image</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => addElement('video')}>
                <Video className="mr-2 h-4 w-4" />
                <span>Video</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => addElement('grid')}>
                <LayoutGrid className="mr-2 h-4 w-4" />
                <span>Columns</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Settings2 className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium leading-none">Block Settings</h4>
                  <p className="text-sm text-muted-foreground">Customize this block's appearance.</p>
                </div>
                <div className="grid gap-4">
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label>Margin Top</Label>
                    <Slider defaultValue={[marginTop]} min={0} max={200} step={1} onValueChange={(v) => onUpdate(id, { marginTop: v[0] })} />
                    <span className="text-sm text-muted-foreground text-center">{marginTop}px</span>
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label>Margin Bottom</Label>
                    <Slider defaultValue={[marginBottom]} min={0} max={200} step={1} onValueChange={(v) => onUpdate(id, { marginBottom: v[0] })} />
                    <span className="text-sm text-muted-foreground text-center">{marginBottom}px</span>
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label>Content Width</Label>
                    <Slider defaultValue={[width]} min={50} max={100} step={1} onValueChange={(v) => onUpdate(id, { width: v[0] })} />
                    <span className="text-sm text-muted-foreground text-center">{width}%</span>
                  </div>
                   <div className="grid grid-cols-1 items-center gap-2">
                    <Label>Background Color</Label>
                    <Input
                        type="color"
                        value={bgColor || '#ffffff'}
                        onChange={(e) => onUpdate(id, { bgColor: e.target.value, bgImage: null, bgVideo: null })}
                        className="h-9 p-1 bg-card"
                    />
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label>Background Opacity</Label>
                    <Slider defaultValue={[opacity]} min={0} max={1} step={0.05} onValueChange={(v) => onUpdate(id, { opacity: v[0] })} />
                    <span className="text-sm text-muted-foreground text-center">{Math.round(opacity * 100)}%</span>
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label>Background Image</Label>
                    <Input type="file" accept="image/*" className="h-9" onChange={handleBgImageUpload} />
                    {bgImage && <Button variant="outline" size="sm" onClick={removeBgImage}>Remove Image</Button>}
                  </div>
                   <div className="grid grid-cols-1 items-center gap-2">
                    <Label>Background Video</Label>
                    <Input type="file" accept="video/*" className="h-9" onChange={handleBgVideoUpload} />
                    {bgVideo && <Button variant="outline" size="sm" onClick={removeBgVideo}>Remove Video</Button>}
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
          <Button variant="ghost" size="icon" onClick={() => onClone(id)} className="h-8 w-8">
            <Copy className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onDelete(id)} className="h-8 w-8 text-destructive hover:text-destructive">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )}

      <div 
        className={cn("relative z-10 mx-auto", width < 100 && "px-4 sm:px-6 lg:px-8")}
        style={{ maxWidth: `${width}%` }}
      >
        <div
          ref={containerRef}
          className="relative w-full"
          style={{ minHeight: isMobile ? 'auto' : `${minHeight}px` }}
        >
          {elements.length > 0 ? (
            elements.map((element) => renderElement(element))
          ) : (
            canEdit && (
              <div className="w-full h-full flex items-center justify-center min-h-[20rem] border-2 border-dashed rounded-lg bg-muted/50 pointer-events-none">
                <p className="text-muted-foreground">Use the '+' button above to add an element</p>
              </div>
            )
          )}
        </div>
      </div>

      {canEdit && (
        <div 
          onMouseDown={handleResizeMouseDown}
          className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-24 h-5 flex items-center justify-center bg-card border rounded-full cursor-ns-resize z-30 opacity-0 group-hover/block:opacity-100 transition-opacity"
          title="Drag to resize block"
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </div>
      )}
    </div>
  )
}
