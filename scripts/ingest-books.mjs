import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import AdmZip from 'adm-zip'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const booksRoot = path.join(root, 'books')
const publicRoot = path.join(root, 'public')
const publicBooks = path.join(publicRoot, 'books')
const coversDir = path.join(publicRoot, 'covers')

function rmrf(dir) {
  fs.rmSync(dir, { recursive: true, force: true })
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true })
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue
    const from = path.join(src, entry.name)
    const to = path.join(dest, entry.name)
    if (entry.isDirectory()) copyDir(from, to)
    else fs.copyFileSync(from, to)
  }
}

function textContent(xml, tag) {
  const re = new RegExp(`<${tag}[^>]*>([^<]*)</${tag}>`, 'i')
  const m = xml.match(re)
  return m ? decodeXml(m[1].trim()) : ''
}

function decodeXml(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
}

function attr(tag, name) {
  const re = new RegExp(`${name}\\s*=\\s*["']([^"']+)["']`, 'i')
  const m = tag.match(re)
  return m ? m[1] : ''
}

function findCoverHref(opf) {
  const metaCover = opf.match(/<meta[^>]*name=["']cover["'][^>]*>/i)
  let coverId = metaCover ? attr(metaCover[0], 'content') : ''

  if (!coverId) {
    const propItem = opf.match(/<item[^>]*properties=["'][^"']*cover-image[^"']*["'][^>]*>/i)
    if (propItem) return attr(propItem[0], 'href')
  }

  if (coverId) {
    const itemRe = new RegExp(`<item[^>]*id=["']${coverId}["'][^>]*>`, 'i')
    const item = opf.match(itemRe)
    if (item) return attr(item[0], 'href')
    const itemRe2 = new RegExp(`<item[^>]*href=["'][^"']+["'][^>]*id=["']${coverId}["'][^>]*>`, 'i')
    const item2 = opf.match(itemRe2)
    if (item2) return attr(item2[0], 'href')
  }

  const jpg = opf.match(/<item[^>]*href=["']([^"']*cover[^"']*\.(?:jpe?g|png|webp))["'][^>]*>/i)
  return jpg ? jpg[1] : ''
}

function ingestBook(slugDir) {
  const slug = path.basename(slugDir)
  const files = fs.readdirSync(slugDir)
  const epubName = files.find((f) => f.toLowerCase().endsWith('.epub'))
  if (!epubName) {
    console.warn(`skip ${slug}: no epub`)
    return null
  }

  const epubPath = path.join(slugDir, epubName)
  const zip = new AdmZip(epubPath)
  const container = zip.readAsText('META-INF/container.xml')
  const opfPathMatch = container.match(/full-path=["']([^"']+)["']/)
  if (!opfPathMatch) throw new Error(`${slug}: no OPF path in container.xml`)
  const opfPath = opfPathMatch[1]
  const opf = zip.readAsText(opfPath)
  const opfDir = path.posix.dirname(opfPath)

  const title = textContent(opf, 'dc:title') || slug
  const author = textContent(opf, 'dc:creator') || 'Unknown'

  const coverHref = findCoverHref(opf)
  let coverPath = ''
  if (coverHref) {
    const coverEntry = path.posix.normalize(
      opfDir === '.' ? coverHref : `${opfDir}/${coverHref}`,
    )
    const entry = zip.getEntry(coverEntry) || zip.getEntry(coverHref)
    if (entry) {
      const ext = path.extname(coverEntry).toLowerCase() || '.jpg'
      fs.mkdirSync(coversDir, { recursive: true })
      const outName = `${slug}${ext}`
      fs.writeFileSync(path.join(coversDir, outName), entry.getData())
      coverPath = `/covers/${outName}`
    } else {
      console.warn(`${slug}: cover entry missing (${coverEntry})`)
    }
  } else {
    console.warn(`${slug}: no cover found in OPF`)
  }

  const hasDescription = files.includes('description.md')

  return {
    slug,
    title,
    author,
    epubPath: `/books/${slug}/${epubName}`,
    coverPath,
    descriptionPath: hasDescription ? `/books/${slug}/description.md` : '',
  }
}

function main() {
  if (!fs.existsSync(booksRoot)) {
    console.error('No books/ directory found')
    process.exit(1)
  }

  rmrf(publicBooks)
  rmrf(coversDir)
  copyDir(booksRoot, publicBooks)
  fs.mkdirSync(coversDir, { recursive: true })

  const books = []
  for (const entry of fs.readdirSync(booksRoot, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue
    const record = ingestBook(path.join(booksRoot, entry.name))
    if (record) {
      books.push(record)
      console.log(`ingested: ${record.title} (${record.slug})`)
    }
  }

  books.sort((a, b) => a.title.localeCompare(b.title))
  const manifest = { books }
  fs.writeFileSync(
    path.join(publicRoot, 'books-manifest.json'),
    JSON.stringify(manifest, null, 2) + '\n',
  )
  console.log(`Wrote manifest with ${books.length} book(s)`)
}

main()
