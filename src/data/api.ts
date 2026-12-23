export async function getServerState<T>(): Promise<T | null> {
  const response = await fetch('/api/state')
  if (!response.ok) throw new Error(`Database request failed: ${response.status}`)
  return response.json() as Promise<T | null>
}

export async function putServerState(state: unknown): Promise<void> {
  const response = await fetch('/api/state', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(state),
  })
  if (!response.ok) throw new Error(`Database save failed: ${response.status}`)
}
