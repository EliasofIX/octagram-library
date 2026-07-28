import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { BookRecord } from '../../types/book'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useCoverTexture } from '../../hooks/useCoverTexture'

/** Shelf books stand spine-to-spine: thickness along X, cover mapped on +Z (facing camera). */
const BOOK_T = 0.15
const BOOK_H = 1.15
const BOOK_D = 0.78

type Props = {
  book: BookRecord
  position: [number, number, number]
  onSelect: () => void
  dimmed?: boolean
}

export function BookMesh({ book, position, onSelect, dimmed }: Props) {
  const offset = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  const reduceMotion = useReducedMotion()
  const cover = useCoverTexture(book.coverPath)

  const materials = useMemo(() => {
    const page = new THREE.MeshStandardMaterial({
      color: '#e8dcc8',
      roughness: 0.9,
    })
    const cloth = new THREE.MeshStandardMaterial({
      color: '#2a221c',
      roughness: 0.85,
    })
    const front = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.55,
    })
    if (cover) {
      front.map = cover
      // Cover art is portrait; on the thin +Z face it reads as a decorated spine/front.
      front.map.colorSpace = THREE.SRGBColorSpace
    }
    const back = new THREE.MeshStandardMaterial({
      color: '#1a1512',
      roughness: 0.8,
    })
    // +x -x +y -y +z -z
    return [cloth, cloth, page, page, front, back]
  }, [cover])

  useFrame((_, dt) => {
    if (!offset.current) return
    const targetZ = hovered && !reduceMotion ? 0.32 : 0
    const targetY = hovered && !reduceMotion ? 0.05 : 0
    offset.current.position.z = THREE.MathUtils.damp(
      offset.current.position.z,
      targetZ,
      8,
      dt,
    )
    offset.current.position.y = THREE.MathUtils.damp(
      offset.current.position.y,
      targetY,
      8,
      dt,
    )
  })

  return (
    <group position={position}>
      <group
        ref={offset}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = 'auto'
        }}
        onClick={(e) => {
          e.stopPropagation()
          onSelect()
        }}
      >
        <mesh castShadow material={materials}>
          <boxGeometry args={[BOOK_T, BOOK_H, BOOK_D]} />
        </mesh>
        {dimmed && (
          <mesh>
            <boxGeometry args={[BOOK_T + 0.001, BOOK_H + 0.001, BOOK_D + 0.001]} />
            <meshBasicMaterial color="#000" transparent opacity={0.35} />
          </mesh>
        )}
      </group>
    </group>
  )
}

export const BOOK_HEIGHT = BOOK_H
export const BOOK_DEPTH = BOOK_D
export const BOOK_WIDTH = BOOK_T
