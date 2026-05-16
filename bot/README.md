# Habibi BOT — WhatsApp Bot

WhatsApp Bot menggunakan **@whiskeysockets/baileys** (original) versi terbaru.

## Fitur

- Pairing Code (tanpa scan QR)
- Command Handler dengan prefix
- Auto-reconnect
- Validasi API Key (opsional, dari website API Key)
- Commands: `.menu`, `.ping`, `.info`, `.runtime`, `.sticker`, `.owner`, `.tagall`

## Instalasi

```bash
cd bot
npm install
```

## Konfigurasi

Edit file `config.js`:

```js
const config = {
  botName: 'Habibi BOT',        // Nama bot
  prefix: '.',                    // Prefix command
  ownerNumber: '628xxx',          // Nomor owner (tanpa +)
  usePairingCode: true,           // true = pairing code, false = QR
  phoneNumber: '628xxx',          // Nomor untuk pairing
}
```

Atau pakai environment variable:

```bash
PHONE_NUMBER=628131919213 node index.js
```

## Menjalankan Bot

```bash
npm start
```

Bot akan menampilkan **pairing code** di terminal. Masukkan kode tersebut di WhatsApp:
**Settings > Linked Devices > Link a Device**

## Integrasi API Key (Opsional)

Jika ingin validasi API key sebelum bot jalan:

```bash
BOT_API_KEY=hb_xxxx APIKEY_SERVER_URL=http://localhost:3000 npm start
```

API key didapat dari website API Key Manager (`../website/`).

## Daftar Command

| Command     | Deskripsi                          |
|------------|-------------------------------------|
| `.menu`    | Tampilkan daftar menu               |
| `.ping`    | Cek apakah bot aktif                |
| `.info`    | Info tentang bot                    |
| `.runtime` | Cek uptime bot                      |
| `.sticker` | Buat sticker dari gambar            |
| `.owner`   | Info kontak owner                   |
| `.tagall`  | Tag semua member grup (admin only)  |
