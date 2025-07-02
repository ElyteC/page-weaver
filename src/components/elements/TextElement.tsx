import { cn } from "@/lib/utils"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import type { Element } from "@/lib/types"
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic } from "lucide-react"
import { Label } from "../ui/label"
import { Slider } from "../ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Input } from "../ui/input"
import { Separator } from "../ui/separator"
import { useFonts } from "@/context/FontContext"

interface TextElementProps {
  element: Element
  onUpdate: (id: string, newProps: Partial<Element>) => void
  canEdit?: boolean
}

export function TextElement({ element, onUpdate, canEdit }: TextElementProps) {
  const { id, content = '', style = {} } = element
  const { fonts } = useFonts();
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

  const selectedFont = fonts.find(f => f.value === fontFamily);
  const isCustomFont = selectedFont?.isCustom;

  return (
    <div className="relative group/text w-full h-full">
       {canEdit && (
        <div 
          className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full mt-2 hidden group-hover/text:flex items-center gap-1 bg-card border rounded-lg p-2 shadow-sm z-30 w-auto"
          onMouseDown={(e) => e.stopPropagation()}
        >
            <div className="flex flex-col gap-2 items-center">
                <Label className="text-xs">Font</Label>
                <Select
                    value={fontFamily}
                    onValueChange={(value) => onUpdate(id, { style: { ...style, fontFamily: value }})}
                >
                    <SelectTrigger className="h-8 w-32">
                        <SelectValue placeholder="Select a font" />
                    </SelectTrigger>
                    <SelectContent>
                        {fonts.map(font => (
                            <SelectItem key={font.value} value={font.value} style={{fontFamily: font.isCustom ? font.value : 'inherit'}} className={!font.isCustom ? font.value : ''}>
                                {font.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            <div className="flex flex-col gap-2 items-center">
                <Label className="text-xs">Size</Label>
                <div className="flex items-center">
                    <Slider 
                        value={[fontSize]} 
                        onValueChange={(v) => setStyle('fontSize', v[0])} 
                        min={8} max={72} step={1} 
                        className="w-24"
                    />
                    <span className="text-xs w-8 text-center">{fontSize}px</span>
                </div>
            </div>
             <div className="flex flex-col gap-2 items-center">
                <Label className="text-xs">Color</Label>
                <Input
                    type="color"
                    value={color || '#000000'}
                    onChange={(e) => setStyle('color', e.target.value)}
                    className="h-8 w-10 p-1 bg-card"
                />
            </div>
            
            <Separator orientation="vertical" className="h-10 mx-2"/>

            <div className="flex flex-col gap-2 items-center">
                <Label className="text-xs">Style</Label>
                <div className="flex">
                    <Button variant={fontWeight === 'bold' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => toggleStyle('fontWeight', 'bold', 'normal')}>
                        <Bold className="h-4 w-4" />
                    </Button>
                    <Button variant={fontStyle === 'italic' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => toggleStyle('fontStyle', 'italic', 'normal')}>
                        <Italic className="h-4 w-4" />
                    </Button>
                </div>
            </div>
          
            <Separator orientation="vertical" className="h-10 mx-2"/>

            <div className="flex flex-col gap-2 items-center">
                <Label className="text-xs">Align</Label>
                <div className="flex">
                    <Button variant={textAlign === 'left' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setAlign('left')}>
                        <AlignLeft className="h-4 w-4" />
                    </Button>
                    <Button variant={textAlign === 'center' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setAlign('center')}>
                        <AlignCenter className="h-4 w-4" />
                    </Button>
                    <Button variant={textAlign === 'right' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setAlign('right')}>
                        <AlignRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </div>
      )}
      <Textarea
        value={content}
        onChange={(e) => onUpdate(id, { content: e.target.value })}
        placeholder="Type something..."
        readOnly={!canEdit}
        className={cn(
          "w-full h-full bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 p-2 resize-none",
          !isCustomFont && fontFamily,
          !canEdit && "cursor-default"
        )}
        style={{
          fontSize: `${fontSize}px`,
          fontWeight: fontWeight,
          fontStyle: fontStyle,
          textAlign: textAlign,
          color: color,
          fontFamily: isCustomFont ? fontFamily : undefined
        }}
      />
    </div>
  )
}
