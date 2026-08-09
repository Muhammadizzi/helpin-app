# Progress — HelpDesk App (SIGAP)

Ringkasan progres implementasi MVP sesuai `CLAUDE.md`. Update terakhir: 2026-08-09.

**Status: MVP 3 fitur inti (Autentikasi, RBAC, Ticketing) — SELESAI, ke-4 portal (customer/agent/supervisor/admin) sudah jalan end-to-end dan diverifikasi manual di browser.**

---

## Selesai

### Tahap 0 — Scaffolding
- Next.js 16 (App Router, TypeScript strict) + Tailwind CSS + shadcn/ui
- TanStack Query provider, Zod, Supabase client (browser/server/proxy — pola `@supabase/ssr`)
- `.env.local` (kredensial project Supabase **helpin-app**) di-ignore git; `.env.example` jadi template
- Konvensi `proxy.ts` (bukan `middleware.ts` — deprecated di Next.js 16)
- Repo: `github.com/Muhammadizzi/helpin-app`, branch `master`

### Tahap 1 — Skema Database & RLS (project Supabase `helpin-app`)
- Tabel: `profiles` (extend `auth.users`, kolom `role`), `categories` (di-seed 4 baris), `tickets`, `ticket_messages` (`is_internal` untuk catatan internal)
- Trigger `handle_new_user` — auto-buat `profiles` saat user baru daftar, role selalu mulai dari `customer`
- Helper `current_user_role()` (SECURITY DEFINER) dipakai di RLS policy untuk menghindari rekursi
- RLS policy per role (customer/agent/supervisor/admin) sesuai matriks akses di `CLAUDE.md`
- Security advisors sudah dijalankan & diperbaiki; sisa 1 warning yang disengaja (helper RLS wajib bisa dieksekusi role `authenticated`) + 1 warning terbuka: **"Leaked Password Protection Disabled"** — lihat checklist rilis di bawah

### Tahap 2 — Autentikasi
- Register/login/logout via Supabase Auth (Server Actions + validasi Zod)
- Redirect otomatis ke dashboard sesuai role: `/customer`, `/agent`, `/supervisor`, `/admin`
- Diuji end-to-end lewat Supabase REST API: signup → trigger buat profile → blokir login sebelum email dikonfirmasi → sukses setelah konfirmasi → RLS batasi user cuma lihat data sendiri

### Tahap 3 — RBAC Routing Guard
- `requireRole(allowedRoles)` (`src/lib/auth/require-role.ts`): guard Server Component per-role; belum login → `/login`, role tidak sesuai → dashboard rolenya sendiri
- Ke-4 layout portal memanggil `requireRole` sekali di level layout (bukan tiap halaman)

### Tahap 4 — Ticketing sisi Customer + Brand SIGAP
- `/customer`: daftar tiket sendiri + filter status; `/customer/tickets/new`: form buat tiket (Zod); `/customer/tickets/[id]`: detail + timeline
- Brand SIGAP diterapkan: navy `#113056` sebagai `--primary` (tombol/link/ring), emas `#E7B00B` sebagai aksen kecil saja (bukan teks, kontras buruk)
- Warna badge status (cyan/violet/orange/green/pink) sengaja dijauhkan dari hue navy & emas supaya tidak tertukar
- Favicon, app icon, manifest, logo SIGAP terpasang (`src/app/favicon.ico`, `apple-icon.png`, `manifest.ts`, `public/branding/`, `public/icons/`)

### Tahap 5 — Ticketing sisi Agent
- `/agent`: daftar tiket assigned-to-me + filter status; `/agent/tickets/[id]`: timeline (termasuk catatan internal), balas/catatan internal (toggle di satu form), ubah status
- Komponen digeneralisasi untuk dipakai lintas portal: `StatusFilter`, `TicketTable`, `ReplyForm`, `TicketTimeline`
- Reassign tetap terkunci lewat RLS (`agent_id` tidak bisa diubah lewat policy agent) — diverifikasi lewat SQL langsung ke project Supabase

### Tahap 6 — Portal Supervisor + Alur Status + Reopen
- `/supervisor`: SEMUA tiket + kolom Agent; `/supervisor/tickets/[id]`: ubah status bebas + form reassign agent
- Alur status resmi (`STATUS_TRANSITIONS`) — agent dibatasi transisi valid, supervisor bebas override
- Migration `20260809000004_customer_reopen_policy.sql`: customer bisa "Buka Kembali Tiket" (Resolved/Closed → Reopened), ditegakkan lewat RLS (`tickets_update_customer_reopen`) **+** trigger `prevent_reopen_tampering` (menutup celah customer menumpangkan perubahan kolom lain lewat REST API langsung)
- Diverifikasi lewat SQL transaksional (impersonate role + rollback) untuk 4 skenario: reopen valid, ditolak (status salah), ditolak (target salah), ditolak (tamper kolom lain) — semua sesuai ekspektasi, lalu dikonfirmasi ulang manual di browser oleh user

### Tahap 7 — Portal Admin: Kelola User & Role
- `/admin`: daftar semua user + filter by role, ubah role per user (tidak bisa ubah role akun sendiri — guard di UI & server action)
- Tidak perlu migration baru — policy `profiles_update_admin` dari Tahap 1 sudah cukup
- Supervisor layout diperluas menerima role `admin` juga, supaya admin dapat "akses penuh" ke semua tiket tanpa portal duplikat (link "Semua Tiket" di header admin)
- `RoleDashboardPlaceholder` (komponen placeholder dari Tahap 3) dihapus — sudah tidak dipakai sama sekali

**Semua tahap di atas: `tsc --noEmit`, `npm run lint`, `npm run build` lolos setiap kali selesai, dan sudah diverifikasi manual di browser oleh user.**

---

## Sedang Dikerjakan

Tidak ada. Ketiga fitur MVP wajib di `CLAUDE.md` (Autentikasi, RBAC, Inti Ticketing) sudah lengkap di ke-4 portal.

---

## Fitur Lanjutan (sengaja di luar scope MVP ini)

Sesuai bagian "DITUNDA" di `CLAUDE.md` — jangan dikerjakan sebelum diminta eksplisit:
Email-to-ticket, SLA/eskalasi otomatis, auto-assignment, saved replies, Knowledge Base, CSAT, notifikasi email, realtime updates, dashboard & laporan/ekspor CSV, audit log, lampiran file. Juga belum ada UI kelola kategori (kategori masih 4 baris seed manual dari Tahap 1).

---

## Checklist Sebelum Rilis

Belum ada satu pun dari daftar ini yang mem-blokir demo/testing internal, tapi **wajib dibereskan sebelum ada user asli non-tester**:

### Data uji yang harus dibersihkan (project Supabase `helpin-app`)
- [ ] Hapus/reset 2 tiket uji: "komputer rusak" (`59a7e7e3-...`, sekarang status `Reopened`) dan "wenfjnoesivsnmvoknsm" (`310468f0-...`, status `Open`) beserta seluruh `ticket_messages`-nya (termasuk catatan internal uji)
- [ ] Putuskan nasib akun uji:
  - `sigap.agent.test@gmail.com` (saat ini role **`supervisor`** — sempat diubah lewat UI admin saat verifikasi)
  - `sigap.admin.test@gmail.com` (role `admin`)
  - `izzipizi1711@gmail.com` (role `customer`, akun uji personal)
- [ ] Tentukan apakah kategori produksi tetap 4 seed default ("Teknis", "Akun", "Pembayaran", "Lainnya") atau perlu diganti — belum ada admin UI untuk kelola kategori, jadi perubahan manual lewat SQL/Supabase Studio

### Konfigurasi Supabase
- [ ] Aktifkan **"Leaked Password Protection"** (Dashboard → Authentication → Settings) — item terbuka sejak Tahap 1, tidak bisa lewat migration SQL
- [ ] Ganti email provider bawaan (rate limit ketat, sempat kena "email rate limit exceeded" berkali-kali selama development) dengan custom SMTP untuk produksi
- [ ] Update **Site URL** & **Redirect URLs** di Authentication Settings dari `localhost` ke domain produksi sebelum deploy
- [ ] Jalankan ulang Security Advisors sebagai pengecekan akhir sebelum go-live

### Repo & deploy
- [ ] `.mcp.json` dan `.claude/` masih untracked tanpa masuk `.gitignore` — putuskan mau di-gitignore atau memang sengaja dibiarkan begitu
- [ ] Folder `sigap img/` (source asset logo asli) masih di root repo, untracked — aset yang dipakai sudah disalin ke `public/branding/` & `public/icons/`, folder asli ini aman dipindah keluar repo atau dihapus
- [ ] Belum pernah dicoba deploy ke Vercel sepanjang proyek ini (target deploy sesuai `CLAUDE.md`) — coba minimal satu kali deploy + set env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) di Vercel project settings sebelum anggap rilis siap
- [ ] Belum ada automated test (unit/e2e) — bukan blocker MVP, tapi makin penting begitu fitur lanjutan mulai ditambah di atas RLS yang sudah cukup kompleks

---

## Akun Uji (project Supabase `helpin-app`, per 2026-08-09)

| Email | Role saat ini | Catatan |
|---|---|---|
| `izzipizi1711@gmail.com` | customer | Akun uji personal, dipakai dari Tahap 2 |
| `sigap.agent.test@gmail.com` | **supervisor** (awalnya dibuat sebagai `agent` di Tahap 5, diubah manual lewat `/admin` saat verifikasi Tahap 7) | Password: `AgentTest123!` |
| `sigap.admin.test@gmail.com` | admin | Password: `AdminTest123!`, dibuat khusus untuk verifikasi Tahap 7 |

Semua akun di atas dibuat lewat Supabase Auth signup asli (email dikonfirmasi manual via SQL karena rate limit) — bukan data hasil query mentah, aman dipakai untuk klik-klik manual, tapi **harus dibersihkan sebelum rilis** (lihat checklist di atas).
