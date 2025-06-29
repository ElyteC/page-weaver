"use client"

import type { Element } from '@/lib/types';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '../ui/button';
import { Trash2, Move } from 'lucide-react';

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
  
  const startState = useRef({ x: 0, y: 0, width: 0, height: 0, mouseX: 0, mouseY: 0 });

  const onMouseMove = useCallback((e: MouseEvent) => {
    if (!interactionType.current || !containerRef.current) return;
    
    e.preventDefault();
    e.stopPropagation();

    const dx = e.clientX - startState.current.mouseX;
    const dy = e.clientY - startState.current.mouseY;
    const containerRect = containerRef.current.getBoundingClientRect();

    if (interactionType.current === 'resize') {
      const newWidthPx = Math.max(50, startState.current.width + dx);
      const newHeightPx = Math.max(50, startState.current.height + dy);
      
      const newWidthPercent = (newWidthPx / containerRect.width) * 100;
      const newHeightPercent = (newHeightPx / containerRect.height) * 100;

      onUpdate(element.id, {
        size: {
          width: Math.min(100, newWidthPercent),
          height: Math.min(100, newHeightPercent),
        }
      });
    } else if (interactionType.current === 'drag') {
      const newXpx = startState.current.x + dx;
      const newYpx = startState.current.y + dy;
      
      const newXPercent = (newXpx / containerRect.width) * 100;
      const newYPercent = (newYpx / containerRect.height) * 100;

      const elementWidthPercent = (startState.current.width / containerRect.width) * 100;
      const elementHeightPercent = (startState.current.height / containerRect.height) * 100;

      const clampedX = Math.max(0, Math.min(newXPercent, 100 - elementWidthPercent));
      const clampedY = Math.max(0, Math.min(newYPercent, 100 - elementHeightPercent));
      
      onUpdate(element.id, { position: { x: clampedX, y: clampedY } });
    }
  }, [onUpdate, element.id, containerRef]);
  
  const onMouseUp = useCallback(() => {
    setIsInteracting(false);
    interactionType.current = null;
    document.body.style.cursor = 'default';
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
  }, [onMouseMove]);

  useEffect(() => {
    return () => {
      // Cleanup listener if component unmounts while interacting
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
  }, [onMouseMove, onMouseUp]);

  const handleInteractionStart = (e: React.MouseEvent<HTMLDivElement>, type: 'drag' | 'resize') => {
    if (e.button !== 0) return;
    
    e.preventDefault();
    e.stopPropagation();

    interactionType.current = type;
    setIsInteracting(true);
    
    const elementNode = (e.currentTarget as HTMLElement).closest('.group\\/element') as HTMLDivElement;
    if (elementNode && containerRef.current) {
        const rect = elementNode.getBoundingClientRect();
        const containerRect = containerRef.current.getBoundingClientRect();
        startState.current = {
            x: rect.left - containerRect.left,
            y: rect.top - containerRect.top,
            width: rect.width,
            height: rect.height,
            mouseX: e.clientX,
            mouseY: e.clientY,
        };
    }

    document.body.style.cursor = type === 'drag' ? 'move' : 'nwse-resize';
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  return (
    <div
      className="group/element absolute p-1"
      style={{
        left: `${element.position.x}%`,
        top: `${element.position.y}%`,
        width: `${element.size.width}%`,
        height: `${element.size.height}%`,
        zIndex: isInteracting ? 1000 : 'auto',
      }}
    >
        <div className="w-full h-full relative border border-transparent transition-colors group-hover/element:border-primary group-hover/element:border-dashed">
            <div 
            className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full opacity-0 group-hover/element:opacity-100 transition-opacity flex items-center gap-1 bg-card border rounded-lg p-1 shadow-sm z-30"
            onMouseDown={(e) => e.stopPropagation()}
            >
                <div
                    onMouseDown={(e) => handleInteractionStart(e, 'drag')}
                    className="cursor-move p-1"
                    title="Move element"
                >
                    <Move className="h-4 w-4 text-muted-foreground" />
                </div>
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(element.id);
                    }}
                    title="Delete element"
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>
            
            <div className="w-full h-full">
                {children}
            </div>
            
            <div
            onMouseDown={(e) => handleInteractionStart(e, 'resize')}
            className="absolute -right-1 -bottom-1 w-3 h-3 bg-primary border-2 border-card cursor-nwse-resize opacity-0 group-hover/element:opacity-100 transition-opacity rounded-full"
            style={{ zIndex: 1001 }}
            title="Resize element"
            />
        </div>
    </div>
  );
};
