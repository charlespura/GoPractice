import { useMemo, useState } from 'react'
import { projects, zipUrl, type Project } from './projects'
import './App.css'

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null)
  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(key)
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 1500)
    } catch {
      /* clipboard blocked — ignore */
    }
  }
  return { copied, copy }
}

function App() {
  const [active, setActive] = useState<Project['id']>('go-crud')

  const browse = (id: Project['id']) => {
    setActive(id)
    document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <header className="nav">
        <div className="wrap nav-inner">
          <a href="#" className="brand">
            <span className="gopher">Go</span>Practice
          </a>
          <nav>
            <a href="#projects">Projects</a>
            <a href="#explorer">Code</a>
            <a href="#run">Run it</a>
          </nav>
        </div>
      </header>

      <section className="hero">
        <div className="wrap">
          <p className="eyebrow">Go · React · TypeScript</p>
          <h1>
            Learn full-stack Go
            <br />
            <span className="accent">by reading real code.</span>
          </h1>
          <p className="lead">
            Two small, complete example apps. Each has a Go backend and a React + TypeScript
            frontend, and needs no database. Browse every file here, copy what you need, or
            download the whole project.
          </p>
          <div className="hero-cta">
            <a className="btn primary" href="#projects">See the projects</a>
            <a className="btn ghost" href="#explorer">Browse the code</a>
          </div>
        </div>
      </section>

      <section id="projects" className="section">
        <div className="wrap">
          <h2>Projects</h2>
          <div className="cards">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} onBrowse={() => browse(p.id)} />
            ))}
          </div>
        </div>
      </section>

      <section id="explorer" className="section alt">
        <div className="wrap">
          <h2>Code explorer</h2>
          <p className="muted">Pick a file to read it. Use Copy to grab the code.</p>
          <div className="tabs">
            {projects.map((p) => (
              <button
                key={p.id}
                className={p.id === active ? 'tab active' : 'tab'}
                onClick={() => setActive(p.id)}
              >
                {p.id}
              </button>
            ))}
          </div>
          <Explorer key={active} project={projects.find((p) => p.id === active)!} />
        </div>
      </section>

      <section id="run" className="section">
        <div className="wrap">
          <h2>Run it on your computer</h2>
          <p className="muted">
            You need <a href="https://go.dev/dl/" target="_blank" rel="noreferrer">Go 1.24+</a> and{' '}
            <a href="https://nodejs.org/" target="_blank" rel="noreferrer">Node.js</a>.
          </p>
          <div className="steps">
            <Step n={1} title="Download and unzip">
              Click <b>Download .zip</b> on a project above and extract it.
            </Step>
            <Step n={2} title="Start the Go backend">
              <Cmd text={'cd go-crud/backend\ngo run .'} />
            </Step>
            <Step n={3} title="Start the React frontend">
              <Cmd text={'cd go-crud/frontend\nnpm install\nnpm run dev'} />
            </Step>
          </div>
          <p className="muted small">
            For the login example, replace <code>go-crud</code> with <code>go-login</code>. Keep
            both terminals open, then visit the URL that <code>npm run dev</code> prints.
          </p>
        </div>
      </section>

      <footer className="footer">
        <div className="wrap">
          GoPractice · example projects for learning Go with React
          <p>
            Built by <a href="https://charlespuraportfolio.vercel.app" target="_blank" rel="noopener">Charles Pura</a> · <a href="https://github.com/charlespura" target="_blank" rel="noopener">GitHub</a>
          </p>
        </div>
      </footer>
    </>
  )
}

function ProjectCard({ project: p, onBrowse }: { project: Project; onBrowse: () => void }) {
  return (
    <article className="card">
      <div className="card-head">
        <h3>{p.title}</h3>
        <span className="pill">:{p.port}</span>
      </div>
      <p className="tagline">{p.tagline}</p>
      <p className="muted">{p.description}</p>
      <ul className="features">
        {p.features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <table className="endpoints">
        <tbody>
          {p.endpoints.map((e) => (
            <tr key={e.method + e.path}>
              <td>
                <span className={`method m-${e.method.toLowerCase()}`}>{e.method}</span>
              </td>
              <td><code>{e.path}</code></td>
              <td className="muted">{e.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="card-actions">
        <a className="btn primary" href={zipUrl(p.id)} download>
          Download .zip <span className="size">{(p.zipBytes / 1024).toFixed(0)} KB</span>
        </a>
        <button className="btn ghost" onClick={onBrowse}>Browse code</button>
      </div>
    </article>
  )
}

// ---------- Explorer ----------

interface TreeNode {
  name: string
  path: string
  children?: TreeNode[]
}

function buildTree(paths: string[]): TreeNode[] {
  const root: TreeNode = { name: '', path: '', children: [] }
  for (const p of paths) {
    let node = root
    p.split('/').forEach((part, i, arr) => {
      const isFile = i === arr.length - 1
      const childPath = arr.slice(0, i + 1).join('/')
      let child = node.children!.find((c) => c.name === part)
      if (!child) {
        child = { name: part, path: childPath, children: isFile ? undefined : [] }
        node.children!.push(child)
      }
      node = child
    })
  }
  const sort = (nodes: TreeNode[]) => {
    nodes.sort((a, b) => Number(!a.children) - Number(!b.children) || a.name.localeCompare(b.name))
    nodes.forEach((n) => n.children && sort(n.children))
  }
  sort(root.children!)
  return root.children!
}

const DEFAULT_FILE = 'backend/main.go'

function Explorer({ project }: { project: Project }) {
  const tree = useMemo(() => buildTree(project.files.map((f) => f.path)), [project])
  const [selected, setSelected] = useState(
    project.files.some((f) => f.path === DEFAULT_FILE) ? DEFAULT_FILE : project.files[0]?.path,
  )
  const [open, setOpen] = useState<Set<string>>(() => new Set(['backend', 'frontend', 'frontend/src']))
  const { copied, copy } = useCopy()
  const file = project.files.find((f) => f.path === selected)

  const toggle = (path: string) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })

  const renderNodes = (nodes: TreeNode[], depth = 0) =>
    nodes.map((n) =>
      n.children ? (
        <div key={n.path}>
          <button className="tree-item dir" style={{ paddingLeft: 10 + depth * 14 }} onClick={() => toggle(n.path)}>
            <span className="caret">{open.has(n.path) ? '▾' : '▸'}</span>
            {n.name}
          </button>
          {open.has(n.path) && renderNodes(n.children, depth + 1)}
        </div>
      ) : (
        <button
          key={n.path}
          className={n.path === selected ? 'tree-item file selected' : 'tree-item file'}
          style={{ paddingLeft: 24 + depth * 14 }}
          onClick={() => setSelected(n.path)}
        >
          {n.name}
        </button>
      ),
    )

  const lines = file?.content.replace(/\n$/, '').split('\n') ?? []

  return (
    <div className="explorer">
      <aside className="tree">
        <div className="tree-root">{project.id}/</div>
        {renderNodes(tree)}
      </aside>
      <div className="viewer">
        <div className="viewer-bar">
          <span className="viewer-path">{project.id}/{selected}</span>
          <div className="viewer-actions">
            {file && (
              <button className="btn small ghost" onClick={() => copy(file.path, file.content)}>
                {copied === file.path ? 'Copied ✓' : 'Copy'}
              </button>
            )}
            <a className="btn small primary" href={zipUrl(project.id)} download>
              Download .zip
            </a>
          </div>
        </div>
        <pre className="code">
          <code>
            {lines.map((line, i) => (
              <div className="line" key={i}>
                <span className="ln">{i + 1}</span>
                <span>{line || ' '}</span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  )
}

// ---------- Run steps ----------

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="step">
      <span className="step-n">{n}</span>
      <div>
        <h4>{title}</h4>
        <div className="muted">{children}</div>
      </div>
    </div>
  )
}

function Cmd({ text }: { text: string }) {
  const { copied, copy } = useCopy()
  return (
    <div className="cmd">
      <pre>{text}</pre>
      <button className="btn small ghost" onClick={() => copy('cmd', text)}>
        {copied ? 'Copied ✓' : 'Copy'}
      </button>
    </div>
  )
}

export default App
