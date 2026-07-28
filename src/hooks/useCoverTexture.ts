import { useEffect, useState } from 'react'
import * as THREE from 'three'

export function useCoverTexture(url: string) {
  const [map, setMap] = useState<THREE.Texture | null>(null)

  useEffect(() => {
    if (!url) {
      setMap(null)
      return
    }
    let alive = true
    const loader = new THREE.TextureLoader()
    loader.load(
      url,
      (tex) => {
        if (!alive) return
        tex.colorSpace = THREE.SRGBColorSpace
        setMap(tex)
      },
      undefined,
      (err) => console.error('cover load failed', url, err),
    )
    return () => {
      alive = false
    }
  }, [url])

  return map
}
