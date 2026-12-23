import express from 'express'
import cors from 'cors'
import { DatabaseSync } from 'node:sqlite'

const app = express()
const port = Number(process.env.API_PORT ?? 3001)
const database = new DatabaseSync('bmsce-residence.sqlite')

database.exec(`
  CREATE TABLE IF NOT EXISTS application_state (
    id TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )
`)

app.use(cors())
app.use(express.json({ limit: '10mb' }))

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', database: 'bmsce-residence.sqlite' })
})

app.get('/api/state', (_request, response) => {
  const row = database.prepare('SELECT value FROM application_state WHERE id = ?').get('shared')
  response.json(row ? JSON.parse(row.value) : null)
})

app.put('/api/state', (request, response) => {
  if (!request.body || typeof request.body !== 'object') {
    response.status(400).json({ error: 'State must be a JSON object.' })
    return
  }

  database.prepare(`
    INSERT INTO application_state (id, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      value = excluded.value,
      updated_at = excluded.updated_at
  `).run('shared', JSON.stringify(request.body), new Date().toISOString())

  response.json({ saved: true })
})

app.listen(port, () => {
  console.log(`BMSCE Residence API running at http://localhost:${port}`)
})
