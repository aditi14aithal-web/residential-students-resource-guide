import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { browserStorage } from '../data/browserStorage'
import { serverStorage } from '../data/serverStorage'
import type { Storage } from '../data/storage'
import type { HostelData, RecordOf, Role, Section, Summary, User } from '../types'

const SESSION = 'bmsce-user'

const EMPTY: HostelData = {
  users: [], hostels: [], complaints: [], leaves: [], laundry: [], notices: [], events: [], posts: [], menu: [],
}

interface HostelState extends HostelData {
  user: User | null
  ready: boolean
  kind: Storage['kind'] | null
  summary: Summary | null
  loadError: string
  retry: () => void
  login: (email: string, role: Role) => Promise<void>
  logout: () => void
  /** Saves one record. It gives an error when the storage refuses the change. */
  save: <S extends Section>(section: S, record: RecordOf<S>) => Promise<void>
  remove: (section: Section, id: string) => Promise<void>
}

const HostelContext = createContext<HostelState | null>(null)

function readSession(): User | null {
  try {
    return JSON.parse(localStorage.getItem(SESSION) ?? 'null') as User | null
  } catch {
    return null
  }
}

/** Uses the Java server when it answers. If not, the browser keeps the data. */
async function chooseStorage(): Promise<Storage> {
  try {
    const response = await fetch('/api/health', { signal: AbortSignal.timeout(4000) })
    const answer = await response.json() as { status?: string }
    if (response.ok && answer.status === 'ok') return serverStorage
  } catch {
    // No server: this is normal for the online version.
  }
  return browserStorage
}

const newestFirst = <T extends { createdAt: string }>(items: T[]) => [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

function sorted(data: HostelData): HostelData {
  return {
    ...data,
    complaints: newestFirst(data.complaints),
    leaves: newestFirst(data.leaves),
    laundry: newestFirst(data.laundry),
    notices: newestFirst(data.notices),
    posts: newestFirst(data.posts),
    events: [...data.events].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)),
  }
}

export function HostelProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readSession)
  const [data, setData] = useState<HostelData>(EMPTY)
  const [summary, setSummary] = useState<Summary | null>(null)
  const [ready, setReady] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [storage, setStorage] = useState<Storage | null>(null)
  const latest = useRef(0)

  const logout = useCallback(() => {
    latest.current += 1
    setUser(null)
    setData(EMPTY)
    localStorage.removeItem(SESSION)
  }, [])

  const refresh = useCallback(async (from: Storage, account: User | null) => {
    const turn = ++latest.current
    if (!account) {
      const totals = await from.summary()
      if (turn === latest.current) setSummary(totals)
      return
    }
    const next = sorted(await from.load(account))
    // An older answer must not replace a newer one.
    if (turn === latest.current) setData(next)
  }, [])

  const start = useCallback(async () => {
    setLoadError('')
    try {
      const chosen = await chooseStorage()
      setStorage(chosen)
      const session = readSession()
      try {
        await refresh(chosen, session)
      } catch (reason) {
        if (!session) throw reason
        // The saved account does not exist in this storage. Go to the sign-in page.
        logout()
        await refresh(chosen, null)
      }
      setReady(true)
    } catch (reason) {
      setLoadError(reason instanceof Error ? reason.message : 'The data did not load.')
    }
  }, [refresh, logout])

  useEffect(() => { void start() }, [start])

  // Another person can change the data, so read it again when the user comes back to this tab.
  useEffect(() => {
    if (!storage) return
    const update = () => {
      if (document.visibilityState === 'visible') refresh(storage, user).catch(() => undefined)
    }
    window.addEventListener('focus', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      window.removeEventListener('focus', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [storage, user, refresh])

  const value = useMemo<HostelState>(() => ({
    ...data,
    user,
    ready,
    kind: storage?.kind ?? null,
    summary,
    loadError,
    retry: () => { void start() },
    login: async (email, role) => {
      if (!storage) return
      const account = await storage.signIn(email, role)
      await refresh(storage, account)
      localStorage.setItem(SESSION, JSON.stringify(account))
      setUser(account)
    },
    logout: () => {
      logout()
      if (storage) refresh(storage, null).catch(() => undefined)
    },
    save: async (section, record) => {
      if (!storage || !user) return
      await storage.save(user, section, record)
      await refresh(storage, user)
    },
    remove: async (section, id) => {
      if (!storage || !user) return
      await storage.remove(user, section, id)
      await refresh(storage, user)
    },
  }), [data, user, ready, storage, summary, loadError, start, refresh, logout])

  return <HostelContext.Provider value={value}>{children}</HostelContext.Provider>
}

export function useHostel() {
  const context = useContext(HostelContext)
  if (!context) throw new Error('useHostel must be used within HostelProvider')
  return context
}
