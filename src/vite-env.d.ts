/// <reference types="vite/client" />

declare module 'epubjs' {
  interface Rendition {
    display(target?: string | number): Promise<unknown>
    next(): Promise<unknown>
    prev(): Promise<unknown>
    spread(mode: string): void
    resize(width: number, height: number): void
    destroy(): void
  }

  interface Book {
    renderTo(
      element: HTMLElement,
      options?: Record<string, unknown>,
    ): Rendition
    destroy(): void
  }

  export default function ePub(url: string): Book
}
