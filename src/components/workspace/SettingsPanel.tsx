"use client"

import { useContext } from 'react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { ThemeContext } from '@/context/ThemeContext'
import { Separator } from '@/components/ui/separator'

interface SettingsPanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function SettingsPanel({ open, onOpenChange }: SettingsPanelProps) {
  const context = useContext(ThemeContext)

  if (!context) {
    throw new Error("SettingsPanel must be used within a ThemeProvider")
  }

  const { theme, setTheme } = context

  const handleColorChange = (key: 'headerBg' | 'footerBg' | 'blockBg', value: string) => {
    setTheme(prev => ({ ...prev, [key]: value }))
  }

  const handleOpacityChange = (value: number[]) => {
    setTheme(prev => ({ ...prev, pageOpacity: value[0] }))
  }

  const handleSkinUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setTheme(prev => ({ ...prev, pageSkin: e.target?.result as string }))
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[350px] sm:w-[400px]">
        <SheetHeader>
          <SheetTitle>Global Styles</SheetTitle>
          <SheetDescription>
            Customize the look and feel of your page. Colors should be in HSL format (e.g., `hsl(210 40% 98%)`).
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-6 py-6">
          <div className="grid grid-cols-1 gap-4">
            <h4 className="font-semibold">Colors</h4>
            <div className="grid grid-cols-1 items-center gap-2">
              <Label htmlFor="header-bg">Header Background</Label>
              <Input
                id="header-bg"
                value={theme.headerBg}
                onChange={(e) => handleColorChange('headerBg', e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 items-center gap-2">
              <Label htmlFor="footer-bg">Footer Background</Label>
              <Input
                id="footer-bg"
                value={theme.footerBg}
                onChange={(e) => handleColorChange('footerBg', e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 items-center gap-2">
              <Label htmlFor="block-bg">Block Background</Label>
              <Input
                id="block-bg"
                value={theme.blockBg}
                onChange={(e) => handleColorChange('blockBg', e.target.value)}
              />
            </div>
          </div>
          <Separator />
          <div className="grid grid-cols-1 gap-4">
            <h4 className="font-semibold">Page Skin & Opacity</h4>
            <div className="grid grid-cols-1 items-center gap-2">
                <Label htmlFor="skin-upload">Upload Skin</Label>
                <Input id="skin-upload" type="file" accept="image/*" onChange={handleSkinUpload} />
                {theme.pageSkin && <Button variant="outline" size="sm" onClick={() => setTheme(t => ({...t, pageSkin: null}))}>Remove Skin</Button>}
            </div>
            <div className="grid grid-cols-1 items-center gap-2">
              <Label htmlFor="opacity-slider">Page Opacity</Label>
              <Slider
                id="opacity-slider"
                defaultValue={[theme.pageOpacity]}
                min={0.1}
                max={1}
                step={0.05}
                onValueChange={handleOpacityChange}
              />
              <span className="text-sm text-muted-foreground text-center">{Math.round(theme.pageOpacity * 100)}%</span>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
