// ═══════════════════════════════════════════════════════════════
//  Habibi BOT — WhatsApp Bot menggunakan @whiskeysockets/baileys
//  Fitur: Pairing Code, Command Handler, Auto-reply, API Key
// ═══════════════════════════════════════════════════════════════

import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
} from '@whiskeysockets/baileys'
import pino from 'pino'
import fs from 'fs'
import config from './config.js'
import { handleCommand } from './handler.js'

const logger = pino({ level: config.logLevel })
let reconnectAttempts = 0
const MAX_RECONNECT_DELAY = 60000

// ── Validasi API Key (opsional) ──────────────────────────────
async function validateApiKey() {
  if (!config.apiKey) {
    console.log('[!] BOT_API_KEY belum diset. Bot jalan tanpa validasi API key.')
    console.log('    Set environment variable BOT_API_KEY untuk mengaktifkan.')
    return true
  }

  try {
    const res = await fetch(`${config.apiKeyServerUrl}/api/keys/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: config.apiKey }),
    })
    const data = await res.json()
    if (data.valid) {
      console.log('[✓] API Key valid! Bot diizinkan berjalan.')
      return true
    } else {
      console.log('[✗] API Key tidak valid! Hubungi admin untuk mendapatkan key.')
      return false
    }
  } catch {
    console.log('[!] Tidak bisa konek ke API Key server. Bot jalan tanpa validasi.')
    return true
  }
}

// ── Koneksi WhatsApp ─────────────────────────────────────────
async function startBot(isReconnect = false) {
  if (!isReconnect) {
    const isValid = await validateApiKey()
    if (!isValid) {
      process.exit(1)
    }
  }

  if (!fs.existsSync(config.sessionPath)) {
    fs.mkdirSync(config.sessionPath, { recursive: true })
  }

  const { state, saveCreds } = await useMultiFileAuthState(config.sessionPath)
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    version,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    logger,
    printQRInTerminal: !config.usePairingCode,
    browser: [config.botName, 'Chrome', '120.0.0'],
  })

  // ── Pairing Code ────────────────────────────────────────────
  if (config.usePairingCode && !sock.authState.creds.registered) {
    const phoneNumber = config.phoneNumber || config.ownerNumber
    if (!phoneNumber) {
      console.log('[✗] Nomor telepon belum diset!')
      console.log('    Set PHONE_NUMBER di environment variable atau config.js')
      process.exit(1)
    }

    console.log(`[*] Meminta pairing code untuk ${phoneNumber}...`)

    // Tunggu koneksi websocket terbuka
    await new Promise(resolve => setTimeout(resolve, 3000))

    try {
      const code = await sock.requestPairingCode(phoneNumber)
      console.log('═══════════════════════════════════════')
      console.log(`  PAIRING CODE: ${code}`)
      console.log('═══════════════════════════════════════')
      console.log('Masukkan kode ini di WhatsApp:')
      console.log('Settings > Linked Devices > Link a Device')
    } catch (err) {
      console.log('[✗] Gagal mendapatkan pairing code:', err.message)
    }
  }

  // ── Event: Connection Update ────────────────────────────────
  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update

    if (qr && !config.usePairingCode) {
      console.log('[*] Scan QR code di terminal...')
    }

    if (connection === 'open') {
      reconnectAttempts = 0
      console.log('═══════════════════════════════════════')
      console.log(`  ${config.botName} TERHUBUNG!`)
      console.log('═══════════════════════════════════════')
      console.log(`  Prefix   : ${config.prefix}`)
      console.log(`  Owner    : ${config.ownerNumber}`)
      console.log('═══════════════════════════════════════')
    }

    if (connection === 'close') {
      const statusCode = (lastDisconnect?.error)?.output?.statusCode
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut

      console.log(`[!] Koneksi terputus. Status: ${statusCode}`)

      if (shouldReconnect) {
        reconnectAttempts++
        const delay = Math.min(3000 * Math.pow(2, reconnectAttempts - 1), MAX_RECONNECT_DELAY)
        console.log(`[*] Reconnecting in ${delay / 1000}s... (attempt ${reconnectAttempts})`)
        setTimeout(() => startBot(true), delay)
      } else {
        console.log('[✗] Logged out. Hapus folder session dan jalankan ulang.')
      }
    }
  })

  // ── Event: Credentials Update ───────────────────────────────
  sock.ev.on('creds.update', saveCreds)

  // ── Event: Messages ─────────────────────────────────────────
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return

    for (const msg of messages) {
      if (!msg.message) continue
      if (msg.key.fromMe) continue

      const jid = msg.key.remoteJid
      const text =
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text ||
        msg.message.imageMessage?.caption ||
        msg.message.videoMessage?.caption ||
        ''

      const sender = msg.key.participant || msg.key.remoteJid
      const pushName = msg.pushName || 'Unknown'
      const isGroup = jid.endsWith('@g.us')

      console.log(`[MSG] ${isGroup ? '(Group) ' : ''}${pushName}: ${text}`)

      // Cek apakah pesan dimulai dengan prefix
      if (text.startsWith(config.prefix)) {
        const args = text.slice(config.prefix.length).trim().split(/\s+/)
        const command = args.shift().toLowerCase()

        await handleCommand({
          sock,
          msg,
          jid,
          sender,
          pushName,
          command,
          args,
          text,
          isGroup,
          config,
        })
      }
    }
  })
}

// ── Start ─────────────────────────────────────────────────────
console.log('═══════════════════════════════════════')
console.log(`  ${config.botName} v1.0.0`)
console.log('  Powered by @whiskeysockets/baileys')
console.log('═══════════════════════════════════════')

startBot()
