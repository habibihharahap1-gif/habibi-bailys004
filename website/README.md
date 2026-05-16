# Habibi API Key Manager — Website Dashboard

Website dashboard untuk generate & manage API Key bot WhatsApp.

## Fitur

- Login admin dengan password
- Generate API key baru
- Lihat daftar semua API key
- Aktifkan / nonaktifkan key
- Hapus key
- Statistik dashboard (total keys, active keys, total requests)
- API endpoint untuk verifikasi key dari bot
- Limit request & expiry date

## Instalasi

```bash
cd website
npm install
```

## Menjalankan Server

```bash
npm start
```

Server berjalan di `http://localhost:3000`

## Konfigurasi

Environment variable:

| Variable         | Default      | Deskripsi              |
|-----------------|--------------|------------------------|
| `PORT`          | `3000`       | Port server            |
| `ADMIN_PASSWORD`| `habibi123`  | Password login admin   |

Contoh:

```bash
PORT=3000 ADMIN_PASSWORD=passwordkamu npm start
```

## API Endpoints

| Method   | Endpoint                | Auth | Deskripsi                    |
|----------|------------------------|------|------------------------------|
| `GET`    | `/api/keys`            | Ya   | List semua API keys          |
| `POST`   | `/api/keys`            | Ya   | Generate API key baru        |
| `DELETE` | `/api/keys/:id`        | Ya   | Hapus API key                |
| `PATCH`  | `/api/keys/:id/toggle` | Ya   | Toggle status aktif/nonaktif |
| `POST`   | `/api/keys/verify`     | Tidak| Verifikasi API key (untuk bot)|
| `GET`    | `/api/stats`           | Ya   | Statistik dashboard          |

### Autentikasi

Kirim password via query parameter `?password=xxx` atau header `X-Admin-Password`.

### Contoh: Verifikasi Key dari Bot

```bash
curl -X POST http://localhost:3000/api/keys/verify \
  -H "Content-Type: application/json" \
  -d '{"key": "hb_xxxxxxxxxxxx"}'
```

Response:
```json
{
  "valid": true,
  "name": "Bot Utama",
  "requests": 1,
  "max_requests": 1000
}
```
