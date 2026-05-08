import fs from 'fs'
import path from 'path'

const projectRoot = process.cwd()
const blogDir = path.join(projectRoot, 'Content', '1 - Blog')
const assetsDir = path.join(projectRoot, 'Content', 'assets')

function normalizeAssetReference(reference) {
  if (!reference) return null

  if (reference.startsWith('/api/assets/')) {
    return decodeURIComponent(reference.slice('/api/assets/'.length))
  }

  if (reference.startsWith('/assets/')) {
    return decodeURIComponent(reference.slice('/assets/'.length))
  }

  return null
}

function collectMarkdownFiles(dir) {
  if (!fs.existsSync(dir)) return []

  const files = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...collectMarkdownFiles(fullPath))
      continue
    }

    if (entry.name.endsWith('.md')) {
      files.push(fullPath)
    }
  }

  return files
}

function collectAssetReferences(raw) {
  const references = []

  const linkedObsidian = /\[!\[\[([^\]]+)\]\]\]\([^)]+\)/g
  for (const match of raw.matchAll(linkedObsidian)) {
    references.push(match[1].trim())
  }

  const obsidianImage = /!\[\[([^\]]+)\]\]/g
  for (const match of raw.matchAll(obsidianImage)) {
    const index = match.index ?? 0
    if (raw.slice(Math.max(0, index - 2), index) === '[!') continue
    references.push(match[1].trim())
  }

  const markdownImage = /!\[[^\]]*]\(([^)]+)\)/g
  for (const match of raw.matchAll(markdownImage)) {
    const normalized = normalizeAssetReference(match[1].trim())
    if (normalized) references.push(normalized)
  }

  const htmlImage = /<img[^>]+src="([^"]+)"/gi
  for (const match of raw.matchAll(htmlImage)) {
    const normalized = normalizeAssetReference(match[1].trim())
    if (normalized) references.push(normalized)
  }

  const declaredHero = /<!-- DEV:.*?Putanja:\s*([^\s>]+)\s*-->/g
  for (const match of raw.matchAll(declaredHero)) {
    const normalized = normalizeAssetReference(match[1].trim())
    if (normalized) references.push(normalized)
  }

  return references
}

if (!fs.existsSync(assetsDir)) {
  console.error(`Missing source asset folder: ${path.relative(projectRoot, assetsDir)}`)
  process.exit(1)
}

const missingAssets = []

for (const filePath of collectMarkdownFiles(blogDir)) {
  const raw = fs.readFileSync(filePath, 'utf-8')
  const uniqueReferences = new Set(collectAssetReferences(raw))

  for (const reference of uniqueReferences) {
    const assetPath = path.resolve(assetsDir, reference)

    if (!assetPath.startsWith(path.resolve(assetsDir))) {
      missingAssets.push({
        file: path.relative(projectRoot, filePath),
        reference,
        expected: path.relative(projectRoot, assetPath),
      })
      continue
    }

    if (!fs.existsSync(assetPath)) {
      missingAssets.push({
        file: path.relative(projectRoot, filePath),
        reference,
        expected: path.relative(projectRoot, assetPath),
      })
    }
  }
}

if (missingAssets.length > 0) {
  console.error('Missing blog assets referenced from markdown:')
  for (const item of missingAssets) {
    console.error(`- ${item.file}`)
    console.error(`  reference: ${item.reference}`)
    console.error(`  expected:  ${item.expected}`)
  }
  process.exit(1)
}

console.log(`Validated blog assets in ${path.relative(projectRoot, blogDir)} against ${path.relative(projectRoot, assetsDir)}.`)
