
"use client"

import type { Element } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Minus, Plus, Settings2, Trash2 } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { isLargeDataUri, saveFile } from "@/lib/fileStorage"
import { useStoredFile } from "@/hooks/useStoredFile"
import { useView } from "@/context/ViewContext"
import { useMemo } from "react"

interface GridElementProps {
  element: Element
  onUpdate: (id: string, newProps: Partial<Element>) => void
  canEdit?: boolean
}

export function GridElement({ element, onUpdate, canEdit }: GridElementProps) {
  const { id, columns = 2, style = {} } = element
  const { viewMode } = useView();

  const effectiveStyle = useMemo(() => {
      const baseStyle = element.style || {};
      const overrideStyle = element.viewOverrides?.[viewMode]?.style || {};
      return { ...baseStyle, ...overrideStyle };
  }, [element.style, element.viewOverrides, viewMode]);

  const {
    gridBgImage = null,
    gridBgColor = "transparent",
    gridBgOpacity = 1,
    gridColumnGap = 16,
    gridColumnBorderColor = "hsl(var(--border))",
    gridColumnBorderWidth = 1,
    gridColumnBorderStyle = 'dashed',
  } = effectiveStyle

  const storedGridBgImage = useStoredFile(gridBgImage);

  const handleColumnCountChange = (change: number) => {
    const newColumns = Math.max(1, Math.min(4, columns + change))
    onUpdate(id, { columns: newColumns })
  }

  const setStyle = (key: string, value: any) => {
    onUpdate(id, { style: { ...effectiveStyle, [key]: value } })
  }

  const handleBgImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const result = e.target?.result as string;
        if (isLargeDataUri(result)) {
            const dbKey = await saveFile(result);
            setStyle('gridBgImage', dbKey);
        } else {
            setStyle('gridBgImage', result);
        }
      }
      reader.readAsDataURL(file);
    }
  }
  
  const removeBgImage = async () => {
    setStyle('gridBgImage', null);
  }

  return (
    <div className="relative group/grid w-full h-full flex flex-col" onMouseDown={(e) => e.stopPropagation()}>
       <div className="absolute inset-0 z-[-1] rounded-lg bg-cover bg-center"
         style={{ 
            backgroundImage: storedGridBgImage ? `url(${storedGridBgImage})` : 'none',
            backgroundColor: gridBgColor || 'transparent',
            opacity: gridBgOpacity,
         }}
       />
      {canEdit && (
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

          <div className="w-px h-5 bg-border mx-1" />

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <Settings2 className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" onMouseDown={(e) => e.stopPropagation()}>
              <div className="grid gap-4">
                <div className="space-y-2">
                    <h4 className="font-medium leading-none">Grid Settings</h4>
                    <p className="text-sm text-muted-foreground">Customize grid appearance.</p>
                </div>
                <div className="grid gap-4">
                    <Label className="font-semibold text-sm">Background</Label>
                    <div className="grid grid-cols-1 items-center gap-2">
                        <Label className="text-xs">Color</Label>
                        <Input type="color" value={gridBgColor || '#000000'} onChange={(e) => setStyle('gridBgColor', e.target.value)} className="h-9 p-1 bg-card" />
                    </div>
                    <div className="grid grid-cols-1 items-center gap-2">
                        <Label className="text-xs">Opacity ({Math.round(gridBgOpacity*100)}%)</Label>
                        <Slider value={[gridBgOpacity]} min={0} max={1} step={0.05} onValueChange={(v) => setStyle('gridBgOpacity', v[0])} />
                    </div>
                    <div className="grid grid-cols-1 items-center gap-2">
                        <Label className="text-xs">Image</Label>
                        <Input type="file" accept="image/*" className="h-9 text-xs" onChange={handleBgImageUpload} />
                        {gridBgImage && <Button variant="outline" size="sm" onClick={removeBgImage}><Trash2 className="mr-2 h-4 w-4"/>Remove</Button>}
                    </div>

                    <Label className="font-semibold pt-2 text-sm">Columns</Label>
                    <div className="grid grid-cols-1 items-center gap-2">
                        <Label className="text-xs">Spacing ({gridColumnGap}px)</Label>
                        <Slider value={[gridColumnGap]} min={0} max={64} step={1} onValueChange={(v) => setStyle('gridColumnGap', v[0])} />
                    </div>
                     <div className="grid grid-cols-1 items-center gap-2">
                        <Label className="text-xs">Border Style</Label>
                        <Select value={gridColumnBorderStyle} onValueChange={(v) => setStyle('gridColumnBorderStyle', v)}>
                          <SelectTrigger className="h-9">
                            <SelectValue placeholder="Select style" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="solid">Solid</SelectItem>
                            <SelectItem value="dashed">Dashed</SelectItem>
                          </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-1 items-center gap-2">
                        <Label className="text-xs">Border Color</Label>
                        <Input type="color" value={gridColumnBorderColor || '#000000'} onChange={(e) => setStyle('gridColumnBorderColor', e.target.value)} className="h-9 p-1 bg-card" />
                    </div>
                    <div className="grid grid-cols-1 items-center gap-2">
                        <Label className="text-xs">Border Width ({gridColumnBorderWidth}px)</Label>
                        <Slider value={[gridColumnBorderWidth]} min={0} max={10} step={1} onValueChange={(v) => setStyle('gridColumnBorderWidth', v[0])} />
                    </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      )}
      <div className="grid w-full h-full flex-grow" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: `${gridColumnGap}px` }}>
        {Array.from({ length: columns }).map((_, i) => (
          <div 
            key={i} 
            className={cn(
              "min-h-[100px] rounded-lg flex items-center justify-center",
              gridColumnBorderStyle === 'dashed' ? 'border-dashed' : 'border-solid'
            )}
            style={{
              borderColor: gridColumnBorderColor,
              borderWidth: `${gridColumnBorderWidth}px`,
            }}
          >
          </div>
        ))}
      </div>
    </div>
  )
}
