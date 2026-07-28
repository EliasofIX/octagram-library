# Octagram Library Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a Vite + React + R3F static site where visitors browse a procedural 3D wooden bookshelf, inspect books, download EPUBs, and read them in-browser.

**Architecture:** Build-time ingest copies `books/` into `public/`, extracts covers + metadata into `books-manifest.json`. Runtime is a single-page R3F shelf with DOM overlays for inspect/reader/chrome. Mode state lives in React context.

**Tech Stack:** Vite 6, React 19, TypeScript, `@react-three/fiber`, `@react-three/drei`, `three`, `epubjs`, `adm-zip` (ingest), `marked` (description markdown).

## Global Constraints

- Cover policy: extract from EPUB only
- Max 20 books per shelf layer; extra books add a layer above
- Dismiss inspect/reader via blurred backdrop or Escape (desktop); no mobile back button
- Inspect → Reader via click/tap on the 3D inspect book
- Octagram always top-left; spin once on click; download only in inspect/reader
- Night library aesthetic: charcoal + warm wood; no purple gradients / cream-terracotta / broadsheet defaults
- Respect `prefers-reduced-motion`

---

## File Structure

```
package.json
vite.config.ts
tsconfig.json
index.html
scripts/ingest-books.mjs
public/books/…                 # copied by ingest
public/covers/<slug>.*         # extracted covers
public/books-manifest.json
src/main.tsx
src/App.tsx
src/styles/global.css
src/types/book.ts
src/lib/layout.ts              # layer/slot math (pure)
src/lib/woodTexture.ts         # canvas procedural wood
src/state/LibraryContext.tsx
src/components/chrome/Octagram.tsx
src/components/chrome/DownloadButton.tsx
src/components/chrome/TopChrome.tsx
src/components/shelf/BookshelfScene.tsx
src/components/shelf/ShelfLayer.tsx
src/components/shelf/BookMesh.tsx
src/components/shelf/WoodenBar.tsx
src/components/inspect/InspectOverlay.tsx
src/components/inspect/InspectBook.tsx
src/components/reader/ReaderOverlay.tsx
src/components/reader/EpubReader.tsx
src/hooks/useEscapeToShelf.ts
src/hooks/useMediaQuery.ts
```

---

### Task 1: Scaffold Vite app + dependencies + ingest script

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`, `scripts/ingest-books.mjs`, `.gitignore` (extend)

**Interfaces:**
- Produces: `npm run ingest` writes `public/books-manifest.json` and covers; `npm run dev` runs ingest then Vite

- [ ] **Step 1: Scaffold**

```bash
npm create vite@latest . -- --template react-ts
npm install three @react-three/fiber @react-three/drei epubjs marked
npm install -D @types/three adm-zip @types/epubjs
```

Resolve conflicts with existing LICENSE/docs/books; keep those files.

- [ ] **Step 2: Implement `scripts/ingest-books.mjs`**

Script must:
1. `fs.rmSync('public/books', {recursive:true,force:true})` then copy `books/` → `public/books/`
2. For each slug dir with an `.epub` + optional `description.md`: unzip via `adm-zip`, parse `META-INF/container.xml` for OPF path, parse OPF for `dc:title`, `dc:creator`, cover id
3. Write cover to `public/covers/<slug>.<ext>`
4. Emit `public/books-manifest.json` matching the spec shape
5. Log each ingested book

- [ ] **Step 3: Wire package scripts**

```json
{
  "scripts": {
    "ingest": "node scripts/ingest-books.mjs",
    "predev": "npm run ingest",
    "dev": "vite",
    "prebuild": "npm run ingest",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  }
}
```

- [ ] **Step 4: Verify ingest**

```bash
npm run ingest
```

Expected: logs Tess; `public/books-manifest.json` exists with one book; cover file under `public/covers/`.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "Scaffold Vite app and book ingest pipeline"
```

---

### Task 2: Types, layout math, library state, global styles

**Files:**
- Create: `src/types/book.ts`, `src/lib/layout.ts`, `src/state/LibraryContext.tsx`, `src/styles/global.css`, `src/hooks/useEscapeToShelf.ts`, `src/hooks/useMediaQuery.ts`
- Modify: `src/App.tsx`, `src/main.tsx`

**Interfaces:**
- Produces:
  - `BookRecord` type matching manifest entries
  - `layoutBooks(count): { layer: number; indexInLayer: number; layerCount: number }[]` with `BOOKS_PER_LAYER = 20`
  - `LibraryProvider` with `{ mode: 'shelf'|'inspect'|'reader'; selectedSlug: string|null; books: BookRecord[]; selectBook(slug); openReader(); closeToShelf() }`

- [ ] **Step 1: Implement types + `layoutBooks`**

```ts
export const BOOKS_PER_LAYER = 20;
export function layoutBooks(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    layer: Math.floor(i / BOOKS_PER_LAYER),
    indexInLayer: i % BOOKS_PER_LAYER,
    layerCount: Math.ceil(count / BOOKS_PER_LAYER) || 1,
  }));
}
```

- [ ] **Step 2: LibraryContext + Escape hook**

Load `/books-manifest.json` on mount. Escape calls `closeToShelf` when mode ≠ shelf.

- [ ] **Step 3: Global CSS**

CSS variables: `--bg: #0c0b0a`, `--wood: #6b4423`, `--wood-light: #a67c52`, `--text: #e8e0d5`, `--muted: #9a9085`. Fonts: Fraunces (serif display/body for descriptions) + something quiet like "DM Sans" for UI — load via Google Fonts or `@fontsource`. Full-viewport app, no scroll on shelf. Overlay blur utility `.overlay-backdrop { backdrop-filter: blur(16px); background: rgba(8,7,6,0.55); }`.

- [ ] **Step 4: Smoke-run `npm run dev`** — blank shell mounts without error.

- [ ] **Step 5: Commit**

---

### Task 3: Chrome — Octagram + Download

**Files:**
- Create: `src/components/chrome/Octagram.tsx`, `DownloadButton.tsx`, `TopChrome.tsx`

**Interfaces:**
- Octagram: SVG eight-pointed star (two squares, one rotated 45°); click adds CSS class for `transform: rotate(360deg)` once (retriggerable)
- Download: `<a download href={epubPath}>` shown when mode is inspect|reader and selected book exists

- [ ] **Step 1: Implement SVG octagram matching reference** (compound square star, stroke or filled white on dark)
- [ ] **Step 2: Wire TopChrome fixed top-left**
- [ ] **Step 3: Verify spin + download link points at Tess EPUB path**
- [ ] **Step 4: Commit**

---

### Task 4: 3D bookshelf (bars, books, hover float)

**Files:**
- Create: `src/lib/woodTexture.ts`, `src/components/shelf/WoodenBar.tsx`, `BookMesh.tsx`, `ShelfLayer.tsx`, `BookshelfScene.tsx`
- Modify: `src/App.tsx` to mount `<Canvas>` + scene

**Interfaces:**
- `woodTexture()`: CanvasTexture with grain noise, warm walnut tones, wrapped on bars
- `BookMesh`: props `{ book: BookRecord; slotIndex: number; booksInLayer: number; onSelect(): void }` — cover texture from `coverPath`; hover eases book toward camera on local Z
- Layers stacked on Y; camera frames all layers centered
- Click book → `selectBook(slug)`

- [ ] **Step 1: Procedural wood CanvasTexture**
- [ ] **Step 2: WoodenBar pair per layer (top + bottom rails)**
- [ ] **Step 3: BookMesh with cover map, spine color derived from cover average or fixed warm cloth**
- [ ] **Step 4: ShelfLayer + BookshelfScene lighting (warm key, cool fill, subtle env)**
- [ ] **Step 5: Manual verify Tess on shelf, hover float, click → inspect mode flag**
- [ ] **Step 6: Commit**

---

### Task 5: Inspect overlay

**Files:**
- Create: `src/components/inspect/InspectOverlay.tsx`, `InspectBook.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Full-screen backdrop (blur) closes on click; inner panel `stopPropagation`
- Left/top: small Canvas with `InspectBook` + `OrbitControls` (enableZoom false); cover faces camera initially; mesh `onClick` → `openReader()` (distinguish from drag: track pointer delta)
- Right/bottom: fetch `descriptionPath`, render with `marked`
- Responsive: column on `max-width: 768px`

- [ ] **Step 1: InspectOverlay layout + markdown**
- [ ] **Step 2: InspectBook orbit + click-to-read**
- [ ] **Step 3: Verify Tess description + spin + open reader mode**
- [ ] **Step 4: Commit**

---

### Task 6: Reader overlay (epub.js)

**Files:**
- Create: `src/components/reader/ReaderOverlay.tsx`, `EpubReader.tsx`

**Interfaces:**
- `EpubReader({ url: string })`: mount epub.js `Book` + `Rendition` into a ref div
- Spread: `rendition.spread(width >= 900 ? 'always' : 'none')` + resize listener
- Arrow keys / click left-right halves to prev/next
- Backdrop dismiss + Escape already via shared hooks

- [ ] **Step 1: EpubReader with spread switching**
- [ ] **Step 2: ReaderOverlay chrome/panel sizing (centered two-page frame)**
- [ ] **Step 3: Verify Tess pages render, narrow viewport goes single-page, download still works**
- [ ] **Step 4: Commit**

---

### Task 7: Polish + reduced motion + README

**Files:**
- Modify: CSS, BookMesh hover, Octagram animation
- Create: `README.md` (how to add a book)

- [ ] **Step 1: Tune lighting, bar proportions, book gaps, overlay typography**
- [ ] **Step 2: `@media (prefers-reduced-motion: reduce)` — disable octagram spin transition length / hover float distance → 0**
- [ ] **Step 3: README: add folder under `books/`, run `npm run dev`**
- [ ] **Step 4: Final `npm run build` succeeds**
- [ ] **Step 5: Commit**

---

## Spec coverage checklist

| Spec item | Task |
|-----------|------|
| Ingest + manifest + covers | 1 |
| Shelf two bars + ≤20/layer | 4 |
| Hover float | 4 |
| Inspect 3D + description + blur | 5 |
| Mobile stack inspect | 5 |
| Reader 2↔1 page | 6 |
| Octagram spin | 3 |
| Download in inspect/reader | 3 |
| Backdrop + Escape dismiss | 2, 5, 6 |
| Night wood aesthetic | 2, 4, 7 |
