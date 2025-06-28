import { Button } from "@/components/ui/button"
import type { Element } from "@/lib/types"
import { Minus, Plus, Trash2 } from "lucide-react"

interface GridElementProps {
  element: Element
  onUpdate: (id: string, newProps: Partial<Element>) => void
  onDelete: (id: string) => void
}

export function GridElement({ element, onUpdate, onDelete }: GridElementProps) {
  const { id, columns = 2 } = element

  const handleColumnCountChange = (change: number) => {
    const newColumns = Math.max(1, Math.min(4, columns + change))
    onUpdate(id, { columns: newColumns })
  }

  return (
    <div className="relative group/grid p-1 w-full h-full">
      <div 
        className="absolute top-0 right-0 -mt-8 hidden group-hover/grid:flex items-center gap-1 bg-card border rounded-lg p-1 shadow-sm z-10"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <span className="text-xs text-muted-foreground px-2">Columns</span>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleColumnCountChange(-1)} disabled={columns <= 1}>
          <Minus className="h-4 w-4" />
        </Button>
        <span className="w-4 text-center text-sm font-medium">{columns}</span>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleColumnCountChange(1)} disabled={columns >= 4}>
          <Plus className="h-4 w-4" />
        </Button>
        <div className="w-px h-5 bg-border mx-1" />
        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => onDelete(id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <div className="grid gap-4 w-full h-full" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: columns }).map((_, i) => (
          <div key={i} className="bg-muted min-h-[150px] rounded-lg border border-dashed flex items-center justify-center p-4">
            <p className="text-muted-foreground text-sm text-center">Column {i + 1}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
