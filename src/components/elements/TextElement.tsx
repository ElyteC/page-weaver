import { cn } from "@/lib/utils"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import type { Element } from "@/lib/types"
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Trash2, ZoomIn, ZoomOut } from "lucide-react"

interface TextElementProps {
  element: Element
  onUpdate: (id: string, newProps: Partial<Element>) => void
  onDelete: (id: string) => void
}

export function TextElement({ element, onUpdate, onDelete }: TextElementProps) {
  const { id, content = '', style = {}, width = 30 } = element
  const { fontWeight = 'normal', fontStyle = 'normal', textAlign = 'left' } = style

  const toggleStyle = (key: 'fontWeight' | 'fontStyle', value: 'bold' | 'italic', defaultValue: 'normal') => {
    onUpdate(id, { style: { ...style, [key]: style[key] === value ? defaultValue : value } })
  }

  const setAlign = (align: 'left' | 'center' | 'right') => {
    onUpdate(id, { style: { ...style, textAlign: align } })
  }

  const handleWidthChange = (change: number) => {
    const newWidth = Math.max(10, Math.min(100, width + change))
    onUpdate(id, { width: newWidth })
  }

  return (
    <div className="relative group p-1 w-full">
       <div className="absolute top-0 right-0 -mt-8 hidden group-hover:flex items-center gap-1 bg-card border rounded-lg p-1 shadow-sm z-10">
        <Button variant={fontWeight === 'bold' ? 'secondary' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => toggleStyle('fontWeight', 'bold', 'normal')}>
          <Bold className="h-4 w-4" />
        </Button>
        <Button variant={fontStyle === 'italic' ? 'secondary' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => toggleStyle('fontStyle', 'italic', 'normal')}>
          <Italic className="h-4 w-4" />
        </Button>
        <div className="w-px h-5 bg-border mx-1" />
        <Button variant={textAlign === 'left' ? 'secondary' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => setAlign('left')}>
          <AlignLeft className="h-4 w-4" />
        </Button>
        <Button variant={textAlign === 'center' ? 'secondary' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => setAlign('center')}>
          <AlignCenter className="h-4 w-4" />
        </Button>
        <Button variant={textAlign === 'right' ? 'secondary' : 'ghost'} size="icon" className="h-7 w-7" onClick={() => setAlign('right')}>
          <AlignRight className="h-4 w-4" />
        </Button>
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
      <Textarea
        value={content}
        onChange={(e) => onUpdate(id, { content: e.target.value })}
        placeholder="Type something..."
        className={cn(
          "w-full bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 p-0 text-base resize-none",
          fontWeight === 'bold' && 'font-bold',
          fontStyle === 'italic' && 'italic',
          `text-${textAlign}`
        )}
        rows={3}
      />
    </div>
  )
}
