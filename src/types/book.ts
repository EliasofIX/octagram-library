export type BookRecord = {
  slug: string
  title: string
  author: string
  epubPath: string
  coverPath: string
  descriptionPath: string
}

export type BooksManifest = {
  books: BookRecord[]
}

export type AppMode = 'shelf' | 'inspect' | 'reader'
