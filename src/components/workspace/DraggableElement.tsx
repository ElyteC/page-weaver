
"use client"

import type { Element, ElementViewSpecific } from '@/lib/types';
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Button } from '../ui/button';
import { Trash2, Copy, ArrowUpToLine, ArrowDownToLine, Link as LinkIcon, RotateCw } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useView } from '@/context/ViewContext';

interface DraggableElementProps {
  element: Element;
  onUpdate: (id: string, newProps: Partial<Element>) => void;
  onDelete: (id: string) => void;
  onOrderChange: (id: string, direction: 'front' | 'back') => void;
  onCopy: () => void;
  containerRef: React.RefObject<HTMLDivElement>;
  children: React.ReactNode;
  isAuthenticated: boolean;
  isSelected: boolean;
  isMultiSelected: boolean;
  onSelect: (e: React.MouseEvent, id: string) => void;
  onDragStart: () => void;
  onDrag: (dxPx: number, dyPx: number) => void;
  onDragEnd: () => void;
}

export const DraggableElement: React.FC<DraggableElementProps> = ({ 
  element, onUpdate, onDelete, onOrderChange, onCopy, 
  containerRef, children, isAuthenticated, isSelected, isMultiSelected, onSelect,
  onDragStart, onDrag, onDragEnd
}) => {
  const [isInteracting, setIsInteracting] = useState(false);
  const [linkUrl, setLinkUrl] = useState(element.link || '');
  const { viewMode } = useView();

  const canEdit = isAuthenticated;
  
  const interactionPropsRef = useRef({ onUpdate, element, containerRef, canEdit, onDragStart, onDrag, onDragEnd, viewMode });
  useEffect(() => {
    interactionPropsRef.current = { onUpdate, element, containerRef, canEdit, onDragStart, onDrag, onDragEnd, viewMode };
  });

  const stateRef = useRef({
    type: null as 'drag' | 'resize' | 'rotate' | null,
    startX: 0,
    startY: 0,
    startWidth: 0,
    startHeight: 0,
    center: null as { x: number, y: number } | null,
    startRad: 0,
    startRotation: 0,
  });

  const effectiveProps = useMemo(() => {
    const base = {
        position: element.position,
        size: element.size,
        rotation: element.rotation ?? 0,
    };
    if (viewMode === 'desktop') return base;
    const override = element.viewOverrides?.[viewMode];
    return {
        position: override?.position ?? base.position,
        size: override?.size ?? base.size,
        rotation: override?.rotation ?? base.rotation,
    };
  }, [element, viewMode]);


  const handleMouseMove = useCallback((e: MouseEvent) => {
    const { onUpdate, element, onDrag, viewMode } = interactionPropsRef.current;
    if (!stateRef.current.type || !containerRef.current) return;
    
    e.preventDefault();
    e.stopPropagation();

    if (stateRef.current.type === 'rotate' && stateRef.current.center) {
        const { center, startRad, startRotation } = stateRef.current;
        const currentRad = Math.atan2(e.clientY - center.y, e.clientX - center.x);
        const deltaRad = currentRad - startRad;
        const deltaDeg = deltaRad * (180 / Math.PI);
        let newRotation = startRotation + deltaDeg;

        if (e.shiftKey) {
            newRotation = Math.round(newRotation / 15) * 15;
        }

        onUpdate(element.id, { rotation: newRotation });
        return;
    }

    const dx = e.clientX - stateRef.current.startX;
    const dy = e.clientY - stateRef.current.startY;
    const containerRect = containerRef.current.getBoundingClientRect();

    if (containerRect.width === 0 || containerRect.height === 0) return;

    if (stateRef.current.type === 'resize') {
      const aspectRatio = stateRef.current.startWidth / stateRef.current.startHeight;
      
      let newWidthPx = Math.max(50, stateRef.current.startWidth + dx);
      let newHeightPx = Math.max(50, stateRef.current.startHeight + dy);

      if (element.lockAspectRatio) {
        if (Math.abs(dx) > Math.abs(dy)) {
          newHeightPx = newWidthPx / aspectRatio;
        } else {
          newWidthPx = newHeightPx * aspectRatio;
        }
      }
      
      const currentPos = element.viewOverrides?.[viewMode]?.position ?? element.position;
      let newWidthPercent = (newWidthPx / containerRect.width) * 100;
      let newHeightPercent = (newHeightPx / containerRect.height) * 100;

      newWidthPercent = Math.min(newWidthPercent, 100 - currentPos.x);
      newHeightPercent = Math.min(newHeightPercent, 100 - currentPos.y);

      onUpdate(element.id, {
        size: {
          width: newWidthPercent,
          height: newHeightPercent,
        }
      });
    } else if (stateRef.current.type === 'drag') {
        onDrag(dx, dy);
    }
  }, []);
  
  const handleMouseUp = useCallback(() => {
    if (stateRef.current.type === 'drag' || stateRef.current.type === 'rotate') {
        interactionPropsRef.current.onDragEnd();
    }
    setIsInteracting(false);
    stateRef.current.type = null;
    document.body.style.cursor = 'default';
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  }, [handleMouseMove]);

  const handleInteractionStart = useCallback((e: React.MouseEvent, type: 'drag' | 'resize' | 'rotate') => {
    if (!interactionPropsRef.current.canEdit || e.button !== 0) return;
    
    const { containerRef, onDragStart, element, viewMode } = interactionPropsRef.current;
    if (!containerRef.current) return;
    
    const target = e.target as HTMLElement;
    if (element.type === 'text' && type === 'drag' && target.hasAttribute('contenteditable')) {
        return;
    }

    e.preventDefault();
    e.stopPropagation();

    const elementNode = (e.currentTarget as HTMLElement).closest('.draggable-element-wrapper') as HTMLDivElement;
    if (!elementNode) return;

    if (type === 'rotate') {
        const rect = elementNode.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const startRad = Math.atan2(e.clientY - centerY, e.clientX - centerX);
        
        stateRef.current = {
            type: 'rotate',
            startX: e.clientX,
            startY: e.clientY,
            startWidth: 0,
            startHeight: 0,
            center: { x: centerX, y: centerY },
            startRad,
            startRotation: element.viewOverrides?.[viewMode]?.rotation ?? element.rotation ?? 0,
        };
        document.body.style.cursor = 'grabbing';
    } else {
        const rect = elementNode.getBoundingClientRect();
        stateRef.current = {
            type: type,
            startX: e.clientX,
            startY: e.clientY,
            startWidth: rect.width,
            startHeight: rect.height,
            center: null,
            startRad: 0,
            startRotation: 0,
        };
        document.body.style.cursor = type === 'drag' ? 'move' : 'se-resize';
    }
    
    if (type === 'drag' || type === 'rotate') {
        onDragStart();
    }
    
    setIsInteracting(true);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [handleMouseMove, handleMouseUp]);

  const handleSetLink = () => {
    onUpdate(element.id, { link: linkUrl });
  };
  
  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  const wrapperClass = canEdit ? "group/element" : "";
  const isHiddenInView = element.viewOverrides?.[viewMode]?.hidden === true;

  if (isHiddenInView && viewMode !== 'desktop') {
    // Optionally render a placeholder in edit mode for hidden elements
    return null;
  }
  
  return (
    <div
      className={cn(
        "draggable-element-wrapper",
        wrapperClass,
        'absolute'
      )}
      style={{
        left: `${effectiveProps.position.x}%`,
        top: `${effectiveProps.position.y}%`,
        width: `${effectiveProps.size.width}%`,
        height: `${effectiveProps.size.height}%`,
        zIndex: isInteracting ? 1001 : element.zIndex,
        transform: `rotate(${effectiveProps.rotation}deg)`,
      }}
      onClick={(e) => {
          if (canEdit) {
              onSelect(e, element.id);
          }
      }}
      onMouseDown={(e) => handleInteractionStart(e, 'drag')}
    >
      <div 
        className={cn(
          "w-full h-full relative border",
          isSelected ? 'border-primary' : 'border-transparent group-hover/element:border-primary group-hover/element:border-dashed',
          canEdit && "cursor-move"
        )}
      >
        {canEdit && !isMultiSelected && (
          <>
            <div 
              className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[calc(100%+4px)] flex items-center bg-card border rounded-lg p-0.5 shadow-sm opacity-0 group-hover/element:opacity-100 transition-opacity"
              style={{ zIndex: 1002, transform: `rotate(-${effectiveProps.rotation}deg)` }}
              onMouseDown={(e) => e.stopPropagation()}
            >
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-7 w-7"
                  onClick={onCopy}
                  title="Copy"
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  <Copy className="h-4 w-4 text-muted-foreground" />
                </Button>
                <Popover onOpenChange={(open) => { if (open) setLinkUrl(element.link || '')}}>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-7 w-7" title="Set Link" onMouseDown={(e) => e.stopPropagation()}>
                      <LinkIcon className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80" onMouseDown={(e) => e.stopPropagation()}>
                    <div className="grid gap-4">
                      <div className="space-y-2">
                        <h4 className="font-medium leading-none">Set Link</h4>
                        <p className="text-sm text-muted-foreground">
                          Enter a URL or an email address.
                        </p>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="element-link" className="sr-only">Link</Label>
                        <Input
                          id="element-link"
                          value={linkUrl}
                          onChange={(e) => setLinkUrl(e.target.value)}
                          placeholder="https://... or mailto:..."
                          className="h-8"
                        />
                        <Button onClick={handleSetLink} size="sm">Set Link</Button>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>

                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={() => onDelete(element.id)}
                    title="Delete element"
                    onMouseDown={(e) => e.stopPropagation()}
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>

            <div
              onMouseDown={(e) => handleInteractionStart(e, 'rotate')}
              className="absolute -top-7 left-1/2 -translate-x-1/2 p-1 bg-card border rounded-full shadow-sm opacity-0 group-hover/element:opacity-100 cursor-[grab] active:cursor-[grabbing]"
              style={{ zIndex: 1004, transform: `rotate(-${effectiveProps.rotation}deg)` }}
              title="Rotate element"
            >
                <RotateCw className="h-4 w-4 text-primary" />
            </div>

            <div 
              className="absolute top-1/2 -left-1 -translate-x-full -translate-y-1/2 flex flex-col items-center bg-card border rounded-lg p-0.5 shadow-sm opacity-0 group-hover/element:opacity-100 transition-opacity"
              style={{ zIndex: 1003, transform: `rotate(-${effectiveProps.rotation}deg)` }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onOrderChange(element.id, 'front')} title="Bring to Front" onMouseDown={(e) => e.stopPropagation()}>
                <ArrowUpToLine className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onOrderChange(element.id, 'back')} title="Send to Back" onMouseDown={(e) => e.stopPropagation()}>
                <ArrowDownToLine className="h-4 w-4" />
              </Button>
            </div>
            
            <div
              onMouseDown={(e) => handleInteractionStart(e, 'resize')}
              className="absolute -right-1 -bottom-1 w-3 h-3 bg-primary border-2 border-card cursor-se-resize opacity-0 group-hover/element:opacity-100 transition-opacity rounded-full"
              style={{ zIndex: 1002, transform: `rotate(-${effectiveProps.rotation}deg)` }}
              title="Resize element"
            />
          </>
        )}
        
        <div className="w-full h-full" onMouseDown={(e) => {
            if (element.type !== 'text') {
                e.stopPropagation()
            }
        }}>
            {children}
        </div>
        
        {element.link && (
          <Link
            href={element.link}
            target={element.link.startsWith('mailto:') ? '_self' : '_blank'}
            rel="noopener noreferrer"
            className="absolute inset-0 z-20 cursor-pointer"
            aria-label={`Link to ${element.link}`}
            onClick={(e) => {
              if (canEdit) {
                e.preventDefault();
              }
            }}
          />
        )}
      </div>
    </div>
  );
};
