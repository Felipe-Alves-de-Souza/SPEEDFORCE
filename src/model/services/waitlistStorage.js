// MODEL — persistência local da lista de espera (localStorage). Sem React.
const STORAGE_KEY = 'speedforce_waitlist'

export function normalizeEmail(email) {
  return String(email).trim().toLowerCase()
}

export function getWaitlist() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function isEmailRegistered(email) {
  const target = normalizeEmail(email)
  return getWaitlist().some((entry) => normalizeEmail(entry.email) === target)
}

// Salva o registro e devolve-o com a posição na fila (total salvo + 1).
export function saveWaitlistEntry({ name, email, edition }) {
  const list = getWaitlist()
  const entry = {
    name,
    email: normalizeEmail(email),
    edition,
    position: list.length + 1,
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...list, entry]))
  return entry
}
