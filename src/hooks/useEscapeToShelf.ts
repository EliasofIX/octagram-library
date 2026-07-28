import { useEffect } from 'react'
import { useLibrary } from '../state/LibraryContext'

export function useEscapeToShelf() {
  const { mode, closeToShelf } = useLibrary()

  useEffect(() => {
    if (mode === 'shelf') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeToShelf()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mode, closeToShelf])
}
