// ═══════════════════════════════════════════════════════════════
//  Habibi API Key Server — Website Dashboard
//  Manage API keys untuk Habibi BOT
// ═══════════════════════════════════════════════════════════════

import express from 'express'
import cors from 'cors'
import crypto from 'crypto'
import Database from 'better-sqlite3'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3000
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'habibi123'

// ── Middleware ─────────────────────────────────────────────────
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.static(join(__dirname, 'public')))

// ── Database Setup ────────────────────────────────────────────
const db = new Database(join(__dirname, 'database.db'))

db.exec(`
  CREATE TABLE IF NOT EXISTS api_keys (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    key TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'active',
    requests INTEGER DEFAULT 0,
    max_requests INTEGER DEFAULT 1000,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME DEFAULT NULL
  )
`)

// ── Helper: Generate API Key ──────────────────────────────────
function generateApiKey() {
  const prefix = 'hb'
  const key = crypto.randomBytes(24).toString('hex')
  return `${prefix}_${key}`
}

// ── Helper: Auth Middleware ───────────────────────────────────
function requireAuth(req, res, next) {
  const password = req.headers['x-admin-password'] || req.query.password
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Unauthorized. Password salah.' })
  }
  next()
}

// ═══════════════════════════════════════════
//  API Routes
// ═══════════════════════════════════════════

// ── GET /api/keys — List semua API keys ───────────────────────
app.get('/api/keys', requireAuth, (req, res) => {
  const keys = db.prepare('SELECT * FROM api_keys ORDER BY created_at DESC').all()
  res.json({ success: true, data: keys })
})

// ── POST /api/keys — Generate API key baru ────────────────────
app.post('/api/keys', requireAuth, (req, res) => {
  const { name, max_requests, expires_days } = req.body

  if (!name) {
    return res.status(400).json({ error: 'Nama wajib diisi.' })
  }

  const key = generateApiKey()
  const expiresAt = expires_days
    ? new Date(Date.now() + expires_days * 24 * 60 * 60 * 1000).toISOString()
    : null

  const stmt = db.prepare(
    'INSERT INTO api_keys (name, key, max_requests, expires_at) VALUES (?, ?, ?, ?)'
  )
  const result = stmt.run(name, key, max_requests || 1000, expiresAt)

  res.json({
    success: true,
    data: {
      id: result.lastInsertRowid,
      name,
      key,
      max_requests: max_requests || 1000,
      expires_at: expiresAt,
    },
  })
})

// ── DELETE /api/keys/:id — Hapus API key ──────────────────────
app.delete('/api/keys/:id', requireAuth, (req, res) => {
  const { id } = req.params
  const result = db.prepare('DELETE FROM api_keys WHERE id = ?').run(id)

  if (result.changes === 0) {
    return res.status(404).json({ error: 'API key tidak ditemukan.' })
  }

  res.json({ success: true, message: 'API key berhasil dihapus.' })
})

// ── PATCH /api/keys/:id/toggle — Toggle status aktif/nonaktif ─
app.patch('/api/keys/:id/toggle', requireAuth, (req, res) => {
  const { id } = req.params
  const key = db.prepare('SELECT * FROM api_keys WHERE id = ?').get(id)

  if (!key) {
    return res.status(404).json({ error: 'API key tidak ditemukan.' })
  }

  const newStatus = key.status === 'active' ? 'inactive' : 'active'
  db.prepare('UPDATE api_keys SET status = ? WHERE id = ?').run(newStatus, id)

  res.json({ success: true, status: newStatus })
})

// ── POST /api/keys/verify — Verifikasi API key (untuk bot) ───
app.post('/api/keys/verify', (req, res) => {
  const { key } = req.body

  if (!key) {
    return res.status(400).json({ valid: false, error: 'API key wajib diisi.' })
  }

  const apiKey = db.prepare('SELECT * FROM api_keys WHERE key = ?').get(key)

  if (!apiKey) {
    return res.json({ valid: false, error: 'API key tidak ditemukan.' })
  }

  if (apiKey.status !== 'active') {
    return res.json({ valid: false, error: 'API key nonaktif.' })
  }

  if (apiKey.expires_at && new Date(apiKey.expires_at) < new Date()) {
    return res.json({ valid: false, error: 'API key sudah expired.' })
  }

  if (apiKey.requests >= apiKey.max_requests) {
    return res.json({ valid: false, error: 'API key sudah melebihi batas request.' })
  }

  // Increment request count
  db.prepare('UPDATE api_keys SET requests = requests + 1 WHERE id = ?').run(apiKey.id)

  res.json({
    valid: true,
    name: apiKey.name,
    requests: apiKey.requests + 1,
    max_requests: apiKey.max_requests,
  })
})

// ── GET /api/stats — Statistik dashboard ──────────────────────
app.get('/api/stats', requireAuth, (req, res) => {
  const total = db.prepare('SELECT COUNT(*) as count FROM api_keys').get()
  const active = db.prepare("SELECT COUNT(*) as count FROM api_keys WHERE status = 'active'").get()
  const totalRequests = db.prepare('SELECT SUM(requests) as total FROM api_keys').get()

  res.json({
    success: true,
    data: {
      total_keys: total.count,
      active_keys: active.count,
      total_requests: totalRequests.total || 0,
    },
  })
})

// ── Serve HTML Dashboard ──────────────────────────────────────
app.get('/', (req, res) => {
  res.sendFile(join(__dirname, 'public', 'index.html'))
})

// ── Start Server ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('═══════════════════════════════════════')
  console.log('  Habibi API Key Server')
  console.log(`  Running on http://localhost:${PORT}`)
  console.log(`  Admin Password: ${'*'.repeat(ADMIN_PASSWORD.length)}`)
  console.log('═══════════════════════════════════════')
})
