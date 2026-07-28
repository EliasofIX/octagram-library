import { useLibrary } from '../../state/LibraryContext'
import { EpubReader } from './EpubReader'

export function ReaderOverlay() {
  const { mode, selectedBook, closeToShelf } = useLibrary()

  if (mode !== 'reader' || !selectedBook) return null

  return (
    <div
      className="overlay-root"
      role="dialog"
      aria-label={`Reading ${selectedBook.title}`}
    >
      <button
        type="button"
        className="overlay-backdrop"
        aria-label="Close"
        onClick={closeToShelf}
      />
      <div className="reader-panel" onClick={(e) => e.stopPropagation()}>
        <EpubReader url={selectedBook.epubPath} />
      </div>
    </div>
  )
}
