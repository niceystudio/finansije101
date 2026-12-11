// Pravi data/blog-dates.json: datum objave (prvi commit) i poslednje izmene
// (poslednji commit) za svaki blog tekst, iz git istorije.
//
// Pokreće se automatski (.github/workflows/blog-dates.yml) posle svake
// izmene bloga na master grani; ručno: npm run blog:dates
// Vercel klonira repo plitko (bez istorije), pa se datumi ne mogu računati
// pri buildu: zato se čuvaju u repou kao JSON.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const BLOG_DIR = path.join('Content', '1 - Blog')
const OUT = path.join(ROOT, 'data', 'blog-dates.json')

function git(args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf-8' }).trim()
}

if (git(['rev-parse', '--is-shallow-repository']) === 'true') {
  console.error('Repo je plitko kloniran (nema celu istoriju). Pokreni: git fetch --unshallow')
  process.exit(1)
}

function collect(dir) {
  const out = []
  for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...collect(rel))
    else if (entry.name.endsWith('.md')) out.push(rel)
  }
  return out
}

const dates = {}
for (const file of collect(BLOG_DIR).sort()) {
  const tema = file.split(path.sep)[2]
  const slug = path.basename(file, '.md')
  const history = git(['log', '--follow', '--format=%cs', '--', file]).split('\n').filter(Boolean)
  if (history.length === 0) continue // tekst još nije commit-ovan
  dates[`${tema}/${slug}`] = { published: history[history.length - 1], modified: history[0] }
}

fs.writeFileSync(OUT, JSON.stringify(dates, null, 2) + '\n')
console.log(`Upisano ${Object.keys(dates).length} datuma u data/blog-dates.json`)
