
"use client"

import type { Element } from '@/lib/types';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '../ui/button';
import { Trash2, Copy, ArrowUpToLine, ArrowDownToLine, Link as LinkIcon, Move } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import Link from 'next/link';
import { cn } from '@/lib/utils';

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
  onSelect: (e: React.MouseEvent, id: string) => void;
}

export const DraggableElement: React.FC<DraggableElementProps> = ({ 
  element, onUpdate, onDelete, onOrderChange, onCopy, 
  containerRef, children, isAuthenticated, isSelected, onSelect 
}) => {
  const [isInteracting, setIsInteracting] = useState(false);
  const [linkUrl, setLinkUrl] = useState(element.link || '');
  
  const canEdit = isAuthenticated;
  
  const stateRef = useRef({
    isDragging: false,
    isResizing: false,
    startX: 0,
    startY: 0,
    startWidth: 0,
    startHeight: 0,
    startLeft: 0,
    startTop: 0,
  });

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!stateRef.current.isDragging && !stateRef.current.isResizing) return;
    if (!containerRef.current) return;
    
    e.preventDefault();
    e.stopPropagation();

    const dx = e.clientX - stateRef.current.startX;
    const dy = e.clientY - stateRef.current.startY;
    const containerRect = containerRef.current.getBoundingClientRect();

    if (containerRect.width === 0 || containerRect.height === 0) return;

    if (stateRef.current.isResizing) {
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
      
      let newWidthPercent = (newWidthPx / containerRect.width) * 100;
      let newHeightPercent = (newHeightPx / containerRect.height) * 100;

      newWidthPercent = Math.min(newWidthPercent, 100 - element.position.x);
      newHeightPercent = Math.min(newHeightPercent, 100 - element.position.y);
      
      onUpdate(element.id, {
        size: {
          width: newWidthPercent,
          height: newHeightPercent,
        }
      });
    } else if (stateRef.current.isDragging) {
      const newLeftPx = stateRef.current.startLeft + dx;
      const newTopPx = stateRef.current.startTop + dy;

      const newLeftPercent = (newLeftPx / containerRect.width) * 100;
      const newTopPercent = (newTopPx / containerRect.height) * 100;

      const newPosition = {
        x: Math.max(0, Math.min(newLeftPercent, 100 - element.size.width)),
        y: Math.max(0, Math.min(newTopPercent, 100 - element.size.height)),
      };
      
      onUpdate(element.id, { position: newPosition });
    }
  }, [element.id, element.position, element.size, element.lockAspectRatio, onUpdate, containerRef]);
  
  const handleMouseUp = useCallback(() => {
    setIsInteracting(false);
    stateRef.current.isDragging = false;
    stateRef.current.isResizing = false;
    document.body.style.cursor = 'default';
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  }, [handleMouseMove]);

  const handleInteractionStart = useCallback((e: React.MouseEvent, type: 'drag' | 'resize') => {
    if (!canEdit || e.button !== 0) return;
    
    // Prevent drag from starting when interacting with a child input/textarea/button
    const target = e.target as HTMLElement;
    if (target.closest('input, textarea, button, [contenteditable=true]')) {
      if (!target.closest('.drag-handle')) {
        return;
      }
    }
    
    e.preventDefault();
    e.stopPropagation();
    onSelect(e, element.id);
    
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    
    stateRef.current = {
        isDragging: type === 'drag',
        isResizing: type === 'resize',
        startX: e.clientX,
        startY: e.clientY,
        startWidth: (element.size.width / 100) * containerRect.width,
        startHeight: (element.size.height / 100) * containerRect.height,
        startLeft: (element.position.x / 100) * containerRect.width,
        startTop: (element.position.y / 100) * containerRect.height,
    };
    document.body.style.cursor = type === 'drag' ? 'move' : 'se-resize';
    setIsInteracting(true);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [canEdit, containerRef, element.id, onSelect, handleMouseMove, handleMouseUp, element.size, element.position]);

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

  return (
    <div
      className={cn(wrapperClass, 'absolute')}
      style={{
        left: `${element.position.x}%`,
        top: `${element.position.y}%`,
        width: `${element.size.width}%`,
        height: `${element.size.height}%`,
        zIndex: isInteracting ? 1001 : element.zIndex,
      }}
      onMouseDown={(e) => {
        const target = e.target as HTMLElement;
        if (target.closest('.drag-handle')) {
            handleInteractionStart(e, 'drag');
        } else if (!target.closest('input, textarea, button, [contenteditable=true], .resize-handle')) {
            handleInteractionStart(e, 'drag');
        }
      }}
    >
      <div 
        className={cn(
          "w-full h-full relative border",
          isSelected ? 'border-primary' : 'border-transparent group-hover/element:border-primary group-hover/element:border-dashed'
        )}
      >
        {canEdit && (
          <>
            <div
              onMouseDown={(e) => handleInteractionStart(e, 'drag')}
              className="drag-handle absolute -top-1 -left-1 w-5 h-5 flex items-center justify-center bg-card border cursor-move rounded-full shadow-sm opacity-0 group-hover/element:opacity-100 transition-opacity"
              style={{ zIndex: 1002 }}
              title="Move element"
            >
              <Move className="h-3 w-3 text-muted-foreground" />
            </div>

            <div 
              className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[calc(100%+4px)] flex items-center bg-card border rounded-lg p-0.5 shadow-sm opacity-0 group-hover/element:opacity-100 transition-opacity"
              style={{ zIndex: 1002 }}
              onMouseDown={(e) => e.stopPropagation()}
            >
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-7 w-7"
                  onClick={onCopy}
                  title="Copy"
                >
                  <Copy className="h-4 w-4 text-muted-foreground" />
                </Button>
                <Popover onOpenChange={(open) => { if (open) setLinkUrl(element.link || '')}}>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-7 w-7" title="Set Link">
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
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>

            <div 
              className="absolute top-1/2 -left-1 -translate-x-full -translate-y-1/2 flex flex-col items-center bg-card border rounded-lg p-0.5 shadow-sm opacity-0 group-hover/element:opacity-100 transition-opacity"
              style={{ zIndex: 1003 }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onOrderChange(element.id, 'front')} title="Bring to Front">
                <ArrowUpToLine className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onOrderChange(element.id, 'back')} title="Send to Back">
                <ArrowDownToLine className="h-4 w-4" />
              </Button>
            </div>
            
            <div
              onMouseDown={(e) => handleInteractionStart(e, 'resize')}
              className="resize-handle absolute -right-1 -bottom-1 w-3 h-3 bg-primary border-2 border-card cursor-se-resize opacity-0 group-hover/element:opacity-100 transition-opacity rounded-full"
              style={{ zIndex: 1002 }}
              title="Resize element"
            />
          </>
        )}
        
        <div className="w-full h-full" onClick={(e) => onSelect(e, element.id)}>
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
