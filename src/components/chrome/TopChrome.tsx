import { useState } from 'react'
import { useLibrary } from '../../state/LibraryContext'
import { Octagram } from './Octagram'

function OctagramButton({
  spinning,
  onClick,
  onSpinEnd,
}: {
  spinning: boolean
  onClick: () => void
  onSpinEnd: () => void
}) {
  return (
    <button
      type="button"
      className="chrome-btn octagram-btn"
      aria-label="Octagram Library"
      onClick={onClick}
    >
      <Octagram spinning={spinning} onSpinEnd={onSpinEnd} />
    </button>
  )
}

function DownloadButton({ href, filename }: { href: string; filename: string }) {
  return (
    <a
      className="chrome-btn download-btn"
      href={href}
      download={filename}
      aria-label="Download EPUB"
      title="Download EPUB"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 4v10m0 0l-4-4m4 4l4-4M6 18h12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  )
}

export function AppChrome() {
  const { mode, selectedBook } = useLibrary()
  const [spinning, setSpinning] = useState(false)
  const showDownload = (mode === 'inspect' || mode === 'reader') && selectedBook

  return (
    <header className="top-chrome">
      <OctagramButton
        spinning={spinning}
        onClick={() => setSpinning(true)}
        onSpinEnd={() => setSpinning(false)}
      />
      {showDownload && selectedBook && (
        <DownloadButton
          href={selectedBook.epubPath}
          filename={`${selectedBook.slug}.epub`}
        />
      )}
    </header>
  )
}
