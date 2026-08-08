# CLAUDE.md — HelpDesk App

Konteks proyek untuk Claude Code. Baca file ini di setiap sesi sebelum mengerjakan tugas.
Acuan kebutuhan lengkap ada di `PRD-Aplikasi-Ticketing.md`.

---

## Ringkasan Proyek

Aplikasi ticketing / helpdesk berbasis web. Tim support menerima, melacak, dan
menyelesaikan tiket dari customer. Portal ganda: customer & agent.
Bahasa antarmuka: **Indonesia**. Single-tenant (satu organisasi).

Ini adalah proyek magang. Selain kode yang jalan, penting agar kode **mudah
dipahami dan dijelaskan** oleh developer pemula.

---

## Tech Stack (WAJIB diikuti)

- **Framework:** Next.js (App Router) + TypeScript (strict mode)
- **UI:** Tailwind CSS + shadcn/ui
- **Data fetching:** TanStack Query
- **Validasi:** Zod (validasi di sisi server)
- **Backend & DB:** Supabase (PostgreSQL, Auth, Storage, Row Level Security)
- **Deploy target:** Vercel

Jangan menambah dependency besar di luar daftar ini tanpa menjelaskan alasannya
dan meminta konfirmasi terlebih dahulu.

---

## Scope MVP SAAT INI — hanya 3 hal berikut

Kerjakan HANYA fitur di bawah ini. Jangan mengimplementasi fitur lain dulu,
meski disebut di PRD.

### 1. Autentikasi
- Register & login via Supabase Auth (email + password).
- Sesi aman, logout.
- Setelah login, arahkan user sesuai perannya.

### 2. RBAC (4 peran)
- Peran: `customer`, `agent`, `supervisor`, `admin`.
- Simpan peran di tabel profil user, tegakkan lewat **Row Level Security (RLS)**.
- Aturan akses inti:
  - customer: hanya lihat & kelola tiket miliknya sendiri.
  - agent: lihat tiket yang di-assign ke dirinya + balas + ubah status.
  - supervisor: lihat semua tiket, reassign.
  - admin: akses penuh + kelola user & peran.

### 3. Inti Ticketing (CRUD tiket)
- Customer: buat tiket (subjek, deskripsi, kategori) dan lihat daftar tiket sendiri.
- Agent/Supervisor: lihat daftar tiket dengan filter status, buka detail, balas,
  ubah status & assignee.
- Timeline percakapan di setiap tiket (`ticket_messages`).
- **Catatan internal** antar-agent (`is_internal = true`) yang TIDAK terlihat customer.
- Alur status: `Open` → `In Progress` → `Pending Customer` → `Resolved` → `Closed`
  (bisa `Reopened`).

---

## DITUNDA (JANGAN dikerjakan di fase ini)

Fitur berikut ada di PRD tapi bukan bagian MVP sekarang. Abaikan dulu:

- Email-to-ticket (Resend)
- SLA policies, timer, & eskalasi otomatis
- Auto-assignment (round-robin / beban kerja)
- Saved replies / canned responses
- Knowledge Base
- CSAT rating
- Notifikasi email
- Realtime updates (Supabase Realtime)
- Dashboard, laporan, & ekspor CSV
- Audit log
- Lampiran file (attachment) — tunda dulu agar slice pertama tetap ramping

Jika sebuah tugas menyentuh area di atas, ingatkan bahwa itu di luar scope MVP
saat ini sebelum melanjutkan.

---

## Model Data (untuk slice ini)

Fokus pada tiga tabel dulu (detail kolom lihat ERD di PRD, bagian 10):

- `profiles` — data user + `role` (extend dari `auth.users` Supabase).
- `tickets` — tiket beserta status, priority, customer_id, agent_id, category.
- `ticket_messages` — balasan/timeline, dengan flag `is_internal`.

`categories` boleh dibuat sebagai tabel sederhana yang di-seed, atau enum untuk
sementara.

---

## Aturan Kerja (PENTING)

1. **Bertahap, bukan sekaligus.** Kerjakan satu potongan yang jalan end-to-end,
   lalu berhenti agar bisa direview. Jangan generate seluruh aplikasi sekaligus.
2. **Rencanakan dulu untuk tugas besar.** Sebelum menulis banyak kode untuk fitur
   baru, tunjukkan rencana singkat & urutan langkahnya lebih dulu.
3. **Git sejak awal.** Inisialisasi Git di awal dan commit tiap unit kerja selesai
   dengan pesan yang jelas.
4. **Jangan pernah commit rahasia.** `.env.local` harus ada di `.gitignore`.
   Kredensial Supabase hanya di environment variables, tidak pernah di dalam kode.
5. **Keamanan lewat RLS.** Tegakkan otorisasi di database dengan RLS. Jangan pakai
   Supabase service-role key di sisi client.
6. **Validasi server-side dengan Zod** untuk semua input.
7. **Jelaskan singkat** keputusan penting & kode yang dibuat, karena ini proyek belajar.
8. Bahasa UI & teks: **Indonesia**.

---

## Cara Menjalankan (diisi setelah scaffolding)

- Install: `npm install`
- Dev server: `npm run dev`
- Environment: salin `.env.example` ke `.env.local` dan isi kredensial Supabase.
