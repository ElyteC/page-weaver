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

  const elementRef = useRef<HTMLDivElement>(null);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const elementStartPos = useRef({ x: 0, y: 0 });
  const elementStartSize = useRef({ width: 0, height: 0 });

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;

    if (target.classList.contains('resize-handle')) {
      e.preventDefault();
      e.stopPropagation();
      setIsResizing(true);
      dragStartPos.current = { x: e.clientX, y: e.clientY };
      if (elementRef.current) {
        const { width, height } = elementRef.current.getBoundingClientRect();
        elementStartSize.current = { width, height };
      }
      return;
    }

    if (target.closest('button, input, textarea, a')) {
      return;
    }
    
    e.preventDefault();
    e.stopPropagation();
    
    setIsDragging(true);
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    elementStartPos.current = { x: element.position.x, y: element.position.y };
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    
    if (isResizing) {
      const dx = e.clientX - dragStartPos.current.x;
      const dy = e.clientY - dragStartPos.current.y;
      
      const newWidth = elementStartSize.current.width + dx;
      const newHeight = elementStartSize.current.height + dy;
      
      const newWidthPercent = (newWidth / containerRect.width) * 100;
      const newHeightPercent = (newHeight / containerRect.height) * 100;

      onUpdate(element.id, {
        size: {
          width: Math.max(5, newWidthPercent), // min width 5%
          height: Math.max(5, newHeightPercent), // min height 5%
        }
      });
    } else if (isDragging) {
      const dx = e.clientX - dragStartPos.current.x;
      const dy = e.clientY - dragStartPos.current.y;

      const newXPercent = elementStartPos.current.x + (dx / containerRect.width) * 100;
      const newYPercent = elementStartPos.current.y + (dy / containerRect.height) * 100;

      const elementWidthPercent = element.size.width;
      const elementHeightPercent = element.size.height;
      
      const clampedX = Math.max(0, Math.min(newXPercent, 100 - elementWidthPercent));
      const clampedY = Math.max(0, Math.min(newYPercent, 100 - elementHeightPercent));

      onUpdate(element.id, { position: { x: clampedX, y: clampedY } });
    }
  }, [isDragging, isResizing, element.id, onUpdate, containerRef, element.size]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizing(false);
  }, []);

  useEffect(() => {
    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp, { once: true });
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, handleMouseMove, handleMouseUp]);

  return (
    <div
      ref={elementRef}
      className="group/element"
      style={{
        position: 'absolute',
        left: `${element.position.x}%`,
        top: `${element.position.y}%`,
        width: `${element.size.width}%`,
        height: `${element.size.height}%`,
        cursor: isDragging ? 'grabbing' : 'grab',
        zIndex: isDragging || isResizing ? 1000 : 'auto',
      }}
      onMouseDown={handleMouseDown}
    >
      <div className="w-full h-full relative">
        {children}
      </div>
      <div
        className="resize-handle absolute -right-1 -bottom-1 w-4 h-4 rounded-full bg-primary border-2 border-card cursor-nwse-resize opacity-0 group-hover/element:opacity-100 transition-opacity"
        title="Resize element"
      />
    </div>
  );
};
