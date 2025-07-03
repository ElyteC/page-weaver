
"use client"

import { useAuth } from "@/context/AuthContext"
import { usePageData } from "@/context/PageDataContext"
import BlockComponent from "./Block"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"
import { useView } from "@/context/ViewContext"
import { cn } from "@/lib/utils"

export default function Workspace() {
  const { 
      blocks,
      addBlock,
      cloneBlock,
      deleteBlock,
      updateBlock,
      updateBlockElements,
      generateId,
      clipboard,
      copySelection,
      pasteSelection,
      selectedElementIds,
      selectElement,
      clearSelection,
      setSelectedElementIds,
      handleDragStart,
      handleGroupDrag,
      handleDragEnd,
      isSelectionGrouped,
      groupSelection,
      ungroupSelection,
      deleteSelection,
  } = usePageData();
  const { isAuthenticated, isReady } = useAuth();
  const { viewMode } = useView();
  
  if (!isReady || !blocks) {
      return (
        <div className="flex items-center justify-center py-10">
          <p className="text-muted-foreground">Loading Editor...</p>
        </div>
      )
  }

  const viewWidths = {
    desktop: '100%',
    tablet: '768px',
    mobile: '375px'
  };

  return (
    <div className={cn(
        "w-full h-auto",
        viewMode !== 'desktop' ? 'p-4 sm:p-8 bg-muted' : 'p-0'
    )}>
      <div 
        className="w-full h-auto mx-auto transition-all duration-300 ease-in-out overflow-y-auto bg-background"
        style={{ maxWidth: viewWidths[viewMode] }}
      >
        <div className={cn(viewMode !== 'desktop' && 'shadow-2xl')}>
            {blocks.map((block) => (
            <BlockComponent
                key={block.id}
                block={block}
                onClone={cloneBlock}
                onDelete={deleteBlock}
                onUpdate={updateBlock}
                onUpdateElements={updateBlockElements}
                generateId={generateId}
                isAuthenticated={isAuthenticated}
                clipboard={clipboard}
                copySelection={copySelection}
                pasteSelection={pasteSelection}
                selectedElementIds={selectedElementIds}
                selectElement={selectElement}
                clearSelection={clearSelection}
                setSelectedElementIds={setSelectedElementIds}
                onDragStart={handleDragStart}
                onGroupDrag={handleGroupDrag}
                onDragEnd={handleDragEnd}
                isSelectionGrouped={isSelectionGrouped}
                groupSelection={groupSelection}
                ungroupSelection={ungroupSelection}
                deleteSelection={deleteSelection}
            />
            ))}
            <div className="flex justify-center my-8">
            <Button onClick={addBlock} variant="outline" className="py-6 px-8 rounded-full border-dashed border-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-solid">
                <PlusCircle className="mr-2 h-5 w-5" />
                Add New Block
            </Button>
            </div>
        </div>
      </div>
    </div>
  )
}
