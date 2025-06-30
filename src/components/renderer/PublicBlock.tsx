
"use client"

import { useContext } from "react"
import type { Block, Element } from "@/lib/types"
import { TextElement } from "../elements/TextElement"
import { ImageElement } from "../elements/ImageElement"
import { VideoElement } from "../elements/VideoElement"
import { GridElement } from "../elements/GridElement"
import { ThemeContext } from "@/context/ThemeContext"
import { useFileStorage } from "@/hooks/useFileStorage"
import PublicElement from "./PublicElement"
import { useIsMobile } from "@/hooks/use-mobile"

interface PublicBlockProps {
  block: Block
}

export default function PublicBlock({ block }: PublicBlockProps) {
  const { elements, minHeight = 400, width = 100, opacity = 1, bgImage = null, bgVideo = null, marginTop = 16, marginBottom = 16 } = block
  const themeContext = useContext(ThemeContext)
  const isMobile = useIsMobile()

  const displayBgImage = useFileStorage(bgImage)
  const displayBgVideo = useFileStorage(bgVideo)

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
      default:
        return null
    }
  }

  return (
    <div 
      className="relative border-y overflow-hidden"
      style={{ 
        backgroundColor: (displayBgImage || displayBgVideo) ? 'transparent' : (theme.blockBg || 'hsl(var(--card))'),
        marginTop: `${marginTop}px`,
        marginBottom: `${marginBottom}px`
      }}
    >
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
        className="relative z-10 mx-auto" 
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
