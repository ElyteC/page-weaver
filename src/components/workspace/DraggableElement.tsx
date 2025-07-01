"use client"

import type { Element } from '@/lib/types';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '../ui/button';
import { Trash2, Move, Copy, ArrowUpToLine, ArrowDownToLine, Link as LinkIcon, Scissors, CopyPlus } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { useToast } from '@/hooks/use-toast';

interface DraggableElementProps {
  element: Element;
  onUpdate: (id: string, newProps: Partial<Element>) => void;
  onDelete: (id: string) => void;
  onClone: (element: Element) => void;
  onOrderChange: (id: string, direction: 'front' | 'back') => void;
  onCopy: (element: Element) => void;
  onCut: (element: Element) => void;
  containerRef: React.RefObject<HTMLDivElement>;
  children: React.ReactNode;
  isAuthenticated: boolean;
}

export const DraggableElement: React.FC<DraggableElementProps> = ({ 
  element, onUpdate, onDelete, onClone, onOrderChange, onCopy, onCut, 
  containerRef, children, isAuthenticated 
}) => {
  const [isInteracting, setIsInteracting] = useState(false);
  const [contextMenuOpen, setContextMenuOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState(element.link || '');
  const { toast } = useToast();

  const isMobile = useIsMobile();
  const canEdit = isAuthenticated && !isMobile;
  
  const interactionPropsRef = useRef({ onUpdate, element, containerRef, canEdit });
  useEffect(() => {
    interactionPropsRef.current = { onUpdate, element, containerRef, canEdit };
  });

  const stateRef = useRef({
    type: null as 'drag' | 'resize' | null,
    startX: 0,
    startY: 0,
    startWidth: 0,
    startHeight: 0,
    elementX: 0,
    elementY: 0,
  });

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const { onUpdate, element, containerRef } = interactionPropsRef.current;
    if (!stateRef.current.type || !containerRef.current) return;
    
    e.preventDefault();
    e.stopPropagation();

    const dx = e.clientX - stateRef.current.startX;
    const dy = e.clientY - stateRef.current.startY;
    const containerRect = containerRef.current.getBoundingClientRect();

    if (containerRect.width === 0 || containerRect.height === 0) return;

    if (stateRef.current.type === 'resize') {
      const newWidthPx = Math.max(50, stateRef.current.startWidth + dx);
      const newHeightPx = Math.max(50, stateRef.current.startHeight + dy);
      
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
    } else if (stateRef.current.type === 'drag') {
      const newXpx = stateRef.current.elementX + dx;
      const newYpx = stateRef.current.elementY + dy;
      
      const newXPercent = (newXpx / containerRect.width) * 100;
      const newYPercent = (newYpx / containerRect.height) * 100;

      const clampedX = Math.max(0, Math.min(newXPercent, 100 - element.size.width));
      const clampedY = Math.max(0, Math.min(newYPercent, 100 - element.size.height));
      
      onUpdate(element.id, { position: { x: clampedX, y: clampedY } });
    }
  }, []);
  
  const handleMouseUp = useCallback(() => {
    setIsInteracting(false);
    stateRef.current.type = null;
    document.body.style.cursor = 'default';
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  }, [handleMouseMove]);

  const handleInteractionStart = useCallback((e: React.MouseEvent, type: 'drag' | 'resize') => {
    if (!interactionPropsRef.current.canEdit || e.button !== 0) return;
    
    const { containerRef } = interactionPropsRef.current;
    if (!containerRef.current) return;
    
    e.preventDefault();
    e.stopPropagation();

    const elementNode = (e.currentTarget as HTMLElement).closest('.draggable-element-wrapper') as HTMLDivElement;
    if (!elementNode) return;

    const rect = elementNode.getBoundingClientRect();
    const containerRect = containerRef.current.getBoundingClientRect();

    stateRef.current = {
        type: type,
        startX: e.clientX,
        startY: e.clientY,
        startWidth: rect.width,
        startHeight: rect.height,
        elementX: rect.left - containerRect.left,
        elementY: rect.top - containerRect.top,
    };
    
    setIsInteracting(true);
    document.body.style.cursor = type === 'drag' ? 'move' : 'se-resize';
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [handleMouseMove, handleMouseUp]);
  
  const handleContextMenu = (e: React.MouseEvent) => {
    if (!canEdit) return;
    e.preventDefault();
    e.stopPropagation();
    setContextMenuOpen(true);
  };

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
    <DropdownMenu open={contextMenuOpen} onOpenChange={setContextMenuOpen}>
        <div
          className={cn(
            "p-1 draggable-element-wrapper",
            wrapperClass,
            isMobile ? 'relative w-full h-auto !mb-4' : 'absolute'
          )}
          style={isMobile ? {
            zIndex: element.zIndex
          } : {
            left: `${element.position.x}%`,
            top: `${element.position.y}%`,
            width: `${element.size.width}%`,
            height: `${element.size.height}%`,
            zIndex: isInteracting ? 1001 : element.zIndex,
          }}
          onClick={(e) => e.stopPropagation()}
          onContextMenu={handleContextMenu}
        >
          <div className={cn(
            "w-full h-full relative border border-transparent",
            canEdit && "transition-colors group-hover/element:border-primary group-hover/element:border-dashed"
          )}>
            {canEdit && (
              <>
                <div 
                  className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[calc(100%+4px)] flex items-center bg-card border rounded-lg p-0.5 shadow-sm opacity-0 group-hover/element:opacity-100 transition-opacity"
                  style={{ zIndex: 1002 }}
                  onMouseDown={(e) => e.stopPropagation()}
                >
                    <div 
                      className="p-1.5 cursor-move"
                      onMouseDown={(e) => handleInteractionStart(e, 'drag')}
                      title="Move element"
                    >
                      <Move className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7"
                      onMouseDown={(e) => {
                          e.stopPropagation();
                          onClone(element);
                      }}
                      title="Duplicate element"
                    >
                      <CopyPlus className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7"
                      onMouseDown={(e) => { e.stopPropagation(); onCut(element); }}
                      title="Cut"
                    >
                      <Scissors className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7"
                      onMouseDown={(e) => { e.stopPropagation(); onCopy(element); }}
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
                        onMouseDown={(e) => {
                            e.stopPropagation();
                            onDelete(element.id);
                        }}
                        title="Delete element"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
                
                <div
                  onMouseDown={(e) => handleInteractionStart(e, 'resize')}
                  className="absolute -right-1 -bottom-1 w-3 h-3 bg-primary border-2 border-card cursor-se-resize opacity-0 group-hover/element:opacity-100 transition-opacity rounded-full"
                  style={{ zIndex: 1002 }}
                  title="Resize element"
                />
              </>
            )}
            
            <div className="w-full h-full">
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
                    e.preventDefault(); // Prevent link navigation in edit mode
                  }
                  e.stopPropagation();
                }}
              />
            )}
          </div>
        </div>
      <DropdownMenuContent onContextMenu={(e) => e.stopPropagation()} className="w-56">
        <DropdownMenuItem onSelect={() => onOrderChange(element.id, 'front')}>
          <ArrowUpToLine className="mr-2 h-4 w-4" />
          <span>Bring to Front</span>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onOrderChange(element.id, 'back')}>
          <ArrowDownToLine className="mr-2 h-4 w-4" />
          <span>Send to Back</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
