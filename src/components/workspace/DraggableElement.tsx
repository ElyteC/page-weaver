"use client"

import type { Element } from '@/lib/types';
import { cn } from '@/lib/utils';
import React, { useState, useRef, useEffect, useCallback } from 'react';

interface DraggableElementProps {
  element: Element;
  onUpdate: (id: string, newProps: Partial<Element>) => void;
  containerRef: React.RefObject<HTMLDivElement>;
  children: React.ReactNode;
}

export const DraggableElement: React.FC<DraggableElementProps> = ({ element, onUpdate, containerRef, children }) => {
  const [isInteracting, setIsInteracting] = useState(false);
  const interactionType = useRef<'drag' | 'resize' | null>(null);
  
  const elementRef = useRef<HTMLDivElement>(null);
  const startPos = useRef({ x: 0, y: 0, mouseX: 0, mouseY: 0, width: 0, height: 0 });

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only handle left clicks
    if (e.button !== 0) return;

    const target = e.target as HTMLElement;
    const isResizeHandle = target.dataset.resizeHandle === 'true';

    // Layering logic: if the user clicks on an interactive part of the element's content,
    // we do nothing and let that element handle the event.
    // We only initiate a drag/resize if the click is on a non-interactive area or a specific handle.
    const isInteractiveChild = !!target.closest(
      'button, a, input, textarea, .placeholder-clickable, select, .rdp, .rc-slider-handle'
    );
    
    // The popover content should also be considered interactive
    const isPopoverContent = !!target.closest('[data-radix-popover-content-wrapper]');

    if (isInteractiveChild && !isResizeHandle) {
      if (isPopoverContent) e.stopPropagation(); // Stop popover from closing, but don't drag
      return; // Let the event pass through to the interactive child
    }
    
    e.preventDefault();
    e.stopPropagation();

    interactionType.current = isResizeHandle ? 'resize' : 'drag';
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

  const onMouseMove = useCallback((e: MouseEvent) => {
    if (!isInteracting || !interactionType.current) return;
    if (!containerRef.current) return;
    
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
          width: Math.min(100 - (element.position.x), newWidthPercent),
          height: Math.min(100 - (element.position.y), newHeightPercent),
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

  return (
    <div
      ref={elementRef}
      onMouseDown={onMouseDown}
      className="group/element absolute cursor-move"
      style={{
        left: `${element.position.x}%`,
        top: `${element.position.y}%`,
        width: `${element.size.width}%`,
        height: `${element.size.height}%`,
        zIndex: isInteracting ? 1000 : 'auto',
      }}
    >
      <div className={cn(
        "w-full h-full relative border border-transparent",
        "group-hover/element:border-primary group-hover/element:border-dashed"
      )}>
        <div className="w-full h-full [&_button]:cursor-pointer [&_textarea]:cursor-text [&_input]:cursor-text [&_a]:cursor-pointer [&_select]:cursor-pointer">
          {children}
        </div>
      </div>

      <div
        data-resize-handle="true"
        className="absolute -right-1 -bottom-1 w-4 h-4 rounded-full bg-primary border-2 border-card cursor-nwse-resize opacity-0 group-hover/element:opacity-100 transition-opacity"
        style={{ zIndex: 1001 }}
        title="Resize element"
      />
    </div>
  );
};
