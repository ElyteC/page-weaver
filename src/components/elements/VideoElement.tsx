
"use client"

import { Button } from "@/components/ui/button"
import type { Element } from "@/lib/types"
import { Link, Video as VideoIcon, Upload } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useState, useRef, useEffect } from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { useStoredFile } from "@/hooks/useStoredFile"
import { isLargeDataUri, saveFile } from "@/lib/fileStorage"

interface VideoElementProps {
  element: Element
  onUpdate: (id: string, newProps: Partial<Element>) => void
  canEdit?: boolean
}

export function VideoElement({ element, onUpdate, canEdit }: VideoElementProps) {
  const { id, url } = element
  const storedSrc = useStoredFile(element.src);
  const [inputUrl, setInputUrl] = useState(url || "")
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  useEffect(() => {
    if (url) {
        setInputUrl(url);
    } else {
        setInputUrl("");
    }
  }, [url]);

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
    if (!canEdit) return;
    fileInputRef.current?.click()
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const result = e.target?.result as string;
        if (isLargeDataUri(result)) {
            const dbKey = await saveFile(result);
            onUpdate(id, { src: dbKey, url: undefined });
        } else {
            onUpdate(id, { src: result, url: undefined });
        }
      };
      reader.readAsDataURL(file);
    }
  }

  const displaySrc = storedSrc || url;

  return (
    <div className="relative group/video w-full h-full flex flex-col">
       {canEdit && (
        <div
          onMouseDown={(e) => e.stopPropagation()} 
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
            disabled={!canEdit}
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
                    Paste a YouTube or other video link.
                  </p>
                </div>
                <div className="grid gap-2">
                  <Input
                    id="video-url"
                    value={inputUrl}
                    onChange={(e) => setInputUrl(e.target.value)}
                    className="h-8"
                    placeholder="https://..."
                  />
                  <Button onClick={handleUrlChange} size="sm">Set URL</Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      )}
      <div className="w-full h-full flex-grow pointer-events-none">
        {displaySrc ? (
          <div className="w-full h-full rounded-lg overflow-hidden border">
            {displaySrc.includes('youtube.com/embed') ? (
              <iframe
                  className="w-full h-full"
                  src={displaySrc}
                  title="Video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
              ></iframe>
            ) : (
              <video
                key={displaySrc}
                className="w-full h-full object-cover"
                src={displaySrc}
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
              "w-full h-full bg-muted rounded-lg flex flex-col items-center justify-center border pointer-events-auto",
              canEdit && "cursor-pointer hover:bg-muted/50 placeholder-clickable"
            )}
          >
            <VideoIcon className="h-12 w-12 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">Video Placeholder</p>
            {canEdit && <p className="text-xs text-muted-foreground">Click to upload or use toolbar</p>}
          </div>
        )}
      </div>
    </div>
  )
}
