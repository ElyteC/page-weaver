"use client"

import Image from 'next/image'
import { Button } from "@/components/ui/button"
import type { Element } from "@/lib/types"
import { Upload, Trash2, ZoomIn, ZoomOut } from "lucide-react"
import { useRef } from 'react'

interface ImageElementProps {
  element: Element
  onUpdate: (id: string, newProps: Partial<Element>) => void
  onDelete: (id: string) => void
}

export function ImageElement({ element, onUpdate, onDelete }: ImageElementProps) {
  const { id, src = "https://placehold.co/800x400.png", width = 100 } = element
  const fileInputRef = useRef<HTMLInputElement>(null)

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

  const handleWidthChange = (change: number) => {
    const newWidth = Math.max(25, Math.min(100, (width || 100) + change))
    onUpdate(id, { width: newWidth })
  }

  return (
    <div className="relative group p-1 w-full flex flex-col items-center">
      <div className="absolute top-0 right-0 -mt-8 hidden group-hover:flex items-center gap-1 bg-card border rounded-lg p-1 shadow-sm z-10">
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
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleWidthChange(-25)} disabled={width <= 25}>
          <ZoomOut className="h-4 w-4" />
        </Button>
        <span className="w-12 text-center text-xs font-medium">{width}%</span>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleWidthChange(25)} disabled={width >= 100}>
          <ZoomIn className="h-4 w-4" />
        </Button>
        <div className="w-px h-5 bg-border mx-1" />
        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => onDelete(id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <div 
        className="overflow-hidden rounded-lg border w-full"
        style={{ maxWidth: `${width}%` }}
      >
        <Image
          src={src}
          alt={src === "https://placehold.co/800x400.png" ? "Placeholder" : "Uploaded image"}
          width={800}
          height={400}
          className="w-full h-auto object-cover"
          data-ai-hint="website design"
        />
      </div>
    </div>
  )
}
