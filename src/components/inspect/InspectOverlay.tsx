import { useEffect, useState } from 'react'
import { marked } from 'marked'
import { useLibrary } from '../../state/LibraryContext'
import { InspectBook } from './InspectBook'

export function InspectOverlay() {
  const { mode, selectedBook, closeToShelf } = useLibrary()
  const [html, setHtml] = useState('')

  useEffect(() => {
    if (!selectedBook?.descriptionPath) {
      setHtml('')
      return
    }
    let cancelled = false
    fetch(selectedBook.descriptionPath)
      .then((r) => r.text())
      .then(async (md) => {
        const rendered = await marked.parse(md)
        if (!cancelled) setHtml(rendered)
      })
      .catch(() => {
        if (!cancelled) setHtml('<p>Description unavailable.</p>')
      })
    return () => {
      cancelled = true
    }
  }, [selectedBook])

  if (mode !== 'inspect' || !selectedBook) return null

  return (
    <div
      className="overlay-root"
      role="dialog"
      aria-label={`Inspect ${selectedBook.title}`}
    >
      <button
        type="button"
        className="overlay-backdrop"
        aria-label="Close"
        onClick={closeToShelf}
      />
      <div className="inspect-panel" onClick={(e) => e.stopPropagation()}>
        <InspectBook book={selectedBook} />
        <article
          className="inspect-description"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  )
}
