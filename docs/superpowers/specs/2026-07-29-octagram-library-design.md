# Octagram Library — Design Spec

**Date:** 2026-07-29  
**Status:** Approved for planning

## Purpose

Octagram Library is a personal site for sharing curated, carefully formatted public-domain (and similarly free-to-share) books as EPUBs. Visitors browse a 3D bookshelf, inspect a book, download it, or read it in-browser.

## Stack

- **Vite + React + TypeScript**
- **React Three Fiber / drei / Three.js** for the shelf and inspect book
- **epub.js** for the in-browser reader
- **Build-time book ingestion** (Node script) that scans `books/` and emits a static manifest + cover images
- Static deploy (no server required at runtime)

## Repository layout

```
books/<slug>/
  *.epub                 # one EPUB per book folder
  description.md         # human-written blurb (title + body)

public/                  # generated + static assets
  covers/<slug>.jpg      # extracted at build time
  books-manifest.json    # generated catalog

src/
  ...                    # app source
scripts/
  ingest-books.mjs       # EPUB → cover + metadata + manifest
```

Adding a book = drop a folder under `books/` and rebuild.

## Book ingestion

On `predev` / `prebuild` (or explicit `npm run ingest`):

1. Scan `books/*/` directories (ignore dotfiles).
2. Find the `.epub` in each folder.
3. Unzip EPUB; read OPF package for title, creator, and cover image reference (`meta name="cover"` / manifest item with `cover-image`).
4. Copy cover bytes to `public/covers/<slug>.<ext>` (prefer jpeg/png from the package).
5. Read `description.md` as markdown source (ship raw or lightly converted; render in UI).
6. Write `public/books-manifest.json`:

```json
{
  "books": [
    {
      "slug": "tess-of-the-durbervilles",
      "title": "Tess of the d’Urbervilles",
      "author": "Thomas Hardy",
      "epubPath": "/books/tess-of-the-durbervilles/Tess-of-the-dUrbervilles.epub",
      "coverPath": "/covers/tess-of-the-durbervilles.jpg",
      "descriptionPath": "/books/tess-of-the-durbervilles/description.md"
    }
  ]
}
```

EPUB and `description.md` are copied or served from `public/books/` (or Vite `public` symlink/copy of `books/`) so download and reader URLs are stable static paths.

**Cover policy:** extract from EPUB only (no separate cover file required).

**Seed content:** `books/tess-of-the-durbervilles/` (already present).

## Application modes

Single persistent R3F shelf scene. UI chrome (octagram, download) sits in DOM above the canvas. Mode is client state (and optionally reflected in the URL hash for deep links later — not required for v1).

### 1. Shelf (resting place)

- Dark charcoal atmosphere; soft lighting.
- Procedural wood texture on **two horizontal wooden bars** per layer that clamp the books.
- Books stand between the bars, up to **20 per layer**. Additional books add a **new vertical layer above**.
- Each book is a 3D mesh with cover texture on the front, spine treatment, page-edge sides.
- **Hover:** selected book eases slightly toward the camera (Harry Potter–style float); others stay put.
- **Click book:** enter Inspect for that book.

### 2. Inspect

- Floats above the shelf; **background (shelf) is blurred** (CSS backdrop / post-process or overlay blur over a dimmed canvas capture — prefer CSS blur on a full-screen overlay with a clear “hit the backdrop to close” region).
- **Desktop:** left = interactive 3D book (orbit / drag to spin); default orientation **cover facing user**. Right = description from `description.md` (serif, readable).
- **Mobile:** stack vertically — book above, description below (no left/right columns).
- **Click / tap the 3D inspect book:** enter Reader.
- Dismiss: click/tap blurred backdrop, or **Escape** (desktop only). **No** mobile back button.

### 3. Reader

- Same floating-over-blurred-shelf treatment.
- **epub.js** renders the selected EPUB.
- **Desktop / wide:** two-page spread.
- **Narrow / vertical / mobile:** single page (respond to viewport width, not only device type).
- Page turn via click/tap zones or keys where epub.js supports them.
- Dismiss: blurred backdrop click, or Escape on desktop. No mobile back control.

## Global chrome

- **Octagram logo** (eight-pointed star as in reference): always top-left. Click → **one full spin** animation, then rest. Does not navigate away by itself in v1 (backdrop/Escape handle exit).
- **Download button** (minimal arrow-to-line icon): visible only in Inspect and Reader, immediately to the right of the octagram. Triggers download of that book’s EPUB file.

## Visual identity

- Night library: deep charcoal / near-black ground, warm wood (ochre–walnut rails), soft warm key light + cool fill.
- Typography: distinctive serif for book titles and descriptions; quiet sans for utility UI (download affordance is icon-first).
- Overlays: frosted, restrained panels — not card grids, not dashboard chrome.
- Motion: shelf hover float; octagram spin; inspect/reader overlay fade + blur. Respect `prefers-reduced-motion` (shorten/disable non-essential motion).
- Avoid generic AI-default palettes (purple gradients, cream+terracotta brochure, broadsheet). Wood + night atmosphere is the brief.

## Navigation summary

| From | Action | To |
|------|--------|-----|
| Shelf | Click book | Inspect |
| Inspect | Click 3D book | Reader |
| Inspect / Reader | Click blurred backdrop | Shelf |
| Inspect / Reader | Escape (desktop) | Shelf |
| Inspect / Reader | Download control | File download (stay in mode) |
| Anywhere | Click octagram | Spin only |

## Non-goals (v1)

- User accounts, search, shelves beyond the single procedural stack
- Server-side EPUB processing at request time
- Separate cover image files in book folders
- Mobile “back” button chrome
- SEO-oriented multi-page marketing site

## Success criteria

- Tess appears on the shelf with its real cover, hover-floats, opens inspect with description, opens reader with readable EPUB, and downloads correctly.
- Second layer appears correctly if more than 20 books are added later.
- Desktop two-page / narrow one-page reader behavior works.
- Experience feels deliberate and beautiful on desktop and mobile.
