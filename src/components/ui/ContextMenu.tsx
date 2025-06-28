"use client"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LayoutGrid, Image as ImageIcon, Type, Video } from "lucide-react"
import type { ElementType } from "@/lib/types"

interface ContextMenuProps {
  children: React.ReactNode
  onSelect: (type: ElementType) => void
}

export function ContextMenu({ children, onSelect }: ContextMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuLabel>Add Element</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => onSelect('text')}>
          <Type className="mr-2 h-4 w-4" />
          <span>Text</span>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onSelect('image')}>
          <ImageIcon className="mr-2 h-4 w-4" />
          <span>Image</span>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onSelect('video')}>
          <Video className="mr-2 h-4 w-4" />
          <span>Video</span>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onSelect('grid')}>
          <LayoutGrid className="mr-2 h-4 w-4" />
          <span>Columns</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
