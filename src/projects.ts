import data from './generated/projects.json'

export interface ProjectFile {
  path: string
  content: string
}

export interface Project {
  id: 'go-crud' | 'go-login'
  title: string
  tagline: string
  description: string
  features: string[]
  endpoints: { method: string; path: string; note: string }[]
  port: number
  files: ProjectFile[]
  zipBytes: number
}

const generated = data as Record<string, { files: ProjectFile[]; zipBytes: number }>

export const projects: Project[] = [
  {
    id: 'go-crud',
    title: 'Go CRUD',
    tagline: 'Create, read, update and delete items',
    description:
      'A REST API written with Go’s standard library and a React + TypeScript page that lists, adds, edits and deletes items. Data is kept in memory, so there is no database to set up.',
    features: [
      'Full CRUD with net/http routing (Go 1.22+)',
      'Thread-safe in-memory store',
      'Input validation and JSON errors',
      'Typed API client in TypeScript',
    ],
    endpoints: [
      { method: 'GET', path: '/api/items', note: 'List all items' },
      { method: 'GET', path: '/api/items/{id}', note: 'Get one item' },
      { method: 'POST', path: '/api/items', note: 'Create an item' },
      { method: 'PUT', path: '/api/items/{id}', note: 'Update an item' },
      { method: 'DELETE', path: '/api/items/{id}', note: 'Delete an item' },
    ],
    port: 8080,
    ...generated['go-crud'],
  },
  {
    id: 'go-login',
    title: 'Go Login',
    tagline: 'Register, log in and log out',
    description:
      'User accounts with a Go backend and React + TypeScript forms. Passwords are hashed with PBKDF2 and a random salt, and sessions use random bearer tokens. Everything lives in memory.',
    features: [
      'Register with name, email and password',
      'Salted PBKDF2-SHA256 password hashing',
      'Bearer-token sessions with logout',
      'Stays logged in after a page refresh',
    ],
    endpoints: [
      { method: 'POST', path: '/api/register', note: 'Create an account' },
      { method: 'POST', path: '/api/login', note: 'Log in, get a token' },
      { method: 'GET', path: '/api/me', note: 'Current user (token)' },
      { method: 'POST', path: '/api/logout', note: 'End the session' },
    ],
    port: 8081,
    ...generated['go-login'],
  },
]

export const zipUrl = (id: string) => `${import.meta.env.BASE_URL}downloads/${id}.zip`
