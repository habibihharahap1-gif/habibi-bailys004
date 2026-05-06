# habibi-baileys

> **Modded Baileys v7 untuk Habibi BOT.**
> Interactive Messages · Album · Newsletter · AI Rich Response.

[![npm version](https://img.shields.io/npm/v/habibi-baileys?color=CB3837&logo=npm&logoColor=white&style=for-the-badge)](https://www.npmjs.com/package/habibi-baileys)
[![License](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20.0.0-339933?logo=node.js&logoColor=white&style=for-the-badge)](https://nodejs.org)
[![ESM](https://img.shields.io/badge/ESM-only-F7DF1E?logo=javascript&logoColor=black&style=for-the-badge)](#)

---

**A production-ready fork** of:
1. [`WhiskeySockets/Baileys`](https://github.com/WhiskeySockets/Baileys) v7 RC9 (upstream).
2. [`LuckyArch/ourin-baileys`](https://github.com/LuckyArch/ourin-baileys) 0.7.x (intermediate fork yang nambah interactive message native, album, newsletter, AI rich response).

Disesuaikan untuk ekosistem **Habibi BOT** dan ditulis ulang brandingnya. Semua kredit ke maintainer asli — lihat [LICENSE](LICENSE).

---

## ✨ Fitur

- ✅ Pairing code (selain QR scan)
- ✅ Multi-device socket
- ✅ Interactive button & list message native (Android-friendly)
- ✅ Album / carousel message
- ✅ Newsletter channel support
- ✅ AI rich response (Meta AI style cards)
- ✅ Sticker / WebP message helpers
- ✅ High-performance binary protocol via [`whatsapp-rust-bridge`](https://www.npmjs.com/package/whatsapp-rust-bridge) (Rust + WASM)
- ✅ ESM only · Node ≥ 20

## 📦 Instalasi

### Dari npm

```bash
npm i habibi-baileys
```

### Pakai sebagai alias `baileys` (drop-in untuk bot existing)

Edit `package.json`:
```json
{
  "dependencies": {
    "baileys": "npm:habibi-baileys@^1.0.0"
  }
}
```
Lalu `npm install`. Kode `import makeWASocket from 'baileys'` tetap jalan tanpa diubah.

## 🚀 Quick start

```js
import { default as makeWASocket, useMultiFileAuthState, DisconnectReason } from 'habibi-baileys';
import { Boom } from '@hapi/boom';

const { state, saveCreds } = await useMultiFileAuthState('./session');
const sock = makeWASocket({ auth: state, printQRInTerminal: false });

sock.ev.on('creds.update', saveCreds);

sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
  if (connection === 'close') {
    const shouldReconnect = (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
    if (shouldReconnect) makeWASocket({ auth: state });
  }
});

sock.ev.on('messages.upsert', async ({ messages }) => {
  for (const m of messages) {
    if (!m.message || m.key.fromMe) continue;
    await sock.sendMessage(m.key.remoteJid, { text: 'Hello dari Habibi BOT!' });
  }
});
```

## 💬 Pairing code (tanpa QR)

```js
const sock = makeWASocket({ auth: state, printQRInTerminal: false });

if (!sock.authState.creds.registered) {
  const phoneNumber = '628131919213'; // tanpa +
  const code = await sock.requestPairingCode(phoneNumber);
  console.log('Pairing code:', code);
}
```

## 🎛 Interactive button (native)

```js
await sock.habibi.handleInteractiveButtons({
  body: 'Pilih menu di bawah:',
  buttons: [
    { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: 'Menu', id: '.menu' }) },
    { name: 'cta_url',     buttonParamsJson: JSON.stringify({ display_text: 'Web',  url: 'https://habibi-store-market.vercel.app' }) },
  ],
}, jid, msg);
```

> Catatan: `sock.habibi` adalah alias dari `sock.ourin` (legacy nama dari fork sebelumnya). Keduanya merujuk ke instance Dugong yang sama.

## ⚖️ License & Credits

MIT — lihat [LICENSE](LICENSE).

- Original Baileys © Rajeh Taher / WhiskeySockets — https://github.com/WhiskeySockets/Baileys
- ourin-baileys fork © LuckyArch — https://github.com/LuckyArch/ourin-baileys
- habibi-baileys fork © Habibi Developer — https://habibi-store-market.vercel.app

Semua hak cipta original tetap dipegang oleh maintainer aslinya. Fork ini hanya rebrand untuk Habibi BOT ecosystem.
