// ═══════════════════════════════════════════
//  Habibi BOT — Konfigurasi
// ═══════════════════════════════════════════

const config = {
  // Nama bot
  botName: 'Habibi BOT',

  // Prefix command (bisa diubah ke '!' atau '/' dll)
  prefix: '.',

  // Nomor owner (tanpa +, contoh: 628131919213)
  ownerNumber: '628131919213',

  // URL API Key Server (website untuk validasi API key)
  apiKeyServerUrl: process.env.APIKEY_SERVER_URL || 'http://localhost:3000',

  // API key bot ini (didapat dari website API key)
  apiKey: process.env.BOT_API_KEY || '',

  // Pairing code mode (true = pakai pairing code, false = pakai QR)
  usePairingCode: true,

  // Nomor WhatsApp untuk pairing (tanpa +)
  phoneNumber: process.env.PHONE_NUMBER || '',

  // Session folder
  sessionPath: './session',

  // Log level
  logLevel: 'silent',
}

export default config
