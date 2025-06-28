"use client"

import Image from 'next/image'
import { Button } from "@/components/ui/button"
import type { Element } from "@/lib/types"
import { Upload, Trash2, Link as LinkIcon, Image as ImageIcon } from "lucide-react"
import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Input } from '../ui/input'
import { Label } from '../ui/label'

interface ImageElementProps {
  element: Element
  onUpdate: (id: string, newProps: Partial<Element>) => void
  onDelete: (id: string) => void
}

export function ImageElement({ element, onUpdate, onDelete }: ImageElementProps) {
  const { id, src } = element
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [inputUrl, setInputUrl] = useState(src || "")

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

  const handleUrlChange = () => {
    onUpdate(id, { src: inputUrl });
  }

  return (
    <div className="relative group/image p-1 w-full h-full">
      <div 
        className="absolute top-0 right-0 -mt-8 hidden group-hover/image:flex items-center gap-1 bg-card border rounded-lg p-1 shadow-sm z-30"
      >
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleUploadClick} title="Upload from computer">
          <Upload className="h-4 w-4" />
        </Button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*"
        />
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7" title="Set image from URL">
              <LinkIcon className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80" onMouseDown={(e) => e.stopPropagation()}>
            <div className="grid gap-4">
              <div className="space-y-2">
                <h4 className="font-medium leading-none">Image URL</h4>
                <p className="text-sm text-muted-foreground">Paste an image link.</p>
              </div>
              <div className="grid gap-2">
                <Input
                  id="image-url"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  className="h-8"
                  placeholder="https://example.com/image.png"
                />
                <Button onClick={handleUrlChange} size="sm">Set Image</Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
        <div className="w-px h-5 bg-border mx-1" />
        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => onDelete(id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <div 
        className={cn(
          "overflow-hidden rounded-lg border w-full h-full",
        )}
      >
        {src ? (
          <Image
            src={src}
            alt="Uploaded content"
            width={800}
            height={400}
            className="w-full h-full object-cover pointer-events-none"
            data-ai-hint="website design"
            unoptimized
          />
        ) : (
          <div 
            onClick={handleUploadClick}
            className="w-full h-full bg-muted/20 flex flex-col items-center justify-center p-4 gap-2 cursor-pointer hover:bg-muted/50 placeholder-clickable"
          >
            <ImageIcon className="h-12 w-12 text-muted-foreground pointer-events-none" />
            <p className="text-sm text-muted-foreground pointer-events-none">Image Placeholder</p>
            <p className="text-xs text-muted-foreground pointer-events-none">Click to upload or use toolbar</p>
          </div>
        )}
      </div>
    </div>
  )
}
