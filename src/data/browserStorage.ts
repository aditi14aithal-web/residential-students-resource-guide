import { addDays, daysBetween, isoDay } from '../lib/dates'
import type { HostelData, RecordOf, Section, User } from '../types'
import type { Storage } from './storage'

/**
 * The online version has no Java server. It reads the sample data from demo-data.json
 * and keeps only the changes of this visitor in the browser.
 */
const KEY = 'bmsce-changes'
type Changes = Partial<Record<Section, Record<string, unknown>>>

const readChanges = (): Changes => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Changes
  } catch {
    return {}
  }
}

function writeChange(section: Section, id: string, record: unknown) {
  const changes = readChanges()
  changes[section] = { ...changes[section], [id]: record }
  try {
    localStorage.setItem(KEY, JSON.stringify(changes))
  } catch {
    throw new Error('The browser storage is full. Remove the photo and try again.')
  }
}

/** Moves all sample dates forward, so the demo always looks like today. */
export function moveDates(data: HostelData, days: number): HostelData {
  const now = Date.now()
  const day = (value: string) => addDays(value, days)
  const time = (value: string) => new Date(Math.min(now, new Date(value).getTime() + days * 86_400_000)).toISOString()
  return {
    ...data,
    complaints: data.complaints.map((item) => ({ ...item, createdAt: time(item.createdAt) })),
    leaves: data.leaves.map((item) => ({ ...item, createdAt: time(item.createdAt), start: day(item.start), end: day(item.end) })),
    laundry: data.laundry.map((item) => ({ ...item, createdAt: time(item.createdAt), collection: day(item.collection) })),
    notices: data.notices.map((item) => ({ ...item, createdAt: time(item.createdAt) })),
    events: data.events.map((item) => ({ ...item, date: day(item.date) })),
    posts: data.posts.map((item) => ({ ...item, createdAt: time(item.createdAt) })),
  }
}

let sample: Promise<HostelData> | null = null

function loadSample(): Promise<HostelData> {
  sample ??= fetch('/demo-data.json').then(async (response) => {
    if (!response.ok) throw new Error('The sample data did not load. Refresh the page.')
    const { baseDate, ...data } = await response.json() as HostelData & { baseDate: string }
    return moveDates(data, daysBetween(baseDate, isoDay()))
  }).catch((reason) => {
    sample = null
    throw reason
  })
  return sample
}

async function loadAll(): Promise<HostelData> {
  const data = await loadSample()
  const changes = readChanges()
  const merge = <S extends Section>(section: S): HostelData[S] => {
    const changed = changes[section] ?? {}
    const kept = (data[section] as { id: string }[]).filter((item) => !(item.id in changed))
    return [...kept, ...Object.values(changed).filter(Boolean)] as HostelData[S]
  }
  return {
    users: merge('users'), hostels: merge('hostels'), complaints: merge('complaints'),
    leaves: merge('leaves'), laundry: merge('laundry'), notices: merge('notices'),
    events: merge('events'), posts: merge('posts'), menu: merge('menu'),
  }
}

/** The same limits as the Java classes Student, Warden and Admin. */
function visibleTo(user: User, data: HostelData): HostelData {
  if (user.role === 'Admin') return data
  const sees = (item: { student: string; hostel: string }) => item.hostel === user.hostel && (user.role === 'Warden' || item.student === user.name)
  return {
    ...data,
    users: data.users.filter((item) => item.id === user.id || (item.hostel === user.hostel && (user.role === 'Warden' || item.role === 'Warden'))),
    complaints: data.complaints.filter(sees),
    leaves: data.leaves.filter(sees),
    laundry: data.laundry.filter(sees),
  }
}

export const browserStorage: Storage = {
  kind: 'browser',
  summary: async () => {
    const data = await loadAll()
    const total = data.complaints.length + data.leaves.length + data.laundry.length
    const open = data.complaints.filter((item) => item.status !== 'Resolved').length
      + data.leaves.filter((item) => item.status === 'Pending').length
      + data.laundry.filter((item) => item.status !== 'Delivered').length
    return {
      students: data.users.filter((item) => item.role === 'Student').length,
      hostels: data.hostels.length,
      closedPercent: Math.round((100 * (total - open)) / total),
    }
  },
  signIn: async (email, role) => {
    const { users } = await loadAll()
    const account = users.find((item) => item.role === role && item.email.toLowerCase() === email.trim().toLowerCase())
    if (!account) throw new Error(`No ${role} account has this email address.`)
    return account
  },
  load: async (user) => visibleTo(user, await loadAll()),
  save: async <S extends Section>(_user: User, section: S, record: RecordOf<S>) => {
    if (section === 'users') {
      const { email } = record as User
      const { users } = await loadAll()
      if (users.some((item) => item.id !== record.id && item.email.toLowerCase() === email.toLowerCase())) throw new Error('This email address already has an account')
    }
    writeChange(section, record.id, record)
  },
  remove: async (_user, section, id) => writeChange(section, id, null),
}
