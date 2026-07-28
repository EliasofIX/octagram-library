import { LibraryProvider, useLibrary } from './state/LibraryContext'
import { useEscapeToShelf } from './hooks/useEscapeToShelf'
import { AppChrome } from './components/chrome/TopChrome'
import { BookshelfScene } from './components/shelf/BookshelfScene'
import { InspectOverlay } from './components/inspect/InspectOverlay'
import { ReaderOverlay } from './components/reader/ReaderOverlay'
import './styles/global.css'

function ShelfFooter() {
  const { mode } = useLibrary()
  if (mode !== 'shelf') return null
  return <p className="shelf-footer">The Octagram Library v0.1</p>
}

function Shell() {
  useEscapeToShelf()

  return (
    <div className="app-shell">
      <BookshelfScene />
      <AppChrome />
      <ShelfFooter />
      <InspectOverlay />
      <ReaderOverlay />
    </div>
  )
}

export default function App() {
  return (
    <LibraryProvider>
      <Shell />
    </LibraryProvider>
  )
}
