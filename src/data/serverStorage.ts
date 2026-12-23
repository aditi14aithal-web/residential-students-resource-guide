import type { HostelData, Summary, User } from '../types'
import type { Storage } from './storage'

/** Sends each operation to the Java server. */
async function call<T>(method: string, path: string, user?: User, body?: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api/${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(user && { 'X-User-Id': user.id }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error('The hostel server does not answer. Start it and try again.')
  }
  const answer = await response.json().catch(() => null) as (T & { error?: string }) | null
  if (!response.ok || answer === null) throw new Error(answer?.error ?? `Server error ${response.status}`)
  return answer
}

export const serverStorage: Storage = {
  kind: 'server',
  summary: () => call<Summary>('GET', 'summary'),
  signIn: (email, role) => call<User>('POST', 'login', undefined, { email, role }),
  load: (user) => call<HostelData>('GET', 'state', user),
  save: async (user, section, record) => {
    await call('PUT', `records/${section}/${encodeURIComponent(record.id)}`, user, record)
  },
  remove: async (user, section, id) => {
    await call('DELETE', `records/${section}/${encodeURIComponent(id)}`, user)
  },
}
