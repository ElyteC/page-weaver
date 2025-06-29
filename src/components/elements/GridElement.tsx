import { Button } from "@/components/ui/button"
import type { Element } from "@/lib/types"
import { Minus, Plus } from "lucide-react"

interface GridElementProps {
  element: Element
  onUpdate: (id: string, newProps: Partial<Element>) => void
}

export function GridElement({ element, onUpdate }: GridElementProps) {
  const { id, columns = 2 } = element

  const handleColumnCountChange = (change: number) => {
    const newColumns = Math.max(1, Math.min(4, columns + change))
    onUpdate(id, { columns: newColumns })
  }

  return (
    <div className="relative group/grid w-full h-full p-4 flex flex-col gap-2">
       <div 
        className="absolute top-0 right-0 -mt-8 hidden group-hover/grid:flex items-center gap-1 bg-card border rounded-lg p-1 shadow-sm z-30"
      >
        <span className="text-xs text-muted-foreground px-2">Columns</span>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleColumnCountChange(-1)} disabled={columns <= 1}>
          <Minus className="h-4 w-4" />
        </Button>
        <span className="w-4 text-center text-sm font-medium">{columns}</span>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleColumnCountChange(1)} disabled={columns >= 4}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <div className="grid gap-4 w-full h-full" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: columns }).map((_, i) => (
          <div key={i} className="bg-muted min-h-[100px] rounded-lg border border-dashed flex items-center justify-center p-4">
            <p className="text-muted-foreground text-sm text-center">Column {i + 1}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
