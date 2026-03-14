# SIKAPDA - Sistem Informasi Keuangan, Aset, dan Pendapatan Daerah

SIKAPDA adalah aplikasi **Elektronifikasi Keuangan Daerah** untuk:
- pemungutan pendapatan daerah secara digital,
- monitoring belanja program pemerintah,
- transparansi cashflow masuk dan keluar untuk masyarakat,
- registri aset bernilai tinggi berbasis ledger blockchain simulatif.

## Screenshot
### Landing Page
![Landing Page](docs/screenshots/01-landing.png)

### Portal Transparansi
![Portal Transparansi](docs/screenshots/02-transparansi.png)

### Login
![Login](docs/screenshots/03-login.png)

### Dashboard Internal
![Dashboard Internal](docs/screenshots/04-dashboard.png)

## Fitur Utama
- Dashboard pendapatan vs belanja (cashflow IN/OUT)
- Modul pemungutan pendapatan daerah
- Modul realisasi belanja daerah
- Monitoring proyek publik (contoh: pembangunan jalan)
- Portal transparansi publik (`/transparansi`)
- Asisten kebijakan pajak berbasis LLM + RAG (domain guard)
- Registri aset blockchain untuk BPKB, sertifikat rumah, apartemen premium, dan kapal pesiar

## Tech Stack
- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- Recharts
- Ollama (local LLM)

## Jalankan Lokal
```bash
npm install
npm run dev
```
Buka: `http://localhost:3000`

## Build Produksi
```bash
npm run build
npm run start
```

## Konfigurasi Policy AI (LLM + RAG)
Buat file `.env.local`:

```env
SIKAPDA_OLLAMA_URL=http://127.0.0.1:11434
SIKAPDA_LOCAL_MODEL=qwen2.5:3b
```

Catatan:
- Endpoint AI ada di `/api/policy-ai`.
- AI berjalan lokal via Ollama.
- Policy AI hanya menjawab topik pajak dan pendapatan daerah.
- Pertanyaan di luar domain (contoh: `siapa albert einstein`) otomatis ditolak.

## Install LLM Lokal (Ollama)
1. Install Ollama (Windows):
```bash
winget install Ollama.Ollama
```
Jika perintah `ollama` belum dikenali, tutup-buka terminal lalu coba lagi.
2. Jalankan service Ollama, lalu pull model:
```bash
ollama pull qwen2.5:3b
```
3. Cek model aktif:
```bash
ollama list
```
4. Start aplikasi SIKAPDA:
```bash
npm run dev
```

## Docker
```bash
# build image
docker build -t sikapda:local .

# run container (PowerShell, dengan akses ke Ollama di host)
docker run -d --name sikapda-run -p 3001:3000 -e "SIKAPDA_OLLAMA_URL=http://host.docker.internal:11434" -e "SIKAPDA_LOCAL_MODEL=qwen2.5:3b" sikapda:local

# atau via compose
docker compose up --build
```

## Akun Demo
- `admin@pemda.demo` / `password123` (Admin Bapenda)
- `bendahara@pemda.demo` / `password123` (Bendahara Daerah)
- `warga@pemda.demo` / `password123` (Masyarakat)

## Struktur Halaman
- `/` : Landing page SIKAPDA
- `/transparansi` : Portal publik cashflow
- `/dashboard` : Ringkasan internal pemda
- `/dashboard/cashier` : Pendapatan daerah
- `/dashboard/inventory` : Belanja daerah
- `/dashboard/forum` : Proyek publik + aspirasi warga
- `/dashboard/ai-assistant` : Asisten kebijakan
- `/dashboard/subscription` : Manajemen publikasi transparansi
- `/dashboard/blockchain-assets` : Registri aset blockchain untuk aset mewah

## Blockchain Asset Registry
Fitur ini masih berupa **simulasi ledger blockchain** untuk demo produk, meliputi:
- hash dokumen untuk BPKB, sertifikat rumah, HGB apartemen, dan registrasi kapal,
- chain explorer mini untuk jejak blok,
- revalidasi dan mutasi aset bernilai tinggi,
- estimasi potensi pajak dari aset mewah yang terdaftar.

## Catatan
- Data transaksi, ledger, dan aset masih **mock data** untuk demo UI/flow.
- Integrasi database, node blockchain nyata, dan API produksi belum diaktifkan.
