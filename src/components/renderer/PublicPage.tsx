
"use client"

import type { Block as BlockType } from "@/lib/types"
import { usePathname } from "next/navigation"
import { useState, useEffect, useCallback } from "react"
import PublicBlock from "./PublicBlock"

export default function PublicPage() {
  const [blocks, setBlocks] = useState<BlockType[]>([])
  const [isClient, setIsClient] = useState(false)
  const pathname = usePathname()

  const getStorageKey = useCallback(() => {
    // This key must match the logic in Workspace.tsx
    let key = pathname || '/';
    if (key.startsWith('/editor')) {
      key = key.substring(7) || '/';
    }
    return `page-weaver-data-${key}`;
  }, [pathname]);

  useEffect(() => {
    setIsClient(true);
    try {
      const storageKey = getStorageKey();
      const oldStorageKey = storageKey.replace('page-weaver-data-', 'page-weaver-blocks-');
      
      const savedNewData = localStorage.getItem(storageKey);
      const savedOldData = localStorage.getItem(oldStorageKey);

      if (savedNewData) {
        const data = JSON.parse(savedNewData);
        if (data.blocks) { // New format
            setBlocks(data.blocks);
        } else { // Should not happen if new key is used, but for safety
            setBlocks([]);
        }
      } else if (savedOldData) {
        // Handle migration from old format
        setBlocks(JSON.parse(savedOldData));
      } else {
        setBlocks([]);
      }
    } catch (error) {
      console.error("Failed to load or parse blocks from localStorage for public page.", error);
      setBlocks([]);
    }
  }, [pathname, getStorageKey]);

  if (!isClient) {
    // You can return a loading skeleton here if you want
    return <div className="container text-center py-10 text-muted-foreground">Loading page...</div>;
  }

  if (blocks.length === 0) {
    return (
        <div className="container py-20 text-center">
            <h1 className="text-2xl font-bold mb-4">Welcome to Page Weaver</h1>
            <p className="text-muted-foreground">This page hasn't been designed yet. Log in to start building!</p>
        </div>
    )
  }

  return (
    <div className="w-full">
      {blocks.map((block) => (
        <PublicBlock key={block.id} block={block} />
      ))}
    </div>
  )
}
