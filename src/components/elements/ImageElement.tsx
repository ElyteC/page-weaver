"use client"

import Image from 'next/image'
import { Button } from "@/components/ui/button"
import type { Element } from "@/lib/types"
import { Upload, Trash2 } from "lucide-react"
import { useRef } from 'react'
import { cn } from '@/lib/utils'

interface ImageElementProps {
  element: Element
  onUpdate: (id: string, newProps: Partial<Element>) => void
  onDelete: (id: string) => void
}

export function ImageElement({ element, onUpdate, onDelete }: ImageElementProps) {
  const { id, src = "https://placehold.co/800x400.png" } = element
  const fileInputRef = useRef<HTMLInputElement>(null)
  const isPlaceholder = src.startsWith("https://placehold.co");

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string
        onUpdate(id, { src: dataUrl })
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="relative group/image p-1 w-full h-full">
      <div 
        className="absolute top-0 right-0 -mt-8 hidden group-hover/image:flex items-center gap-1 bg-card border rounded-lg p-1 shadow-sm z-30"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleUploadClick}>
          <Upload className="h-4 w-4" />
        </Button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*"
        />
        <div className="w-px h-5 bg-border mx-1" />
        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => onDelete(id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <div 
        className={cn(
          "overflow-hidden rounded-lg border w-full h-full",
          isPlaceholder && "cursor-pointer hover:bg-muted/50 flex items-center justify-center bg-muted/20 placeholder-clickable"
        )}
        onClick={isPlaceholder ? handleUploadClick : undefined}
        onMouseDown={(e) => { if(isPlaceholder) e.stopPropagation() }}
      >
        <Image
          src={src}
          alt={isPlaceholder ? "Placeholder" : "Uploaded image"}
          width={800}
          height={400}
          className="w-full h-full object-cover pointer-events-none"
          data-ai-hint="website design"
        />
      </div>
    </div>
  )
}
