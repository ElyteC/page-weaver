"use client"

import { Button } from "@/components/ui/button"
import type { Element } from "@/lib/types"
import { Link, Trash2, Video, ZoomIn, ZoomOut, Upload } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useState, useRef } from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

interface VideoElementProps {
  element: Element
  onUpdate: (id: string, newProps: Partial<Element>) => void
  onDelete: (id: string) => void
}

export function VideoElement({ element, onUpdate, onDelete }: VideoElementProps) {
  const { id, url, src, width = 50 } = element
  const [inputUrl, setInputUrl] = useState(url || "")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleUrlChange = () => {
    let embedUrl = inputUrl
    if (inputUrl.includes("youtube.com/watch?v=")) {
      const videoId = inputUrl.split("v=")[1].split('&')[0]
      embedUrl = `https://www.youtube.com/embed/${videoId}`
    } else if (inputUrl.includes("youtu.be/")) {
      const videoId = inputUrl.split(".be/")[1].split('?')[0]
      embedUrl = `https://www.youtube.com/embed/${videoId}`
    }
    onUpdate(id, { url: embedUrl, src: undefined })
  }

  const handleWidthChange = (change: number) => {
    const newWidth = Math.max(10, Math.min(100, (width || 50) + change))
    onUpdate(id, { width: newWidth })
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
    <div className="relative group p-1 w-full">
      <div className="absolute top-0 right-0 -mt-8 hidden group-hover:flex items-center gap-1 bg-card border rounded-lg p-1 shadow-sm z-10">
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleUploadClick}>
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
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <Link className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80">
            <div className="grid gap-4">
              <div className="space-y-2">
                <h4 className="font-medium leading-none">Video URL</h4>
                <p className="text-sm text-muted-foreground">
                  Paste a YouTube video link.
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
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleWidthChange(-10)} disabled={width <= 10}>
          <ZoomOut className="h-4 w-4" />
        </Button>
        <span className="w-12 text-center text-xs font-medium">{width}%</span>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleWidthChange(10)} disabled={width >= 100}>
          <ZoomIn className="h-4 w-4" />
        </Button>
        <div className="w-px h-5 bg-border mx-1" />
        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => onDelete(id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <div className="w-full">
        {src ? (
          <div className="w-full aspect-video rounded-lg overflow-hidden border">
            <video
              key={src}
              className="w-full h-full object-cover"
              src={src}
              controls
              autoPlay
              loop
              muted
            />
          </div>
        ) : url ? (
          <div className="w-full aspect-video rounded-lg overflow-hidden border">
              <iframe
                  className="w-full h-full"
                  src={url}
                  title="Video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
              ></iframe>
          </div>
        ) : (
          <div className="w-full aspect-video bg-muted rounded-lg flex flex-col items-center justify-center border">
            <Video className="h-12 w-12 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">Video Placeholder</p>
            <p className="text-xs text-muted-foreground">Upload a file or add a URL</p>
          </div>
        )}
      </div>
    </div>
  )
}
