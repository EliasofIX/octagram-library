import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AppMode, BookRecord, BooksManifest } from '../types/book'

type LibraryContextValue = {
  mode: AppMode
  books: BookRecord[]
  selectedSlug: string | null
  selectedBook: BookRecord | null
  loading: boolean
  selectBook: (slug: string) => void
  openReader: () => void
  closeToShelf: () => void
}

const LibraryContext = createContext<LibraryContextValue | null>(null)

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [books, setBooks] = useState<BookRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState<AppMode>('shelf')
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch('/books-manifest.json')
      .then((r) => r.json())
      .then((data: BooksManifest) => {
        if (!cancelled) setBooks(data.books ?? [])
      })
      .catch((err) => console.error('Failed to load books manifest', err))
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const selectBook = useCallback((slug: string) => {
    setSelectedSlug(slug)
    setMode('inspect')
  }, [])

  const openReader = useCallback(() => {
    setMode((m) => (m === 'inspect' ? 'reader' : m))
  }, [])

  const closeToShelf = useCallback(() => {
    setMode('shelf')
    setSelectedSlug(null)
  }, [])

  const selectedBook = useMemo(
    () => books.find((b) => b.slug === selectedSlug) ?? null,
    [books, selectedSlug],
  )

  useEffect(() => {
    if (!import.meta.env.DEV) return
    ;(window as unknown as { __octagram?: object }).__octagram = {
      selectBook,
      openReader,
      closeToShelf,
    }
  }, [selectBook, openReader, closeToShelf])

  const value = useMemo(
    () => ({
      mode,
      books,
      selectedSlug,
      selectedBook,
      loading,
      selectBook,
      openReader,
      closeToShelf,
    }),
    [
      mode,
      books,
      selectedSlug,
      selectedBook,
      loading,
      selectBook,
      openReader,
      closeToShelf,
    ],
  )

  return (
    <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
  )
}

export function useLibrary() {
  const ctx = useContext(LibraryContext)
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider')
  return ctx
}
