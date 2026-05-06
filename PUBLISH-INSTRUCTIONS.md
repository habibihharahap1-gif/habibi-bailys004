# habibi-baileys — Publish Instructions

Fork sudah siap dipublish. Tinggal **kamu** yang publish pakai akun npm + GitHub kamu sendiri.

> **Cara cepat (recommended):** pakai GitHub Actions workflow yang sudah di-setup
> di `.github/workflows/publish.yml`. Lihat section
> [**Auto-publish via GitHub Actions**](#auto-publish-via-github-actions) di
> bawah. Token npm disimpan di repo Secrets (aman) — bukan di-commit ke repo.

## ⚠️ Wajib lakukan dulu — keamanan

Token npm & GitHub yang sebelumnya kamu kirim di chat sudah ke-expose di log sistem.
Sebelum apa-apa, **revoke** dulu:

1. **NPM token lama**: https://www.npmjs.com/settings/<username>/tokens → hapus token yang ujungnya `...HPKv`.
2. **GitHub PAT lama**: https://github.com/settings/tokens → hapus token yang dimulai `ghp_BVit...`.

Lalu generate token baru:

- **NPM** (untuk publish): https://www.npmjs.com/settings/<username>/tokens → **Generate New Token → Granular Access Token** dengan scope **"Read and write" untuk packages owned by `<username>`**.
- **GitHub PAT** (untuk push repo): https://github.com/settings/tokens → **Fine-grained PAT** dengan scope **`Contents: read and write`** untuk repo `habibi-developer/habibi-baileys`.

## 📋 Langkah publish

### 1. Buat repo di GitHub
1. Buka https://github.com/new
2. Owner: akun GitHub kamu (mis. `habibi-developer`)
3. Repository name: `habibi-baileys`
4. Visibility: **Public** (wajib kalau mau di-install via `npm install` tanpa auth) atau Private (harus pakai `npm` paid scope).
5. **JANGAN** centang "Initialize with README" (karena kita sudah punya).
6. Klik **Create repository**.

### 2. Push folder ini ke repo

Dari folder `habibi-baileys/` (yang isinya file ini):

```bash
git init -b main
git add -A
git commit -m "feat: initial habibi-baileys 1.0.0 (fork of ourin-baileys 0.7.9 / Baileys v7 RC9)"
git remote add origin https://<USERNAME>:<NEW_GITHUB_PAT>@github.com/<USERNAME>/habibi-baileys.git
git push -u origin main
```

> Ganti `<USERNAME>` & `<NEW_GITHUB_PAT>` dengan yang kamu generate di atas.

### 3. Login & publish ke npm

```bash
# (a) login pakai token baru
npm config set //registry.npmjs.org/:_authToken=<NEW_NPM_TOKEN>

# (b) verify auth
npm whoami    # harus return username kamu

# (c) publish
npm publish --access public
```

Output sukses:
```
+ habibi-baileys@1.0.0
```

### 4. Verifikasi published

```bash
npm view habibi-baileys
```
atau cek di browser: https://www.npmjs.com/package/habibi-baileys

### 5. Pakai di Habibi Asisten / Habibi BOT

Edit `package.json` proyek bot kamu:

```json
{
  "dependencies": {
    "baileys": "npm:habibi-baileys@^1.0.0"
  }
}
```

Lalu:
```bash
npm install
```

Kode `import makeWASocket from 'baileys'` di bot kamu **tetap kerja tanpa diubah** karena pakai alias.

## 🤖 Auto-publish via GitHub Actions

Workflow di `.github/workflows/publish.yml` akan **auto-publish** setiap kali
kamu push git tag `v*` (mis. `v1.0.0`, `v1.2.3-beta.1`).

### Setup sekali (5 menit)

1. **Generate npm token baru** (Granular Access Token):
   - Buka https://www.npmjs.com/settings/<username>/tokens
   - **Generate New Token** → **Granular Access Token**
   - Permission: **"Read and write"** untuk packages owned by `<username>`
   - Copy token (`npm_...`) — JANGAN paste di chat / commit ke repo.

2. **Add token ke repo Secrets**:
   - Buka https://github.com/habibihharahap1-gif/habibi-bailys004/settings/secrets/actions
   - Klik **New repository secret**
   - Name: **`NPM_TOKEN`**
   - Secret: paste token tadi
   - **Add secret**

### Cara publish (tiap mau rilis versi baru)

```bash
# 1. Bump version di package.json (mis. 1.0.0 → 1.0.1)
npm version patch    # atau: minor, major
# command ini juga otomatis bikin git tag v1.0.1

# 2. Push commit + tag
git push origin init --tags

# 3. Done. GitHub Actions akan auto-trigger & publish.
#    Cek progress di:
#    https://github.com/habibihharahap1-gif/habibi-bailys004/actions
```

Kalau publish gagal (mis. version udah ada), workflow akan exit error & kasih tahu di Actions log.

### Manual publish (tanpa tag)

Bisa juga trigger manual dari GitHub UI:
- Buka tab **Actions** → workflow **"Publish to npm"** → **Run workflow**
- Centang `dry_run` kalau cuma mau test (ga publish beneran).

---

## 🔄 Maintain fork (sync upstream)

Kalau `ourin-baileys` rilis versi baru:

```bash
git remote add ourin https://github.com/LuckyArch/ourin-baileys.git
git fetch ourin
# manual review changes, cherry-pick yang aman, atau:
git merge ourin/main --allow-unrelated-histories
# resolve conflict (mostly package.json branding stays yours)
# bump version di package.json (1.0.0 → 1.1.0)
npm publish
```

## ❓ Troubleshooting

### `npm publish` error: 403 Forbidden
- Pastikan nama `habibi-baileys` belum diambil orang lain (saya sudah cek 6 Mei 2026: available).
- Pastikan token punya scope **publish/write**.

### `npm publish` error: 402 Payment Required
- Berarti kamu set as private/restricted. Tambahkan `--access public`.

### `npm publish` error: Cannot publish over the previously published versions
- Bump version di `package.json` (mis. `1.0.0` → `1.0.1`) lalu publish ulang. Versi yang sama gak bisa di-overwrite di npm.
