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
  const [interaction, setInteraction] = useState<{ type: 'drag' | 'resize' | null }>({ type: null });
  const elementRef = useRef<HTMLDivElement>(null);
  const startMousePos = useRef({ x: 0, y: 0 });
  const startElementRect = useRef({ x: 0, y: 0, width: 0, height: 0 });

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;

    // Stop if interacting with a known interactive element inside the children
    if (target.closest('button, input, textarea, a, select, .placeholder-clickable, [role="button"]')) {
      return;
    }
    
    e.preventDefault();
    e.stopPropagation();

    const type = target.dataset.resizeHandle ? 'resize' : 'drag';
    setInteraction({ type });
    startMousePos.current = { x: e.clientX, y: e.clientY };
    
    if (elementRef.current && containerRef.current) {
        const rect = elementRef.current.getBoundingClientRect();
        const containerRect = containerRef.current.getBoundingClientRect();
        startElementRect.current = {
            x: rect.left - containerRect.left,
            y: rect.top - containerRect.top,
            width: rect.width,
            height: rect.height,
        };
    }
  }, [containerRef]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!interaction.type || !containerRef.current) return;

    const dx = e.clientX - startMousePos.current.x;
    const dy = e.clientY - startMousePos.current.y;
    const containerRect = containerRef.current.getBoundingClientRect();

    if (interaction.type === 'resize') {
        const newWidth = Math.max(50, startElementRect.current.width + dx);
        const newHeight = Math.max(50, startElementRect.current.height + dy);
        
        const newWidthPercent = (newWidth / containerRect.width) * 100;
        const newHeightPercent = (newHeight / containerRect.height) * 100;

        onUpdate(element.id, {
            size: {
                width: Math.min(100, newWidthPercent),
                height: Math.min(100, newHeightPercent),
            }
        });
    } else if (interaction.type === 'drag') {
        const newX = startElementRect.current.x + dx;
        const newY = startElementRect.current.y + dy;
        
        const newXPercent = (newX / containerRect.width) * 100;
        const newYPercent = (newY / containerRect.height) * 100;

        const clampedX = Math.max(0, Math.min(newXPercent, 100 - element.size.width));
        const clampedY = Math.max(0, Math.min(newYPercent, 100 - element.size.height));
        
        onUpdate(element.id, { position: { x: clampedX, y: clampedY } });
    }
  }, [interaction.type, onUpdate, element.id, element.size, containerRef]);

  const handleMouseUp = useCallback(() => {
    setInteraction({ type: null });
  }, []);

  useEffect(() => {
    if (interaction.type) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp, { once: true });
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [interaction.type, handleMouseMove, handleMouseUp]);

  return (
    <div
      ref={elementRef}
      className="group/element absolute p-1"
      style={{
        left: `${element.position.x}%`,
        top: `${element.position.y}%`,
        width: `${element.size.width}%`,
        height: `${element.size.height}%`,
        cursor: interaction.type === 'drag' ? 'grabbing' : 'grab',
        zIndex: interaction.type ? 1000 : 'auto',
      }}
      onMouseDown={handleMouseDown}
    >
      <div className="w-full h-full relative border border-transparent group-hover/element:border-primary group-hover/element:border-dashed">
        {children}
      </div>
      <div
        data-resize-handle="true"
        className="absolute -right-1 -bottom-1 w-4 h-4 rounded-full bg-primary border-2 border-card cursor-nwse-resize opacity-0 group-hover/element:opacity-100 transition-opacity z-20"
        title="Resize element"
      />
    </div>
  );
};
