import { useMemo, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { BookRecord } from '../../types/book'
import { useLibrary } from '../../state/LibraryContext'
import { useCoverTexture } from '../../hooks/useCoverTexture'

function InspectBookMesh({
  book,
  onOpenReader,
}: {
  book: BookRecord
  onOpenReader: () => void
}) {
  const cover = useCoverTexture(book.coverPath)
  const pointer = useRef({ x: 0, y: 0, moved: false })

  const materials = useMemo(() => {
    const front = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.5,
    })
    if (cover) front.map = cover
    const page = new THREE.MeshStandardMaterial({ color: '#e8dcc8', roughness: 0.9 })
    const spine = new THREE.MeshStandardMaterial({ color: '#2a221c', roughness: 0.85 })
    const back = new THREE.MeshStandardMaterial({ color: '#1a1512', roughness: 0.8 })
    // cover width, height, thickness — cover on +Z
    return [page, spine, page, page, front, back]
  }, [cover])

  return (
    <group
      onPointerDown={(e) => {
        e.stopPropagation()
        pointer.current = { x: e.clientX, y: e.clientY, moved: false }
      }}
      onPointerMove={(e) => {
        if (
          Math.hypot(e.clientX - pointer.current.x, e.clientY - pointer.current.y) > 6
        ) {
          pointer.current.moved = true
        }
      }}
      onPointerUp={(e) => {
        e.stopPropagation()
        if (!pointer.current.moved) onOpenReader()
      }}
    >
      <mesh castShadow material={materials}>
        <boxGeometry args={[1.05, 1.55, 0.22]} />
      </mesh>
    </group>
  )
}

export function InspectBook({ book }: { book: BookRecord }) {
  const { openReader } = useLibrary()

  return (
    <div className="inspect-book-canvas">
      <Canvas
        camera={{ position: [0, 0.05, 2.8], fov: 35 }}
        shadows
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.6} color="#ffffff" />
        <directionalLight
          position={[3, 4, 5]}
          intensity={1.3}
          color="#fff4e4"
          castShadow
        />
        <directionalLight position={[-3, 1, -2]} intensity={0.3} color="#a0acc0" />
        <InspectBookMesh book={book} onOpenReader={openReader} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={(2 * Math.PI) / 3}
        />
      </Canvas>
    </div>
  )
}
