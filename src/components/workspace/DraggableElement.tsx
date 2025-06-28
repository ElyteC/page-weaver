
"use client"
import type { Element } from '@/lib/types';
import React, { useState, useRef, useEffect } from 'react';

interface DraggableElementProps {
  element: Element;
  onUpdate: (id: string, newProps: Partial<Element>) => void;
  containerRef: React.RefObject<HTMLDivElement>;
  children: React.ReactNode;
}

export const DraggableElement: React.FC<DraggableElementProps> = ({ element, onUpdate, containerRef, children }) => {
  const [isDragging, setIsDragging] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);
  
  const dragStartPos = useRef({ x: 0, y: 0 });
  const elementStartPos = useRef({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only drag when the target is not an interactive element like a button or input
    const target = e.target as HTMLElement;
    if (target.closest('button, input, textarea, a')) {
      return;
    }
    
    if (!containerRef.current || !elementRef.current) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    setIsDragging(true);
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    elementStartPos.current = { x: element.position.x, y: element.position.y };
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !containerRef.current || !elementRef.current) return;
    
    e.preventDefault();
    e.stopPropagation();

    const containerRect = containerRef.current.getBoundingClientRect();
    const elementRect = elementRef.current.getBoundingClientRect();

    const dx = e.clientX - dragStartPos.current.x;
    const dy = e.clientY - dragStartPos.current.y;

    const newXPercent = elementStartPos.current.x + (dx / containerRect.width) * 100;
    const newYPercent = elementStartPos.current.y + (dy / containerRect.height) * 100;

    const elementWidthPercent = (elementRect.width / containerRect.width) * 100;
    const elementHeightPercent = (elementRect.height / containerRect.height) * 100;
    
    const clampedX = Math.max(0, Math.min(newXPercent, 100 - elementWidthPercent));
    const clampedY = Math.max(0, Math.min(newYPercent, 100 - elementHeightPercent));

    onUpdate(element.id, { position: { x: clampedX, y: clampedY } });
  }, [isDragging, element.id, onUpdate, containerRef]);


  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    } else {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);


  return (
    <div
      ref={elementRef}
      style={{
        position: 'absolute',
        left: `${element.position.x}%`,
        top: `${element.position.y}%`,
        width: `${element.width || 30}%`,
        cursor: isDragging ? 'grabbing' : 'grab',
        zIndex: isDragging ? 1000 : 'auto',
      }}
      onMouseDown={handleMouseDown}
    >
      {children}
    </div>
  );
};

// Memoize handleMouseMove
const { useCallback } = React;
