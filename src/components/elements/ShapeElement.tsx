
"use client"

import type { Element } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Input } from "@/components/ui/input"
import { Settings2 } from "lucide-react"
import { useView } from "@/context/ViewContext"
import { useMemo } from "react"

interface ShapeElementProps {
  element: Element
  onUpdate: (id: string, newProps: Partial<Element>) => void
  canEdit?: boolean
}

export function ShapeElement({ element, onUpdate, canEdit }: ShapeElementProps) {
  const { id, type } = element
  const { viewMode } = useView();

  const effectiveStyle = useMemo(() => {
      const baseStyle = element.style || {};
      const overrideStyle = element.viewOverrides?.[viewMode]?.style || {};
      return { ...baseStyle, ...overrideStyle };
  }, [element.style, element.viewOverrides, viewMode]);

  const {
    strokeColor = "#000000",
    strokeWidth = 2,
    fillColor = "transparent",
  } = effectiveStyle

  const setStyle = (key: string, value: any) => {
    onUpdate(id, { style: { [key]: value } })
  }

  const renderShape = () => {
    const viewBoxSize = 100;
    
    switch (type) {
      case 'line':
        return <line x1="0" y1={viewBoxSize / 2} x2={viewBoxSize} y2={viewBoxSize / 2} stroke={strokeColor} strokeWidth={strokeWidth} />
      case 'arrow':
        const markerSize = Math.max(3, strokeWidth * 1.5);
        return (
          <g>
            <defs>
              <marker id={`arrowhead-${id}`} markerWidth={markerSize} markerHeight={markerSize * 0.7} refX="0" refY={markerSize * 0.35} orient="auto-start-reverse" fill={strokeColor}>
                <polygon points={`0 0, ${markerSize} ${markerSize * 0.35}, 0 ${markerSize * 0.7}`} />
              </marker>
            </defs>
            <line x1="0" y1={viewBoxSize / 2} x2={viewBoxSize} y2={viewBoxSize / 2} stroke={strokeColor} strokeWidth={strokeWidth} markerEnd={`url(#arrowhead-${id})`} />
          </g>
        )
      case 'square':
        return <rect x={strokeWidth / 2} y={strokeWidth / 2} width={viewBoxSize - strokeWidth} height={viewBoxSize - strokeWidth} stroke={strokeColor} strokeWidth={strokeWidth} fill={fillColor} />
      case 'circle':
        return <circle cx={viewBoxSize/2} cy={viewBoxSize/2} r={(viewBoxSize - strokeWidth) / 2} stroke={strokeColor} strokeWidth={strokeWidth} fill={fillColor} />
      default:
        return null
    }
  }

  const showFillControl = type === 'square' || type === 'circle';

  return (
    <div className="relative group/shape w-full h-full flex items-center justify-center">
      {canEdit && (
        <div 
            className="absolute top-0 right-0 -mt-8 hidden group-hover/shape:flex items-center gap-1 bg-card border rounded-lg p-1 shadow-sm z-30"
            onMouseDown={(e) => e.stopPropagation()}
        >
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <Settings2 className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" onMouseDown={(e) => e.stopPropagation()}>
              <div className="grid gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium leading-none">Shape Settings</h4>
                  <p className="text-sm text-muted-foreground">Customize shape appearance.</p>
                </div>
                <div className="grid gap-4">
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label className="text-xs">Stroke Color</Label>
                    <Input type="color" value={strokeColor} onChange={(e) => setStyle('strokeColor', e.target.value)} className="h-9 p-1 bg-card" />
                  </div>
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label className="text-xs">Stroke Width ({strokeWidth}px)</Label>
                    <Slider value={[strokeWidth]} min={0} max={20} step={1} onValueChange={(v) => setStyle('strokeWidth', v[0])} />
                  </div>
                  {showFillControl && (
                    <div className="grid grid-cols-1 items-center gap-2">
                      <Label className="text-xs">Fill Color</Label>
                      <Input type="color" value={fillColor} onChange={(e) => setStyle('fillColor', e.target.value)} className="h-9 p-1 bg-card" />
                    </div>
                  )}
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      )}
      <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ overflow: 'visible' }}>
        {renderShape()}
      </svg>
    </div>
  )
}
