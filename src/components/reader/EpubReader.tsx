import { useEffect, useRef } from 'react'
import ePub from 'epubjs'

type Props = {
  url: string
}

export function EpubReader({ url }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = hostRef.current
    if (!el) return

    const book = ePub(url)
    const rendition = book.renderTo(el, {
      width: '100%',
      height: '100%',
      flow: 'paginated',
      allowScriptedContent: true,
    })

    const applySpread = () => {
      const wide = window.innerWidth >= 900
      rendition.spread(wide ? 'always' : 'none')
    }

    applySpread()
    rendition.display()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') rendition.next()
      if (e.key === 'ArrowLeft') rendition.prev()
    }

    const onClick = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const x = e.clientX - rect.left
      if (x < rect.width * 0.35) rendition.prev()
      else if (x > rect.width * 0.65) rendition.next()
    }

    const onResize = () => {
      applySpread()
      rendition.resize(el.clientWidth, el.clientHeight)
    }

    window.addEventListener('keydown', onKey)
    el.addEventListener('click', onClick)
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('keydown', onKey)
      el.removeEventListener('click', onClick)
      window.removeEventListener('resize', onResize)
      book.destroy()
    }
  }, [url])

  return <div className="epub-host" ref={hostRef} />
}
