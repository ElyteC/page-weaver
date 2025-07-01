
"use client"

import { Button } from "@/components/ui/button"
import type { Element } from "@/lib/types"
import { Link, Video as VideoIcon, Upload } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useState, useRef, useEffect } from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn, generateDbKey } from "@/lib/utils"
import { useFileStorage } from "@/hooks/useFileStorage"
import { deleteFile, saveFile } from "@/lib/indexedDB"

interface VideoElementProps {
  element: Element
  onUpdate: (id: string, newProps: Partial<Element>) => void
  canEdit?: boolean
}

const dataURLtoBlob = (dataurl: string): Blob | null => {
  const arr = dataurl.split(',');
  if (arr.length < 2) { return null; }
  const mimeMatch = arr[0].match(/:(.*?);/);
  if (!mimeMatch) { return null; }
  const mime = mimeMatch[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}


export function VideoElement({ element, onUpdate, canEdit }: VideoElementProps) {
  const { id, url, src } = element
  const [inputUrl, setInputUrl] = useState(url || "")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const displaySrc = useFileStorage(src);

  const handleUrlChange = async () => {
    if (src && src.startsWith('db:')) {
      await deleteFile(src);
    }

    if (inputUrl.startsWith('data:')) {
      const blob = dataURLtoBlob(inputUrl);
      if (blob) {
        const dbKey = generateDbKey(`db:video:${id}`);
        await saveFile(dbKey, blob);
        onUpdate(id, { src: dbKey, url: undefined });
      } else {
        onUpdate(id, { src: undefined, url: undefined });
      }
      return;
    }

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

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (src && src.startsWith('db:')) {
        await deleteFile(src);
      }
      const dbKey = generateDbKey(`db:video:${id}`);
      await saveFile(dbKey, file);
      onUpdate(id, { src: dbKey, url: undefined });
    }
  }

  return (
    <div className="relative group/video w-full h-full flex flex-col">
       {canEdit && (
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
                    Paste a YouTube, video link, or data URI.
                  </p>
                </div>
                <div className="grid gap-2">
                  <Input
                    id="video-url"
                    value={inputUrl}
                    onChange={(e) => setInputUrl(e.target.value)}
                    className="h-8"
                    placeholder="https://... or data:video/..."
                  />
                  <Button onClick={handleUrlChange} size="sm">Set URL</Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      )}
      <div className="w-full h-full flex-grow">
        {displaySrc ? (
          <div className="w-full h-full rounded-lg overflow-hidden border">
            <video
              key={displaySrc}
              className="w-full h-full object-cover"
              src={displaySrc}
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
                  className="w-full h-full"
                  src={url}
                  title="Video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
              ></iframe>
            ) : (
              <video
                key={url}
                className="w-full h-full object-cover"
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
