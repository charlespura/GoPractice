export interface Item {
  id: number
  name: string
  description: string
  createdAt: string
}

export interface ItemInput {
  name: string
  description: string
}

const BASE = 'http://localhost:8080/api/items'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error ?? `Request failed (${res.status})`)
  }
  return res.status === 204 ? (undefined as T) : res.json()
}

export const api = {
  list: () => request<Item[]>(BASE),
  create: (input: ItemInput) =>
    request<Item>(BASE, { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: ItemInput) =>
    request<Item>(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  remove: (id: number) => request<void>(`${BASE}/${id}`, { method: 'DELETE' }),
}
