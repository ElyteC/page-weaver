"use client"

import Image from 'next/image'
import { Button } from "@/components/ui/button"
import type { Element } from "@/lib/types"
import { Upload, Link as LinkIcon, Image as ImageIcon } from "lucide-react"
import { useRef, useState, useEffect } from 'react'
import { cn, generateDbKey } from '@/lib/utils'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Input } from '../ui/input'
import { useFileStorage } from '@/hooks/useFileStorage'
import { saveFile, deleteFile } from '@/lib/indexedDB'

interface ImageElementProps {
  element: Element
  onUpdate: (id: string, newProps: Partial<Element>) => void
  canEdit?: boolean
}

export function ImageElement({ element, onUpdate, canEdit }: ImageElementProps) {
  const { id, src } = element
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [inputUrl, setInputUrl] = useState("")
  const displayUrl = useFileStorage(src);

  useEffect(() => {
    if (src && !src.startsWith('db:')) {
      setInputUrl(src);
    } else {
      setInputUrl("");
    }
  }, [src]);

  const handleUploadClick = () => {
    if (!canEdit) return;
    fileInputRef.current?.click()
  }

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (src && src.startsWith('db:')) {
        await deleteFile(src);
      }
      const dbKey = generateDbKey(`db:image:${id}`);
      await saveFile(dbKey, file);
      onUpdate(id, { src: dbKey, url: undefined });
    }
  }

  const handleUrlChange = async () => {
    if (src && src.startsWith('db:')) {
      await deleteFile(src);
    }
    onUpdate(id, { src: inputUrl });
  }

  return (
    <div className="relative group/image w-full h-full flex flex-col">
       {canEdit && (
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
            disabled={!canEdit}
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
        </div>
      )}
      <div 
        className={cn(
          "overflow-hidden rounded-lg border w-full h-full flex-grow",
        )}
      >
        {displayUrl ? (
          <Image
            src={displayUrl}
            alt="Uploaded content"
            width={800}
            height={400}
            className="w-full h-full object-cover"
            data-ai-hint="website design"
            unoptimized
          />
        ) : (
          <div 
            onClick={handleUploadClick}
            className={cn(
              "w-full h-full bg-muted/20 flex flex-col items-center justify-center p-4 gap-2",
              canEdit && "cursor-pointer hover:bg-muted/50 placeholder-clickable"
            )}
          >
            <ImageIcon className="h-12 w-12 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Image Placeholder</p>
            {canEdit && <p className="text-xs text-muted-foreground">Click to upload or use toolbar</p>}
          </div>
        )}
      </div>
    </div>
  )
}
