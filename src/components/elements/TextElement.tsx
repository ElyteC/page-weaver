import { cn } from "@/lib/utils"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import type { Element } from "@/lib/types"
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, CaseSensitive } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover"
import { Label } from "../ui/label"
import { Slider } from "../ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { fontOptions } from "@/lib/fonts"
import { Input } from "../ui/input"

interface TextElementProps {
  element: Element
  onUpdate: (id: string, newProps: Partial<Element>) => void
  canEdit?: boolean
}

export function TextElement({ element, onUpdate, canEdit }: TextElementProps) {
  const { id, content = '', style = {} } = element
  const { 
    fontWeight = 'normal', 
    fontStyle = 'normal', 
    textAlign = 'left',
    fontFamily = 'font-body',
    fontSize = 16,
    color,
  } = style

  const toggleStyle = (key: 'fontWeight' | 'fontStyle', value: 'bold' | 'italic', defaultValue: 'normal') => {
    onUpdate(id, { style: { ...style, [key]: style[key] === value ? defaultValue : value } })
  }

  const setAlign = (align: 'left' | 'center' | 'right') => {
    onUpdate(id, { style: { ...style, textAlign: align } })
  }

  const setStyle = (key: string, value: any) => {
    onUpdate(id, { style: { ...style, [key]: value } })
  }

  return (
    <div className="relative group/text w-full h-full">
       {canEdit && (
        <div 
          className="absolute bottom-0 right-0 translate-y-full mt-2 hidden group-hover/text:flex items-center gap-1 bg-card border rounded-lg p-1 shadow-sm z-30"
          onMouseDown={(e) => e.stopPropagation()}
        >
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <CaseSensitive className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" onMouseDown={(e) => e.stopPropagation()}>
               <div className="grid gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium leading-none">Font</h4>
                  <p className="text-sm text-muted-foreground">Adjust font settings.</p>
                </div>
                <div className="grid gap-4">
                   <div className="grid gap-2">
                    <Label>Font Family</Label>
                    <Select
                      value={fontFamily}
                      onValueChange={(value) => setStyle('fontFamily', value)}
                    >
                      <SelectTrigger className="h-8">
                        <SelectValue placeholder="Select a font" />
                      </SelectTrigger>
                      <SelectContent>
                        {fontOptions.map(font => (
                          <SelectItem key={font.value} value={font.value}>
                            {font.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Font Size ({fontSize}px)</Label>
                    <Slider 
                      value={[fontSize]} 
                      onValueChange={(v) => setStyle('fontSize', v[0])} 
                      min={8} max={72} step={1} 
                    />
                  </div>
                   <div className="grid gap-2">
                    <Label>Color</Label>
                    <Input
                        type="color"
                        value={color || '#000000'}
                        onChange={(e) => setStyle('color', e.target.value)}
                        className="h-8 p-1 bg-card"
                    />
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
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
        </div>
      )}
      <Textarea
        value={content}
        onChange={(e) => onUpdate(id, { content: e.target.value })}
        placeholder="Type something..."
        readOnly={!canEdit}
        className={cn(
          "w-full h-full bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 p-2 resize-none",
          fontFamily,
          !canEdit && "cursor-default"
        )}
        style={{
          fontSize: `${fontSize}px`,
          fontWeight: fontWeight,
          fontStyle: fontStyle,
          textAlign: textAlign,
          color: color,
        }}
      />
    </div>
  )
}
