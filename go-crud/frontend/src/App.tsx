import { useEffect, useState, type FormEvent } from 'react'
import { api, type Item, type ItemInput } from './api'
import './App.css'

const emptyForm: ItemInput = { name: '', description: '' }

function App() {
  const [items, setItems] = useState<Item[]>([])
  const [form, setForm] = useState<ItemInput>(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    try {
      setItems(await api.list())
      setError('')
    } catch (e) {
      setError(`Cannot reach the Go API. Is it running on :8080? (${(e as Error).message})`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) {
      setError('Name is required')
      return
    }
    try {
      if (editingId === null) {
        await api.create(form)
      } else {
        await api.update(editingId, form)
      }
      setForm(emptyForm)
      setEditingId(null)
      await load()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  const startEdit = (item: Item) => {
    setEditingId(item.id)
    setForm({ name: item.name, description: item.description })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyForm)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this item?')) return
    try {
      await api.remove(id)
      if (editingId === id) cancelEdit()
      await load()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <main className="container">
      <h1>Go CRUD</h1>
      <p className="subtitle">Go API + React/TypeScript · in-memory, no database</p>

      <form className="card form" onSubmit={handleSubmit}>
        <h2>{editingId === null ? 'Add item' : `Edit item #${editingId}`}</h2>
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <textarea
          placeholder="Description"
          rows={3}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <div className="actions">
          <button type="submit">{editingId === null ? 'Create' : 'Save'}</button>
          {editingId !== null && (
            <button type="button" className="secondary" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {error && <p className="error">{error}</p>}

      <section className="card">
        <h2>Items ({items.length})</h2>
        {loading ? (
          <p>Loading…</p>
        ) : items.length === 0 ? (
          <p className="muted">No items yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Description</th>
                <th>Created</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.name}</td>
                  <td>{item.description}</td>
                  <td>{new Date(item.createdAt).toLocaleString()}</td>
                  <td className="row-actions">
                    <button className="secondary" onClick={() => startEdit(item)}>
                      Edit
                    </button>
                    <button className="danger" onClick={() => handleDelete(item.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  )
}

export default App
