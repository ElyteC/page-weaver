"use client"

import { useState, useCallback } from 'react'

export const useHistory = <T>(initialState: T) => {
  const [history, setHistory] = useState<{
    past: T[],
    present: T,
    future: T[]
  }>({
    past: [],
    present: initialState,
    future: []
  })

  const canUndo = history.past.length > 0
  const canRedo = history.future.length > 0

  const undo = useCallback(() => {
    if (!canUndo) return

    setHistory(currentHistory => {
      const newFuture = [currentHistory.present, ...currentHistory.future]
      const [newPresent] = currentHistory.past.slice(-1)
      const newPast = currentHistory.past.slice(0, -1)
      return {
        past: newPast,
        present: newPresent,
        future: newFuture
      }
    })
  }, [canUndo])

  const redo = useCallback(() => {
    if (!canRedo) return

    setHistory(currentHistory => {
      const newPast = [...currentHistory.past, currentHistory.present]
      const [newPresent] = currentHistory.future
      const newFuture = currentHistory.future.slice(1)
      return {
        past: newPast,
        present: newPresent,
        future: newFuture
      }
    })
  }, [canRedo])

  const set = useCallback((newState: T | ((currentState: T) => T)) => {
    setHistory(currentHistory => {
      const newPresent = typeof newState === 'function' 
        ? (newState as (currentState: T) => T)(currentHistory.present) 
        : newState

      if (JSON.stringify(newPresent) === JSON.stringify(currentHistory.present)) {
        return currentHistory
      }

      const newPast = [...currentHistory.past, currentHistory.present]
      return {
        past: newPast,
        present: newPresent,
        future: []
      }
    })
  }, [])
  
  const reset = useCallback((newState: T) => {
    setHistory({
        past: [],
        present: newState,
        future: []
    })
  }, [])

  return {
    state: history.present,
    set,
    reset,
    undo,
    redo,
    canUndo,
    canRedo,
    history
  }
}
