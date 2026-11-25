// Reads the example projects (go-crud, go-login) next to this landing page and produces:
//   public/downloads/<project>.zip   -> download button
//   src/generated/projects.json      -> file tree + code viewer
// Runs automatically before `npm run dev` and `npm run build`.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import JSZip from 'jszip'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..') // GoPractice/
const landing = root

const PROJECTS = ['go-crud', 'go-login']
const SKIP_DIRS = new Set(['node_modules', 'dist', '.vite', '.git'])
// Shown in the zip, but hidden from the on-page viewer.
const HIDE_IN_VIEWER = new Set(['package-lock.json'])
const TEXT_EXT = new Set([
  '.go', '.mod', '.sum', '.ts', '.tsx', '.js', '.mjs', '.json', '.css',
  '.html', '.md', '.svg', '.yml', '.yaml', '.txt', '',
])

async function walk(dir, base = dir) {
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await walk(full, base)))
    else out.push(path.relative(base, full).split(path.sep).join('/'))
  }
  return out.sort()
}

const manifest = {}
await mkdir(path.join(landing, 'public', 'downloads'), { recursive: true })
await mkdir(path.join(landing, 'src', 'generated'), { recursive: true })

for (const name of PROJECTS) {
  const dir = path.join(root, name)
  const files = await walk(dir)
  const zip = new JSZip()
  const viewable = []

  for (const rel of files) {
    const data = await readFile(path.join(dir, rel))
    zip.file(`${name}/${rel}`, data)
    const ext = path.extname(rel).toLowerCase()
    if (TEXT_EXT.has(ext) && !HIDE_IN_VIEWER.has(path.basename(rel))) {
      viewable.push({ path: rel, content: data.toString('utf8') })
    }
  }

  const buf = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
  await writeFile(path.join(landing, 'public', 'downloads', `${name}.zip`), buf)
  manifest[name] = { files: viewable, zipBytes: buf.length }
  console.log(`[collect] ${name}: ${files.length} files, zip ${(buf.length / 1024).toFixed(1)} KB`)
}

await writeFile(
  path.join(landing, 'src', 'generated', 'projects.json'),
  JSON.stringify(manifest),
)
