// Pravi lakše WebP kopije slika iz public/assets i public/images.
//
// Originali (PNG/JPG, često 2 do 3 MB) ostaju gde jesu; WebP kopije idu u
// public/opt/ sa istom strukturom foldera, smanjene na najviše 1520 px širine
// (dvostruka širina kolone teksta od 760 px, oštro i na retina ekranima).
// Uz njih se pravi public/opt/manifest.json sa dimenzijama, da <img> dobije
// width/height i da se stranica ne pomera dok se slike učitavaju.
//
// Sve se radi pri buildu (prebuild), pa ne troši Vercelovu kvotu za
// optimizaciju slika. Već napravljene kopije se preskaču ako je original stariji.

import fs from 'fs'
import path from 'path'
import sharp from 'sharp'

const projectRoot = process.cwd()
const publicDir = path.join(projectRoot, 'public')
const outDir = path.join(publicDir, 'opt')
const SOURCE_DIRS = ['assets', 'images']
const MAX_WIDTH = 1520
const RASTER = new Set(['.png', '.jpg', '.jpeg'])
const VECTOR = new Set(['.svg'])

function collect(dir) {
  if (!fs.existsSync(dir)) return []
  const files = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...collect(full))
    else files.push(full)
  }
  return files
}

function toUrl(relPath) {
  return '/' + relPath.split(path.sep).map(encodeURIComponent).join('/')
}

const manifest = {}
let converted = 0
let skipped = 0
let savedBytes = 0

for (const sourceDir of SOURCE_DIRS) {
  for (const file of collect(path.join(publicDir, sourceDir))) {
    const ext = path.extname(file).toLowerCase()
    if (!RASTER.has(ext) && !VECTOR.has(ext)) continue

    const rel = path.relative(publicDir, file) // npr. assets/hronika/x.png
    const key = rel.split(path.sep).join('/')

    if (VECTOR.has(ext)) {
      // SVG ostaje kakav jeste, samo pamtimo dimenzije.
      const meta = await sharp(file).metadata()
      manifest[key] = { src: toUrl(rel), width: meta.width, height: meta.height }
      continue
    }

    const outRel = path.join('opt', rel.slice(0, -ext.length) + '.webp')
    const outPath = path.join(publicDir, outRel)
    const sourceStat = fs.statSync(file)

    if (!fs.existsSync(outPath) || fs.statSync(outPath).mtimeMs < sourceStat.mtimeMs) {
      fs.mkdirSync(path.dirname(outPath), { recursive: true })
      await sharp(file)
        .rotate()
        .resize({ width: MAX_WIDTH, withoutEnlargement: true })
        .webp({ quality: 78, effort: 4 })
        .toFile(outPath)
      converted++
    } else {
      skipped++
    }

    const meta = await sharp(outPath).metadata()
    const outSize = fs.statSync(outPath).size
    savedBytes += Math.max(0, sourceStat.size - outSize)
    manifest[key] = { src: toUrl(outRel), width: meta.width, height: meta.height }
  }
}

fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2))

console.log(
  `Optimized images: ${converted} converted, ${skipped} up to date, ` +
    `${(savedBytes / 1024 / 1024).toFixed(1)} MB lighter than originals`
)
