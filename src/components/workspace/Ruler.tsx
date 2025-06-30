"use client"
import React, { useRef, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface RulerProps {
  orientation: 'horizontal' | 'vertical';
  onGuideDragStart: (orientation: 'horizontal' | 'vertical', startPosition: number) => void;
  scrollPos: number;
}

const Ruler: React.FC<RulerProps> = ({ orientation, onGuideDragStart, scrollPos }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const measure = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setSize({ width: rect.width, height: rect.height });
      }
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const dpr = window.devicePixelRatio || 1;
    
    if (orientation === 'horizontal') {
      canvas.width = size.width * dpr;
      canvas.height = 30 * dpr;
      ctx.scale(dpr, dpr);
      const width = size.width;

      ctx.clearRect(0, 0, width, 30);
      ctx.fillStyle = '#64748b'; // slate-500
      ctx.font = '10px sans-serif';
      
      ctx.translate(-scrollPos, 0);

      for (let i = 0; i < width + scrollPos; i += 10) {
        if (i % 100 === 0) {
          ctx.fillRect(i, 15, 1, 15);
          ctx.fillText(i.toString(), i + 2, 12);
        } else if (i % 50 === 0) {
          ctx.fillRect(i, 20, 1, 10);
        } else {
          ctx.fillRect(i, 25, 1, 5);
        }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    } else { // vertical
      canvas.width = 30 * dpr;
      canvas.height = size.height * dpr;
      ctx.scale(dpr, dpr);
      const height = size.height;

      ctx.clearRect(0, 0, 30, height);
      ctx.fillStyle = '#64748b';
      ctx.font = '10px sans-serif';

      ctx.translate(0, -scrollPos);

      for (let i = 0; i < height + scrollPos; i += 10) {
        if (i % 100 === 0) {
          ctx.fillRect(15, i, 15, 1);
          ctx.save();
          ctx.translate(12, i + 2);
          ctx.rotate(Math.PI / 2);
          ctx.fillText(i.toString(), 0, 0);
          ctx.restore();
        } else if (i % 50 === 0) {
          ctx.fillRect(20, i, 10, 1);
        } else {
          ctx.fillRect(25, i, 5, 1);
        }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }, [orientation, size, scrollPos]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const startPosition = orientation === 'horizontal' ? e.pageY : e.pageX;
    onGuideDragStart(orientation, startPosition);
  };

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      className={cn(
        'absolute bg-card border-border z-50',
        orientation === 'horizontal'
          ? 'top-0 left-[30px] right-0 h-[30px] border-b cursor-ns-resize'
          : 'left-0 top-[30px] bottom-0 w-[30px] border-r cursor-ew-resize'
      )}
    >
      <canvas ref={canvasRef} />
    </div>
  );
};

export default Ruler;
