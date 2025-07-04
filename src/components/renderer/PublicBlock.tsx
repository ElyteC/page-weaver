
"use client"

import { useContext } from "react"
import type { Block, Element } from "@/lib/types"
import { TextElement } from "../elements/TextElement"
import { ImageElement } from "../elements/ImageElement"
import { VideoElement } from "../elements/VideoElement"
import { GridElement } from "../elements/GridElement"
import { ShapeElement } from "../elements/ShapeElement"
import { ThemeContext } from "@/context/ThemeContext"
import PublicElement from "./PublicElement"
import { useIsMobile } from "@/hooks/use-mobile"
import { useStoredFile } from "@/hooks/useStoredFile"
import { cn } from "@/lib/utils"

interface PublicBlockProps {
  block: Block
}

export default function PublicBlock({ block }: PublicBlockProps) {
  const { elements, minHeight = 400, width = 100, opacity = 1, bgImage = null, bgVideo = null, bgColor = null, marginTop = 16, marginBottom = 16 } = block
  const themeContext = useContext(ThemeContext)
  const isMobile = useIsMobile()

  if (!themeContext) {
    throw new Error("ThemeContext not found")
  }

  const { theme } = themeContext

  const renderElement = (element: Element) => {
    switch (element.type) {
      case 'text':
        return <TextElement key={element.id} element={element} onUpdate={()=>{}} canEdit={false} />
      case 'image':
        return <ImageElement key={element.id} element={element} onUpdate={()=>{}} canEdit={false} />
      case 'video':
        return <VideoElement key={element.id} element={element} onUpdate={()=>{}} canEdit={false} />
      case 'grid':
        return <GridElement key={element.id} element={element} onUpdate={()=>{}} canEdit={false} />
      case 'line':
      case 'arrow':
      case 'square':
      case 'circle':
        return <ShapeElement key={element.id} element={element} onUpdate={()=>{}} canEdit={false} />
      default:
        return null
    }
  }

  const displayBgImage = useStoredFile(bgImage);
  const displayBgVideo = useStoredFile(bgVideo);

  const hasPageSkin = !!(theme.pageSkin || theme.pageVideoSkin);
  const hasBlockBgMedia = !!(displayBgImage || displayBgVideo);
  const blockEffectiveBgColor = bgColor || theme.blockBg || (hasPageSkin ? 'transparent' : 'hsl(var(--card))');

  return (
    <div 
      className="relative border-y overflow-hidden"
      style={{ 
        backgroundColor: 'transparent',
        marginTop: `${marginTop}px`,
        marginBottom: `${marginBottom}px`
      }}
    >
      {!hasBlockBgMedia && blockEffectiveBgColor !== 'transparent' && (
        <div 
          className="absolute inset-0 z-0" 
          style={{ 
            backgroundColor: blockEffectiveBgColor, 
            opacity: opacity 
          }} 
        />
      )}
      {displayBgImage && (
        <div className="absolute inset-0 z-0 bg-cover bg-center" style={{ backgroundImage: `url(${displayBgImage})`, opacity: opacity }} />
      )}
      {displayBgVideo && (
        <video
          key={displayBgVideo}
          autoPlay
          loop
          muted
          playsInline
          src={displayBgVideo}
          className="absolute inset-0 z-0 w-full h-full object-cover"
          style={{ opacity: opacity }}
        />
      )}

      <div 
        className={cn("relative z-10 mx-auto", width < 100 && "px-4 sm:px-6 lg:px-8")}
        style={{ maxWidth: `${width}%` }}
      >
        <div
          className="relative w-full py-8"
          style={{ minHeight: isMobile ? 'auto' : `${minHeight}px` }}
        >
          {elements.map((element) => (
            <PublicElement key={element.id} element={element}>
              {renderElement(element)}
            </PublicElement>
          ))}
        </div>
      </div>
    </div>
  )
}
