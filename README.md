# Octagram Library

A night-lit procedural bookshelf for curated EPUBs — browse in 3D, inspect, download, or read in the browser.

## Develop

```bash
npm install
npm run dev
```

`predev` / `prebuild` run `npm run ingest`, which copies `books/` into `public/books/`, extracts covers, and writes `public/books-manifest.json`.

## Add a book

1. Create `books/<slug>/`
2. Put one `.epub` and a `description.md` in that folder
3. Restart or run `npm run ingest`

Cover art is taken from the EPUB package (`cover-image` / `meta name="cover"`).

## Stack

Vite · React · React Three Fiber · epub.js
