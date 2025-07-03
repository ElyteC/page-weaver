
"use client"

import { useAuth } from "@/context/AuthContext"
import { usePageData } from "@/context/PageDataContext"
import BlockComponent from "./Block"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"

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
  
  if (!isReady || !blocks) {
      return (
        <div className="flex items-center justify-center py-10">
          <p className="text-muted-foreground">Loading Editor...</p>
        </div>
      )
  }

  return (
      <div className="w-full h-auto" onClick={clearSelection}>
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
  )
}
