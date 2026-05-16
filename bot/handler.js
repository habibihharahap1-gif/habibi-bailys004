// ═══════════════════════════════════════════
//  Habibi BOT — Command Handler
// ═══════════════════════════════════════════

import { downloadMediaMessage } from '@whiskeysockets/baileys'

const startTime = Date.now()

// ── Daftar command ────────────────────────────────────────────
const commands = {
  menu: {
    description: 'Tampilkan daftar menu',
    category: 'Umum',
    handler: cmdMenu,
  },
  ping: {
    description: 'Cek apakah bot aktif',
    category: 'Umum',
    handler: cmdPing,
  },
  info: {
    description: 'Info tentang bot',
    category: 'Umum',
    handler: cmdInfo,
  },
  runtime: {
    description: 'Cek berapa lama bot sudah berjalan',
    category: 'Umum',
    handler: cmdRuntime,
  },
  sticker: {
    description: 'Buat sticker dari gambar (reply gambar)',
    category: 'Tools',
    handler: cmdSticker,
  },
  owner: {
    description: 'Info kontak owner',
    category: 'Umum',
    handler: cmdOwner,
  },
  tagall: {
    description: 'Tag semua member grup',
    category: 'Grup',
    handler: cmdTagAll,
  },
}

// ── Handler utama ─────────────────────────────────────────────
export async function handleCommand(ctx) {
  const { command } = ctx
  const cmd = commands[command]

  if (!cmd) {
    return // Command tidak dikenali, abaikan saja
  }

  try {
    await cmd.handler(ctx)
  } catch (err) {
    console.error(`[ERROR] Command ${command}:`, err.message)
    await ctx.sock.sendMessage(ctx.jid, {
      text: `[!] Terjadi error saat menjalankan command: ${command}`,
    })
  }
}

// ═══════════════════════════════════════════
//  Command Implementations
// ═══════════════════════════════════════════

// ── .menu ─────────────────────────────────────────────────────
async function cmdMenu(ctx) {
  const { sock, jid, pushName, config } = ctx

  const categories = {}
  for (const [name, cmd] of Object.entries(commands)) {
    if (!categories[cmd.category]) categories[cmd.category] = []
    categories[cmd.category].push({ name, description: cmd.description })
  }

  let menuText = `╭─── *${config.botName}* ───\n`
  menuText += `│ Halo, *${pushName}*!\n`
  menuText += `│ Prefix: *${config.prefix}*\n`
  menuText += `╰────────────────────\n\n`

  for (const [category, cmds] of Object.entries(categories)) {
    menuText += `╭─── *${category}* ───\n`
    for (const cmd of cmds) {
      menuText += `│ ${config.prefix}${cmd.name} — ${cmd.description}\n`
    }
    menuText += `╰────────────────────\n\n`
  }

  menuText += `_Powered by @whiskeysockets/baileys_`

  await sock.sendMessage(jid, { text: menuText })
}

// ── .ping ─────────────────────────────────────────────────────
async function cmdPing(ctx) {
  const { sock, jid } = ctx
  const start = Date.now()
  await sock.sendMessage(jid, { text: `🏓 Pong!\nSpeed: ${Date.now() - start}ms` })
}

// ── .info ─────────────────────────────────────────────────────
async function cmdInfo(ctx) {
  const { sock, jid, config } = ctx

  const info = `╭─── *Bot Info* ───
│ Nama    : ${config.botName}
│ Version : 1.0.0
│ Library : @whiskeysockets/baileys
│ Platform: Node.js ${process.version}
│ Memory  : ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB
│ OS      : ${process.platform}
╰────────────────────

_Powered by @whiskeysockets/baileys_`

  await sock.sendMessage(jid, { text: info })
}

// ── .runtime ──────────────────────────────────────────────────
async function cmdRuntime(ctx) {
  const { sock, jid } = ctx
  const uptime = Date.now() - startTime
  const seconds = Math.floor(uptime / 1000) % 60
  const minutes = Math.floor(uptime / (1000 * 60)) % 60
  const hours = Math.floor(uptime / (1000 * 60 * 60)) % 24
  const days = Math.floor(uptime / (1000 * 60 * 60 * 24))

  await sock.sendMessage(jid, {
    text: `*Runtime:* ${days}d ${hours}h ${minutes}m ${seconds}s`,
  })
}

// ── .sticker ──────────────────────────────────────────────────
async function cmdSticker(ctx) {
  const { sock, jid, msg } = ctx

  const quotedMsg = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage
  const imageMsg = msg.message?.imageMessage || quotedMsg?.imageMessage

  if (!imageMsg) {
    await sock.sendMessage(jid, {
      text: 'Reply/kirim gambar dengan caption .sticker',
    })
    return
  }

  try {
    const mediaMsg = msg.message?.imageMessage
      ? msg
      : { key: msg.key, message: quotedMsg }
    const buffer = await downloadMediaMessage(mediaMsg, 'buffer', {})
    await sock.sendMessage(jid, {
      sticker: buffer,
      mimetype: 'image/webp',
    })
  } catch {
    await sock.sendMessage(jid, {
      text: '[!] Gagal membuat sticker. Coba lagi.',
    })
  }
}

// ── .owner ────────────────────────────────────────────────────
async function cmdOwner(ctx) {
  const { sock, jid, config } = ctx

  await sock.sendMessage(jid, {
    text: `*Owner:* wa.me/${config.ownerNumber}`,
  })
}

// ── .tagall ───────────────────────────────────────────────────
async function cmdTagAll(ctx) {
  const { sock, jid, msg, sender, isGroup, config } = ctx

  if (!isGroup) {
    await sock.sendMessage(jid, { text: 'Command ini hanya untuk grup!' })
    return
  }

  // Cek apakah sender adalah admin
  const groupMetadata = await sock.groupMetadata(jid)
  const admins = groupMetadata.participants
    .filter(p => p.admin === 'admin' || p.admin === 'superadmin')
    .map(p => p.id)

  if (!admins.includes(sender) && !sender.includes(config.ownerNumber)) {
    await sock.sendMessage(jid, { text: 'Hanya admin yang bisa pakai command ini!' })
    return
  }

  const participants = groupMetadata.participants
  let text = `*── Tag All ──*\n\n`
  const mentions = []

  for (const p of participants) {
    text += `@${p.id.split('@')[0]}\n`
    mentions.push(p.id)
  }

  await sock.sendMessage(jid, { text, mentions })
}
