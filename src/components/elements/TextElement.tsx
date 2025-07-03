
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
import React, { useEffect, useRef, useState } from "react"

interface TextElementProps {
  element: Element
  onUpdate: (id: string, newProps: Partial<Element>) => void
  canEdit?: boolean
}

export function TextElement({ element, onUpdate, canEdit }: TextElementProps) {
  const { id, content = '', style = {} } = element
  const fontContext = useFonts()
  const editorRef = useRef<HTMLDivElement>(null)

  // This ref tracks the content prop. We use it to avoid unnecessary re-renders
  // and to correctly manage the contentEditable div.
  const contentRef = useRef(content);
  
  useEffect(() => {
    contentRef.current = content;
    // Only update the DOM if the editor's content is different from the prop.
    // This prevents the cursor from jumping when the user is typing, but allows
    // external updates like undo/redo to work correctly.
    if (editorRef.current && editorRef.current.innerText !== content) {
        editorRef.current.innerText = content;
    }
  }, [content]);

  const [localFontSize, setLocalFontSize] = useState(style.fontSize || 16);
  useEffect(() => {
    setLocalFontSize(style.fontSize || 16);
  }, [style.fontSize]);


  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    const newContent = e.currentTarget.innerText;
    // Only call onUpdate if the content has actually changed from what we last knew.
    if (contentRef.current !== newContent) {
      onUpdate(id, { content: newContent });
    }
  }

  if (!fontContext) return null;
  const { fonts } = fontContext;

  const { 
    textAlign = 'left',
    fontSize = 16,
    fontFamily = 'Arial, sans-serif',
    fontWeight = 'normal',
    fontStyle = 'normal',
    color = '#000000',
  } = style
  
  const setStyle = (key: string, value: any) => {
    onUpdate(id, { style: { ...style, [key]: value } })
  }

  const toggleStyle = (styleKey: 'fontWeight' | 'fontStyle') => {
    let currentVal, normalVal, activeVal;
    if (styleKey === 'fontWeight') {
        currentVal = style.fontWeight;
        normalVal = 'normal';
        activeVal = 'bold';
    } else {
        currentVal = style.fontStyle;
        normalVal = 'normal';
        activeVal = 'italic';
    }
    setStyle(styleKey, currentVal === activeVal ? normalVal : activeVal);
  };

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
                    value={fontFamily}
                    onValueChange={(v) => setStyle('fontFamily', v)}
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
                        value={[localFontSize]} 
                        onValueChange={(v) => setLocalFontSize(v[0])} 
                        onValueCommit={(v) => setStyle('fontSize', v[0])}
                        min={8} max={72} step={1} 
                        className="w-24"
                    />
                    <span className="text-xs w-8 text-center">{localFontSize}px</span>
                </div>
            </div>
             <div className="flex flex-col gap-2 items-center">
                <Label className="text-xs">Color</Label>
                <Input
                    type="color"
                    value={color}
                    onChange={(e) => setStyle('color', e.target.value)}
                    className="h-8 w-10 p-1 bg-card"
                />
            </div>
            
            <Separator orientation="vertical" className="h-10 mx-2"/>

            <div className="flex flex-col gap-2 items-center">
                <Label className="text-xs">Style</Label>
                <div className="flex">
                    <Button variant={fontWeight === 'bold' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onMouseDown={(e) => { e.preventDefault(); toggleStyle('fontWeight'); }}>
                        <Bold className="h-4 w-4" />
                    </Button>
                    <Button variant={fontStyle === 'italic' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onMouseDown={(e) => { e.preventDefault(); toggleStyle('fontStyle'); }}>
                        <Italic className="h-4 w-4" />
                    </Button>
                </div>
            </div>
          
            <Separator orientation="vertical" className="h-10 mx-2"/>

            <div className="flex flex-col gap-2 items-center">
                <Label className="text-xs">Align</Label>
                <div className="flex">
                    <Button variant={textAlign === 'left' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setStyle('textAlign', 'left')}>
                        <AlignLeft className="h-4 w-4" />
                    </Button>
                    <Button variant={textAlign === 'center' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setStyle('textAlign', 'center')}>
                        <AlignCenter className="h-4 w-4" />
                    </Button>
                    <Button variant={textAlign === 'right' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setStyle('textAlign', 'right')}>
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
        onMouseDown={(e) => e.stopPropagation()}
        suppressContentEditableWarning={true}
        data-placeholder="Type something..."
        className={cn(
          "w-full h-full bg-transparent p-2 outline-none focus:ring-0 focus:ring-offset-0 empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground",
          !canEdit && "cursor-default"
        )}
        style={{
          fontFamily: fontFamily,
          fontSize: `${fontSize}px`,
          textAlign: textAlign,
          fontWeight: fontWeight,
          fontStyle: fontStyle,
          color: color,
        }}
      >
      </div>
    </div>
  )
}
