import { useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import { useLibrary } from '../../state/LibraryContext'
import type { BookRecord } from '../../types/book'
import { BOOKS_PER_LAYER } from '../../lib/layout'
import { WoodenBar } from './WoodenBar'
import { BookMesh, BOOK_WIDTH, BOOK_HEIGHT } from './BookMesh'

function ShelfLayerInline({
  books,
  layerIndex,
  onSelect,
}: {
  books: BookRecord[]
  layerIndex: number
  onSelect: (slug: string) => void
}) {
  const n = books.length
  const GAP = 0.05
  const SIDE_PAD = 0.45
  const rowWidth =
    Math.max(n, 1) * BOOK_WIDTH + Math.max(n - 1, 0) * GAP + SIDE_PAD * 2
  const barWidth = Math.max(rowWidth, 2.6)
  const yBase = layerIndex * (BOOK_HEIGHT + 0.42)
  const startX = n === 0 ? 0 : -((n - 1) * (BOOK_WIDTH + GAP)) / 2

  return (
    <group position={[0, yBase, 0]}>
      <WoodenBar width={barWidth} y={BOOK_HEIGHT / 2 + 0.07} />
      <WoodenBar width={barWidth} y={-BOOK_HEIGHT / 2 - 0.07} />
      {books.map((book, i) => (
        <BookMesh
          key={book.slug}
          book={book}
          position={[startX + i * (BOOK_WIDTH + GAP), 0, 0]}
          onSelect={() => onSelect(book.slug)}
        />
      ))}
    </group>
  )
}

function ShelfContents({
  books,
  mode,
  onSelect,
}: {
  books: BookRecord[]
  mode: string
  onSelect: (slug: string) => void
}) {
  const layers = useMemo(() => {
    const result: BookRecord[][] = []
    for (let i = 0; i < books.length; i += BOOKS_PER_LAYER) {
      result.push(books.slice(i, i + BOOKS_PER_LAYER))
    }
    return result.length ? result : [[]]
  }, [books])

  const centerY = ((layers.length - 1) * (BOOK_HEIGHT + 0.42)) / 2

  return (
    <group position={[0, -centerY + 0.05, 0]}>
      {layers.map((layerBooks, i) => (
        <ShelfLayerInline
          key={i}
          books={layerBooks}
          layerIndex={i}
          onSelect={mode === 'shelf' ? onSelect : () => {}}
        />
      ))}
      <ContactShadows
        position={[0, -BOOK_HEIGHT / 2 - 0.22, 0]}
        opacity={0.28}
        scale={12}
        blur={2.4}
        far={3.5}
        color="#3a2a1c"
      />
    </group>
  )
}

export function BookshelfScene() {
  const { books, selectBook, mode } = useLibrary()

  return (
    <div className="shelf-canvas">
      <Canvas
        shadows
        camera={{ position: [0, 0.35, 3.6], fov: 38, near: 0.1, far: 50 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, toneMappingExposure: 1.12 }}
      >
        <color attach="background" args={['#ffffff']} />
        <fog attach="fog" args={['#ffffff', 8, 18]} />
        <ambientLight intensity={0.62} color="#ffffff" />
        <hemisphereLight args={['#ffffff', '#c4b8a8', 0.45]} />
        <directionalLight
          position={[3.5, 5.5, 4.5]}
          intensity={1.35}
          color="#fff6e8"
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-4.5, 1.5, -2]} intensity={0.35} color="#a8b4c8" />
        <ShelfContents books={books} mode={mode} onSelect={selectBook} />
      </Canvas>
    </div>
  )
}
