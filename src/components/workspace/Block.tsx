"use client"

import { useContext, useState, useCallback, useEffect } from "react"
import { DragDropContext, Droppable, Draggable, type DropResult } from "react-beautiful-dnd"
import type { Block, Element, ElementType } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Copy, Trash2, GripVertical } from "lucide-react"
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
  onUpdate: (id: string, newProps: Partial<Block>) => void
  onUpdateElements: (id: string, elements: Element[]) => void
  generateId: () => string
}

export default function BlockComponent({ block, onClone, onDelete, onUpdate, onUpdateElements, generateId }: BlockProps) {
  const { id, elements, minHeight = 400 } = block
  const themeContext = useContext(ThemeContext)
  const [isResizing, setIsResizing] = useState(false)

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
    if (type === 'image' || type === 'video') {
      newElement.width = 100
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

  const onDragEnd = (result: DropResult) => {
    const { source, destination } = result
    if (!destination) return
    const items = Array.from(elements)
    const [reorderedItem] = items.splice(source.index, 1)
    items.splice(destination.index, 0, reorderedItem)
    onUpdateElements(id, items)
  }

  const handleResizeMouseDown = (e: React.MouseEvent) => {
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
      className="relative group/block bg-card my-4 border-y"
      style={{ backgroundColor: theme.blockBg || undefined }}
    >
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover/block:opacity-100 transition-opacity z-40">
        <Button variant="ghost" size="icon" onClick={() => onClone(id)} className="h-8 w-8">
          <Copy className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => onDelete(id)} className="h-8 w-8 text-destructive hover:text-destructive">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <div 
        className="mx-auto px-4 md:px-8" 
        style={{ maxWidth: `${theme.pageWidth}%` }}
      >
        <ContextMenu onSelect={addElement}>
          <div>
            <DragDropContext onDragEnd={onDragEnd}>
              <Droppable droppableId={id}>
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="w-full space-y-4 py-8"
                    style={{ minHeight: `${minHeight}px` }}
                  >
                    {elements.length > 0 ? (
                      elements.map((element, index) => (
                        <Draggable key={element.id} draggableId={element.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`transition-shadow ${snapshot.isDragging ? 'shadow-2xl' : ''}`}
                              style={provided.draggableProps.style}
                            >
                              {renderElement(element)}
                            </div>
                          )}
                        </Draggable>
                      ))
                    ) : (
                      <div className="w-full h-full flex items-center justify-center min-h-[20rem] border-2 border-dashed rounded-lg bg-muted/50">
                        <p className="text-muted-foreground">Right-click to add an element</p>
                      </div>
                    )}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </div>
        </ContextMenu>
      </div>

      <div 
        onMouseDown={handleResizeMouseDown}
        className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-24 h-5 flex items-center justify-center bg-card border rounded-full cursor-ns-resize z-30 opacity-0 group-hover/block:opacity-100 transition-opacity"
        title="Drag to resize block"
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>
    </div>
  )
}
