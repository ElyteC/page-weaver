"use client"
import type { Element } from '@/lib/types';
import React, { useState, useRef, useEffect, useCallback } from 'react';

interface DraggableElementProps {
  element: Element;
  onUpdate: (id: string, newProps: Partial<Element>) => void;
  containerRef: React.RefObject<HTMLDivElement>;
  children: React.ReactNode;
}

export const DraggableElement: React.FC<DraggableElementProps> = ({ element, onUpdate, containerRef, children }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isActive, setIsActive] = useState(false);
  
  const elementRef = useRef<HTMLDivElement>(null);
  const startPos = useRef({ x: 0, y: 0, mouseX: 0, mouseY: 0, width: 0, height: 0 });

  const startInteraction = useCallback((e: React.MouseEvent<HTMLDivElement>, type: 'drag' | 'resize') => {
    // Only trigger for left-clicks
    if (e.button !== 0) return;
    
    e.preventDefault();
    e.stopPropagation();

    if (type === 'drag') setIsDragging(true);
    if (type === 'resize') setIsResizing(true);
    setIsActive(true);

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
  }, [containerRef]);

  const handleDragMouseDown = (e: React.MouseEvent<HTMLDivElement>) => startInteraction(e, 'drag');
  const handleResizeMouseDown = (e: React.MouseEvent<HTMLDivElement>) => startInteraction(e, 'resize');

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging && !isResizing) return;
    if (!containerRef.current) return;

    e.preventDefault();
    e.stopPropagation();

    const dx = e.clientX - startPos.current.mouseX;
    const dy = e.clientY - startPos.current.mouseY;
    const containerRect = containerRef.current.getBoundingClientRect();

    if (isResizing) {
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
    } else if (isDragging) {
      const newX = startPos.current.x + dx;
      const newY = startPos.current.y + dy;
      
      const newXPercent = (newX / containerRect.width) * 100;
      const newYPercent = (newY / containerRect.height) * 100;

      const clampedX = Math.max(0, Math.min(newXPercent, 100 - element.size.width));
      const clampedY = Math.max(0, Math.min(newYPercent, 100 - element.size.height));
      
      onUpdate(element.id, { position: { x: clampedX, y: clampedY } });
    }
  }, [isDragging, isResizing, onUpdate, element.id, element.size, element.position, containerRef]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizing(false);
    setIsActive(false);
  }, []);

  useEffect(() => {
    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, handleMouseMove, handleMouseUp]);

  return (
    <div
      ref={elementRef}
      className="group/element absolute"
      style={{
        left: `${element.position.x}%`,
        top: `${element.position.y}%`,
        width: `${element.size.width}%`,
        height: `${element.size.height}%`,
        zIndex: isActive ? 1000 : 10,
      }}
    >
      <div 
        className="absolute inset-0 cursor-grab"
        onMouseDown={handleDragMouseDown}
      />
      
      <div className="w-full h-full relative p-1">
        <div className="w-full h-full relative border border-transparent group-hover/element:border-primary group-hover/element:border-dashed">
          {children}
        </div>
      </div>

      <div
        data-resize-handle="true"
        className="absolute -right-1 -bottom-1 w-4 h-4 rounded-full bg-primary border-2 border-card cursor-nwse-resize opacity-0 group-hover/element:opacity-100 transition-opacity"
        style={{ zIndex: 20 }}
        onMouseDown={handleResizeMouseDown}
        title="Resize element"
      />
    </div>
  );
};
