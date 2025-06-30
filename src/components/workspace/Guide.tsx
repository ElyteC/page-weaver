"use client"
import React from 'react';
import { cn } from '@/lib/utils';

interface GuideProps {
  id: string;
  orientation: 'horizontal' | 'vertical';
  position: number;
  onDelete: (orientation: 'horizontal' | 'vertical', id: string) => void;
  onDragStart: (e: React.MouseEvent, orientation: 'horizontal' | 'vertical', id: string) => void;
}

const Guide: React.FC<GuideProps> = ({ id, orientation, position, onDelete, onDragStart }) => {
  return (
    <div
      className={cn(
        'absolute z-40 bg-green-500 hover:bg-green-400 group',
        orientation === 'horizontal'
          ? 'w-full h-[1px] cursor-ns-resize'
          : 'h-full w-[1px] cursor-ew-resize'
      )}
      style={
        orientation === 'horizontal'
          ? { top: `${position}px` }
          : { left: `${position}px` }
      }
      onMouseDown={(e) => onDragStart(e, orientation, id)}
      onDoubleClick={() => onDelete(orientation, id)}
      title="Double-click to delete, drag to move"
    >
      <div className="absolute p-1 bg-card border rounded-md shadow-md opacity-0 group-hover:opacity-100 -translate-x-1/2 -translate-y-1/2 select-none"
        style={
            orientation === 'horizontal'
              ? { top: '0.5px', left: '45px' }
              : { top: '45px', left: '0.5px' }
        }
      >
        <span className="text-xs text-muted-foreground">{Math.round(position)}px</span>
      </div>
    </div>
  );
};

export default Guide;
