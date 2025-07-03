"use client"

import { createContext, useContext } from 'react';

interface UndoRedoContextProps {
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export const UndoRedoContext = createContext<UndoRedoContextProps>({
  undo: () => {},
  redo: () => {},
  canUndo: false,
  canRedo: false,
});

export const useUndoRedo = () => {
  const context = useContext(UndoRedoContext);
  if (context === undefined) {
    // This hook might be used in components that are rendered when no provider is available (e.g. public pages)
    // so we return the default value instead of throwing an error.
    return {
      undo: () => {},
      redo: () => {},
      canUndo: false,
      canRedo: false,
    }
  }
  return context;
};
