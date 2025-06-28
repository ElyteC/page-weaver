"use client"

import { Button } from "@/components/ui/button"
import type { Element } from "@/lib/types"
import { Link, Trash2, Video as VideoIcon, Upload } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useState, useRef } from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

interface VideoElementProps {
  element: Element
  onUpdate: (id: string, newProps: Partial<Element>) => void
  onDelete: (id: string) => void
}

export function VideoElement({ element, onUpdate, onDelete }: VideoElementProps) {
  const { id, url, src } = element
  const [inputUrl, setInputUrl] = useState(url || "")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleUrlChange = () => {
    let finalUrl = inputUrl
    if (inputUrl.includes("youtube.com/watch?v=")) {
      const videoId = inputUrl.split("v=")[1].split('&')[0]
      finalUrl = `https://www.youtube.com/embed/${videoId}`
    } else if (inputUrl.includes("youtu.be/")) {
      const videoId = inputUrl.split(".be/")[1].split('?')[0]
      finalUrl = `https://www.youtube.com/embed/${videoId}`
    }
    onUpdate(id, { url: finalUrl, src: undefined })
  }
  
  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string
        onUpdate(id, { src: dataUrl, url: undefined })
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="relative group/video p-1 w-full h-full">
      <div 
        className="absolute top-0 right-0 -mt-8 hidden group-hover/video:flex items-center gap-1 bg-card border rounded-lg p-1 shadow-sm z-30"
      >
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleUploadClick} title="Upload video from computer">
          <Upload className="h-4 w-4" />
        </Button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="video/*"
        />
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7" title="Set video from URL">
              <Link className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80" onMouseDown={(e) => e.stopPropagation()}>
            <div className="grid gap-4">
              <div className="space-y-2">
                <h4 className="font-medium leading-none">Video URL</h4>
                <p className="text-sm text-muted-foreground">
                  Paste a YouTube or video link.
                </p>
              </div>
              <div className="grid gap-2">
                <Input
                  id="video-url"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  className="h-8"
                  placeholder="https://www.youtube.com/watch?v=..."
                />
                <Button onClick={handleUrlChange} size="sm">Set URL</Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
        <div className="w-px h-5 bg-border mx-1" />
        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => onDelete(id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <div className="w-full h-full">
        {src ? (
          <div className="w-full h-full rounded-lg overflow-hidden border">
            <video
              key={src}
              className="w-full h-full object-cover pointer-events-none"
              src={src}
              controls
              autoPlay
              loop
              muted
            />
          </div>
        ) : url ? (
          <div className="w-full h-full rounded-lg overflow-hidden border">
            {url.includes('youtube.com/embed') ? (
              <iframe
                  className="w-full h-full pointer-events-none"
                  src={url}
                  title="Video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
              ></iframe>
            ) : (
              <video
                key={url}
                className="w-full h-full object-cover pointer-events-none"
                src={url}
                controls
                autoPlay
                loop
                muted
              />
            )}
          </div>
        ) : (
          <div 
            onClick={handleUploadClick}
            className={cn(
              "w-full h-full bg-muted rounded-lg flex flex-col items-center justify-center border",
              "cursor-pointer hover:bg-muted/50 placeholder-clickable"
            )}
          >
            <VideoIcon className="h-12 w-12 text-muted-foreground pointer-events-none" />
            <p className="mt-2 text-sm text-muted-foreground pointer-events-none">Video Placeholder</p>
            <p className="text-xs text-muted-foreground pointer-events-none">Click to upload or use toolbar</p>
          </div>
        )}
      </div>
    </div>
  )
}
