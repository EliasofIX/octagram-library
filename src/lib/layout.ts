export const BOOKS_PER_LAYER = 20

export type BookSlot = {
  layer: number
  indexInLayer: number
  layerCount: number
}

export function layoutBooks(count: number): BookSlot[] {
  const layerCount = Math.max(1, Math.ceil(count / BOOKS_PER_LAYER))
  return Array.from({ length: count }, (_, i) => ({
    layer: Math.floor(i / BOOKS_PER_LAYER),
    indexInLayer: i % BOOKS_PER_LAYER,
    layerCount,
  }))
}

export function booksInLayer(total: number, layer: number): number {
  const start = layer * BOOKS_PER_LAYER
  return Math.min(BOOKS_PER_LAYER, Math.max(0, total - start))
}
