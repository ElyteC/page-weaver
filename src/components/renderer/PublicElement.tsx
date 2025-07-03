"use client"

import type { Element } from '@/lib/types';
import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

interface PublicElementProps {
  element: Element;
  children: React.ReactNode;
}

const PublicElement: React.FC<PublicElementProps> = ({ element, children }) => {
  const isMobile = useIsMobile();

  return (
    <div
      className={cn(
        "p-1",
        isMobile ? 'relative w-full h-auto mb-4' : 'absolute'
      )}
      style={isMobile ? {
        zIndex: element.zIndex
      } : {
        left: `${element.position.x}%`,
        top: `${element.position.y}%`,
        width: `${element.size.width}%`,
        height: `${element.size.height}%`,
        zIndex: element.zIndex,
        transform: `rotate(${element.rotation || 0}deg)`,
      }}
    >
      <div className="w-full h-full relative border border-transparent">
        <div className="w-full h-full">
            {children}
        </div>
        
        {element.link && (
            <Link
                href={element.link}
                target={element.link.startsWith('mailto:') ? '_self' : '_blank'}
                rel="noopener noreferrer"
                className="absolute inset-0 z-20"
                aria-label={`Link to ${element.link}`}
            />
        )}
      </div>
    </div>
  );
};

export default PublicElement;
