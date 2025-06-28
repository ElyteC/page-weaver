import { Button } from "@/components/ui/button"
import type { Element } from "@/lib/types"
import { Link, Trash2, Video } from "lucide-react"

interface VideoElementProps {
  element: Element
  onDelete: (id: string) => void
}

export function VideoElement({ element, onDelete }: VideoElementProps) {
  const { id } = element

  return (
    <div className="relative group p-1 w-full">
      <div className="absolute top-0 right-0 -mt-8 hidden group-hover:flex items-center gap-1 bg-card border rounded-lg p-1 shadow-sm z-10">
        <Button variant="ghost" size="icon" className="h-7 w-7">
          <Link className="h-4 w-4" />
        </Button>
        <div className="w-px h-5 bg-border mx-1" />
        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => onDelete(id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <div className="w-full aspect-video bg-muted rounded-lg flex flex-col items-center justify-center border">
        <Video className="h-12 w-12 text-muted-foreground" />
        <p className="mt-2 text-sm text-muted-foreground">Video Placeholder</p>
      </div>
    </div>
  )
}
