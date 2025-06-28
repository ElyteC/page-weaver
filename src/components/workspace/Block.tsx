"use client"

import { useContext } from "react"
import type { Block, Element, ElementType } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Copy, Trash2 } from "lucide-react"
import { ContextMenu } from "@/components/ui/ContextMenu"

import { TextElement } from "../elements/TextElement"
import { ImageElement } from "../elements/ImageElement"
import { VideoElement } from "../elements/VideoElement"
import { GridElement } from "../elements/GridElement"
import { ThemeContext } from "@/context/ThemeContext"

interface BlockProps {
  block: Block
  onClone: (id: string) => void
  onDelete: (id: string) => void
  onUpdateElements: (id: string, elements: Element[]) => void
  generateId: () => string
}

export default function BlockComponent({ block, onClone, onDelete, onUpdateElements, generateId }: BlockProps) {
  const { id, elements } = block
  const themeContext = useContext(ThemeContext)
  
  if (!themeContext) {
    throw new Error("ThemeContext not found")
  }

  const { theme } = themeContext

  const addElement = (type: ElementType) => {
    const newElement: Element = { id: generateId(), type }
    if (type === 'text') {
      newElement.content = 'New text element'
      newElement.style = { textAlign: 'left', fontWeight: 'normal', fontStyle: 'normal' }
    }
    onUpdateElements(id, [...elements, newElement])
  }

  const updateElement = (elementId: string, newProps: Partial<Element>) => {
    onUpdateElements(
      id,
      elements.map((el) => (el.id === elementId ? { ...el, ...newProps } : el))
    )
  }

  const deleteElement = (elementId: string) => {
    onUpdateElements(id, elements.filter((el) => el.id !== elementId))
  }

  const renderElement = (element: Element) => {
    switch (element.type) {
      case 'text':
        return <TextElement key={element.id} element={element} onUpdate={updateElement} onDelete={deleteElement} />
      case 'image':
        return <ImageElement key={element.id} element={element} onUpdate={updateElement} onDelete={deleteElement} />
      case 'video':
        return <VideoElement key={element.id} element={element} onUpdate={updateElement} onDelete={deleteElement} />
      case 'grid':
        return <GridElement key={element.id} element={element} onUpdate={updateElement} onDelete={deleteElement} />
      default:
        return null
    }
  }

  return (
    <div 
      className="relative group/block bg-card p-4 md:p-8 my-8 border rounded-lg shadow-sm transition-shadow hover:shadow-md"
      style={{ backgroundColor: theme.blockBg || undefined }}
    >
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover/block:opacity-100 transition-opacity z-20">
        <Button variant="ghost" size="icon" onClick={() => onClone(id)} className="h-8 w-8">
          <Copy className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => onDelete(id)} className="h-8 w-8 text-destructive hover:text-destructive">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      
      <ContextMenu onSelect={addElement}>
        <div className="w-full min-h-[20rem] space-y-4">
          {elements.length > 0 ? (
            elements.map(renderElement)
          ) : (
            <div className="w-full h-full flex items-center justify-center min-h-[20rem] border-2 border-dashed rounded-lg bg-muted/50">
              <p className="text-muted-foreground">Right-click to add an element</p>
            </div>
          )}
        </div>
      </ContextMenu>
    </div>
  )
}
