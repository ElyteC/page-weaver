
"use client"

import type { Element, ElementViewSpecific } from '@/lib/types';
import React, { useMemo } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import type { ViewMode } from '@/context/ViewContext';

interface PublicElementProps {
  element: Element;
  children: React.ReactNode;
}

const PublicElement: React.FC<PublicElementProps> = ({ element, children }) => {
  const isMobile = useIsMobile();
  const viewMode: ViewMode = isMobile ? 'mobile' : 'desktop';

  const effectiveProps = useMemo(() => {
    const base: ElementViewSpecific = {
        position: element.position,
        size: element.size,
        rotation: element.rotation ?? 0,
    };
    if (viewMode === 'desktop') return base;
    const override = element.viewOverrides?.[viewMode];
    return {
        position: override?.position ?? base.position,
        size: override?.size ?? base.size,
        rotation: override?.rotation ?? base.rotation,
        hidden: override?.hidden ?? false
    };
  }, [element, viewMode]);

  if (effectiveProps.hidden) {
    return null;
  }

  return (
    <div
      className={cn(
        isMobile ? 'relative w-full h-auto mb-4' : 'absolute'
      )}
      style={isMobile ? {
        zIndex: element.zIndex
      } : {
        left: `${effectiveProps.position?.x}%`,
        top: `${effectiveProps.position?.y}%`,
        width: `${effectiveProps.size?.width}%`,
        height: `${effectiveProps.size?.height}%`,
        zIndex: element.zIndex,
        transform: `rotate(${effectiveProps.rotation || 0}deg)`,
      }}
    >
      <div className="w-full h-full relative">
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
