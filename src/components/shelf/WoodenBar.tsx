import { useMemo } from 'react'
import { createWoodTexture } from '../../lib/woodTexture'

type Props = {
  width: number
  y: number
  depth?: number
}

export function WoodenBar({ width, y, depth = 0.62 }: Props) {
  const map = useMemo(() => {
    const tex = createWoodTexture(Math.round(width * 100) + 11)
    tex.repeat.set(Math.max(1.5, width * 0.55), 0.4)
    return tex
  }, [width])

  return (
    <mesh position={[0, y, 0]} castShadow receiveShadow>
      <boxGeometry args={[width, 0.085, depth]} />
      <meshStandardMaterial
        map={map}
        roughness={0.62}
        metalness={0.02}
        color="#e6c49a"
      />
    </mesh>
  )
}
