import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import type { Element } from "@/lib/types"
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic } from "lucide-react"
import { Label } from "../ui/label"
import { Slider } from "../ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Input } from "../ui/input"
import { Separator } from "../ui/separator"
import { useFonts } from "@/context/FontContext"
import React, { useEffect, useRef } from "react"

interface TextElementProps {
  element: Element
  onUpdate: (id: string, newProps: Partial<Element>) => void
  canEdit?: boolean
}

export function TextElement({ element, onUpdate, canEdit }: TextElementProps) {
  const { id, content = '', style = {} } = element
  const fontContext = useFonts()
  const editorRef = useRef<HTMLDivElement>(null)

  if (!fontContext) return null;
  const { fonts } = fontContext;

  const { 
    textAlign = 'left',
    fontSize = 16,
  } = style
  
  // Use a ref to prevent re-rendering on content change from input event
  const contentRef = useRef(content);
  useEffect(() => {
    contentRef.current = content;
    if (editorRef.current && editorRef.current.innerHTML !== content) {
        editorRef.current.innerHTML = content;
    }
  }, [content]);

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    const newContent = e.currentTarget.innerHTML;
    if (contentRef.current !== newContent) {
      onUpdate(id, { content: newContent });
    }
  }

  const applyCommand = (command: string, value?: string) => {
    if (!canEdit || !editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
    // After executing command, we need to update the state
    const newContent = editorRef.current.innerHTML;
    if (contentRef.current !== newContent) {
        onUpdate(id, { content: newContent });
    }
  }
  
  const handleFontChange = (fontFamily: string) => {
    applyCommand('fontName', fontFamily);
  }

  const setAlign = (align: 'left' | 'center' | 'right') => {
    onUpdate(id, { style: { ...style, textAlign: align } })
  }

  const setStyle = (key: string, value: any) => {
    onUpdate(id, { style: { ...style, [key]: value } })
  }

  return (
    <div className="relative group/text w-full h-full flex flex-col">
       {canEdit && (
        <div 
          className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full mt-2 hidden group-hover/text:flex items-center gap-1 bg-card border rounded-lg p-2 shadow-sm z-30 w-auto"
          onMouseDown={(e) => e.stopPropagation()}
        >
            <div className="flex flex-col gap-2 items-center">
                <Label className="text-xs">Font</Label>
                <Select
                    onValueChange={handleFontChange}
                >
                    <SelectTrigger className="h-8 w-32">
                        <SelectValue placeholder="Select a font" />
                    </SelectTrigger>
                    <SelectContent>
                        {fonts.filter(Boolean).map(font => (
                            <SelectItem key={font.value} value={font.family} style={{fontFamily: font.family}} className={!font.isCustom ? font.className : ''}>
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
                    defaultValue={'#000000'}
                    onChange={(e) => applyCommand('foreColor', e.target.value)}
                    className="h-8 w-10 p-1 bg-card"
                />
            </div>
            
            <Separator orientation="vertical" className="h-10 mx-2"/>

            <div className="flex flex-col gap-2 items-center">
                <Label className="text-xs">Style</Label>
                <div className="flex">
                    <Button variant='ghost' size="icon" className="h-8 w-8" onMouseDown={(e) => { e.preventDefault(); applyCommand('bold'); }}>
                        <Bold className="h-4 w-4" />
                    </Button>
                    <Button variant='ghost' size="icon" className="h-8 w-8" onMouseDown={(e) => { e.preventDefault(); applyCommand('italic'); }}>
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
      <div
        ref={editorRef}
        contentEditable={canEdit}
        onInput={handleInput}
        dangerouslySetInnerHTML={{ __html: content }}
        data-placeholder="Type something..."
        className={cn(
          "w-full h-full bg-transparent p-2 outline-none focus:ring-0 focus:ring-offset-0 empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground",
          !canEdit && "cursor-default"
        )}
        style={{
          fontSize: `${fontSize}px`,
          textAlign: textAlign,
        }}
      />
    </div>
  )
}
