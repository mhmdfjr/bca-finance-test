# Pengajuan Kredit Kendaraan

Aplikasi web untuk mendigitalkan dua langkah proses kredit kendaraan bermotor: Marketing menginput pengajuan kredit, lalu Atasan Marketing menyetujui atau menolaknya. Dibuat sebagai jawaban soal test coding Recruitment BCA Finance 2025 nomor **2.b**.

- Framework: Next.js (App Router) + React + TypeScript
- Styling: Tailwind CSS + [shadcn/ui](https://ui.shadcn.com)
- Database: Supabase (PostgreSQL)
- Validasi: zod

## Prasyarat

- Node.js 20+ dan npm
- Project Supabase (gratis) beserta URL dan Secret Key-nya

## Setup

1. **Buat project Supabase.** Buka [supabase.com](https://supabase.com), buat project baru.
2. **Jalankan schema.** Buka SQL Editor di dashboard Supabase, salin seluruh isi `db/schema.sql`, lalu jalankan. File ini membuat tabel `dealers`, `customers`, `applications`, index, RLS, dan seed dealer.
3. **Isi environment.** Salin `.env.example` menjadi `.env.local`, lalu isi:
   ```bash
   SUPABASE_URL=https://<project-ref>.supabase.co
   SUPABASE_SECRET_KEY=<secret-key>
   ```
   Secret key hanya dipakai di server dan tidak boleh memakai prefix `NEXT_PUBLIC_`.
4. **Install dependency.**
   ```bash
   npm install
   ```
5. **Jalankan aplikasi.**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000).

## Role demo

Tidak ada login. Role dipilih lewat dropdown di header dan disimpan di cookie. Ini hanya untuk mendemokan pemisahan tugas, **bukan mekanisme keamanan**. Pengecekan role tetap dilakukan di server action.

| Role | Boleh |
|---|---|
| Marketing | Melihat daftar & detail, membuat pengajuan |
| Atasan Marketing | Melihat daftar & detail, approve atau reject |

Role default: Marketing.

## Alur singkat

1. Pilih role **Marketing**, klik **Pengajuan Baru**, isi data konsumen, kendaraan, dan pinjaman. Angsuran/bulan dihitung otomatis (flat rate) dan read-only.
2. Setelah submit, pengajuan berstatus **Menunggu Approval**.
3. Ganti role ke **Atasan Marketing**, buka detail pengajuan, isi catatan, lalu **Setujui** atau **Tolak** (catatan wajib saat menolak, minimal 5 karakter).

Status akhir `APPROVED`/`REJECTED` bersifat final.

## Mengapa memilih 2.b

Soal menyatakan 2.a dikerjakan jika ada proses yang bisa diimprove, dan 2.b jika tidak. Pengerjaan ini memilih 2.b karena dalam batas waktu yang tersedia, fitur input dan approval adalah bagian yang paling terukur dan bisa didemokan end-to-end, tanpa perlu memodelkan ulang seluruh proses bisnis.

## Yang sengaja belum dikerjakan (next step)

- Autentikasi sungguhan (login, password, session). Saat ini diganti role switcher demo.
- Upload dokumen (KTP, KK, SPK, bukti tanda jadi).
- Generate kontrak/PO PDF, e-signature, pencairan dana.
- Riwayat status berlapis, notifikasi, dan audit log.
- Edit atau hapus pengajuan setelah submit.
- Multi-level approval dan status RETURN.
- Integrasi core banking, SLIK, atau dukcapil.

## Proses lain yang bisa didigitalisasi

- Upload dan verifikasi dokumen dealer secara terpusat.
- Generate kontrak/PO otomatis dari data pengajuan.
- E-signature untuk persetujuan tanpa cetak.
- Tracking status pengajuan bersama antara Marketing, Atasan, dan dealer.
- Validasi otomatis (kelengkapan dokumen, batas DP, plafon, dan duplikasi NIK).

## Struktur singkat

```
app/
  actions.ts              # server actions: set role, buat pengajuan, putuskan
  page.tsx                # daftar pengajuan + filter status
  applications/new/       # form pengajuan
  applications/[id]/      # detail + form keputusan
components/               # komponen aplikasi + components/ui (shadcn)
lib/                      # validasi, rumus angsuran, format, akses Supabase
db/schema.sql             # DDL Supabase
```

## Script

```bash
npm run dev     # development server
npm run lint    # ESLint
npm run build   # production build
npm run start   # jalankan hasil build
```

## Catatan keamanan

- `SUPABASE_SECRET_KEY` hanya dibaca di `lib/supabase.ts` yang di-guard `server-only`, sehingga tidak ikut bundle client.
- RLS aktif di semua tabel tanpa policy; secret key hanya dipakai di server.
- Semua input divalidasi ulang di server, dan angsuran selalu dihitung ulang di server.
