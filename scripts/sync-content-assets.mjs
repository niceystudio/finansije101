import fs from 'fs'
import path from 'path'

const projectRoot = process.cwd()
const sourceDir = path.join(projectRoot, 'Content', 'assets')
const targetDir = path.join(projectRoot, 'public', 'assets')

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true })
}

function syncDir(source, target) {
  ensureDir(target)

  const sourceEntries = new Map(
    fs.readdirSync(source, { withFileTypes: true }).map((entry) => [entry.name, entry])
  )
  const targetEntries = new Map(
    fs.existsSync(target)
      ? fs.readdirSync(target, { withFileTypes: true }).map((entry) => [entry.name, entry])
      : []
  )

  for (const [name, targetEntry] of targetEntries) {
    if (sourceEntries.has(name)) continue

    const targetPath = path.join(target, name)
    if (targetEntry.isDirectory()) {
      fs.rmSync(targetPath, { recursive: true, force: true })
    } else {
      fs.rmSync(targetPath, { force: true })
    }
  }

  for (const [name, sourceEntry] of sourceEntries) {
    const sourcePath = path.join(source, name)
    const targetPath = path.join(target, name)

    if (sourceEntry.isDirectory()) {
      syncDir(sourcePath, targetPath)
      continue
    }

    ensureDir(path.dirname(targetPath))
    fs.copyFileSync(sourcePath, targetPath)
  }
}

if (!fs.existsSync(sourceDir)) {
  if (fs.existsSync(targetDir)) {
    console.log(
      `Source assets folder not found: ${sourceDir}. Using existing ${path.relative(projectRoot, targetDir)}.`
    )
    process.exit(0)
  }

  console.error(
    `Source assets folder not found: ${sourceDir}, and fallback folder ${path.relative(projectRoot, targetDir)} is also missing.`
  )
  process.exit(1)
}

syncDir(sourceDir, targetDir)
console.log(`Synced assets from ${path.relative(projectRoot, sourceDir)} to ${path.relative(projectRoot, targetDir)}`)
