"use client"

import type { Element } from '@/lib/types';
import { cn } from '@/lib/utils';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '../ui/button';
import { Trash2 } from 'lucide-react';

interface DraggableElementProps {
  element: Element;
  onUpdate: (id: string, newProps: Partial<Element>) => void;
  onDelete: (id: string) => void;
  containerRef: React.RefObject<HTMLDivElement>;
  children: React.ReactNode;
}

export const DraggableElement: React.FC<DraggableElementProps> = ({ element, onUpdate, onDelete, containerRef, children }) => {
  const [isInteracting, setIsInteracting] = useState(false);
  const interactionType = useRef<'drag' | 'resize' | null>(null);
  
  const elementRef = useRef<HTMLDivElement>(null);
  const startPos = useRef({ x: 0, y: 0, mouseX: 0, mouseY: 0, width: 0, height: 0 });

  const onMouseMove = useCallback((e: MouseEvent) => {
    if (!isInteracting || !interactionType.current || !containerRef.current) return;
    
    e.preventDefault();
    e.stopPropagation();

    const dx = e.clientX - startPos.current.mouseX;
    const dy = e.clientY - startPos.current.mouseY;
    const containerRect = containerRef.current.getBoundingClientRect();

    if (interactionType.current === 'resize') {
      const newWidth = Math.max(50, startPos.current.width + dx);
      const newHeight = Math.max(50, startPos.current.height + dy);
      
      const newWidthPercent = (newWidth / containerRect.width) * 100;
      const newHeightPercent = (newHeight / containerRect.height) * 100;

      onUpdate(element.id, {
        size: {
          width: Math.min(100 - element.position.x, newWidthPercent),
          height: Math.min(100, newHeightPercent),
        }
      });
    } else if (interactionType.current === 'drag') {
      const newX = startPos.current.x + dx;
      const newY = startPos.current.y + dy;
      
      const newXPercent = (newX / containerRect.width) * 100;
      const newYPercent = (newY / containerRect.height) * 100;

      const clampedX = Math.max(0, Math.min(newXPercent, 100 - element.size.width));
      const clampedY = Math.max(0, Math.min(newYPercent, 100 - element.size.height));
      
      onUpdate(element.id, { position: { x: clampedX, y: clampedY } });
    }
  }, [isInteracting, onUpdate, element.id, element.size, element.position, containerRef]);
  
  const onMouseUp = useCallback(() => {
    setIsInteracting(false);
    interactionType.current = null;
  }, []);

  useEffect(() => {
    if (isInteracting) {
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
  }, [isInteracting, onMouseMove, onMouseUp]);

  const handleInteractionStart = (e: React.MouseEvent<HTMLDivElement>, type: 'drag' | 'resize') => {
    if (e.button !== 0) return;
    
    if (type === 'drag') {
      const target = e.target as HTMLElement;
      const interactiveSelector = 'button, a, input, textarea, select, [role="button"], [data-radix-popover-trigger], .placeholder-clickable, .rc-slider-handle';
      if (target.closest(interactiveSelector) || target.dataset.resizeHandle) {
        return;
      }
    }
    
    e.preventDefault();
    e.stopPropagation();

    interactionType.current = type;
    setIsInteracting(true);

    if (elementRef.current && containerRef.current) {
      const rect = elementRef.current.getBoundingClientRect();
      const containerRect = containerRef.current.getBoundingClientRect();
      startPos.current = {
        x: rect.left - containerRect.left,
        y: rect.top - containerRect.top,
        width: rect.width,
        height: rect.height,
        mouseX: e.clientX,
        mouseY: e.clientY,
      };
    }
  };

  return (
    <div
      ref={elementRef}
      onMouseDown={(e) => handleInteractionStart(e, 'drag')}
      className="group/element absolute p-1"
      style={{
        left: `${element.position.x}%`,
        top: `${element.position.y}%`,
        width: `${element.size.width}%`,
        height: `${element.size.height}%`,
        zIndex: isInteracting ? 1000 : 'auto',
      }}
    >
      <div 
        className={cn(
          "w-full h-full relative cursor-move border border-transparent",
          "group-hover/element:border-primary group-hover/element:border-dashed"
        )}
      >
        <Button 
          variant="ghost" 
          size="icon" 
          className="absolute top-0 right-0 -mt-8 -mr-1 hidden group-hover/element:flex h-7 w-7 text-destructive hover:text-destructive bg-card border rounded-lg p-1 shadow-sm z-30"
          onClick={() => onDelete(element.id)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
        {children}
      </div>
      <div
        data-resize-handle="true"
        onMouseDown={(e) => handleInteractionStart(e, 'resize')}
        className="absolute -right-1 -bottom-1 w-4 h-4 rounded-full bg-primary border-2 border-card cursor-nwse-resize opacity-0 group-hover/element:opacity-100 transition-opacity"
        style={{ zIndex: 1001 }}
        title="Resize element"
      />
    </div>
  );
};
