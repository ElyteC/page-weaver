import Image from 'next/image'
import { Button } from "@/components/ui/button"
import type { Element } from "@/lib/types"
import { Upload, Trash2 } from "lucide-react"

interface ImageElementProps {
  element: Element
  onDelete: (id: string) => void
}

export function ImageElement({ element, onDelete }: ImageElementProps) {
  const { id } = element

  return (
    <div className="relative group p-1 w-full">
      <div className="absolute top-0 right-0 -mt-8 hidden group-hover:flex items-center gap-1 bg-card border rounded-lg p-1 shadow-sm z-10">
        <Button variant="ghost" size="icon" className="h-7 w-7">
          <Upload className="h-4 w-4" />
        </Button>
        <div className="w-px h-5 bg-border mx-1" />
        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => onDelete(id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <div className="overflow-hidden rounded-lg border">
        <Image
          src="https://placehold.co/800x400.png"
          alt="Placeholder"
          width={800}
          height={400}
          className="w-full h-auto object-cover"
          data-ai-hint="website design"
        />
      </div>
    </div>
  )
}
