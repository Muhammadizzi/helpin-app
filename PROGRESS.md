# Progress — HelpDesk App

Ringkasan progres implementasi MVP sesuai `CLAUDE.md`. Update terakhir: 2026-08-09 (lanjutan sesi ini).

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
- Insert tiket: semua role bisa (customer untuk dirinya sendiri; agent/supervisor/admin atas nama customer lain) — hasil diskusi review, bukan pembatasan default
- Security advisors sudah dijalankan & diperbaiki; sisa 1 warning yang disengaja (fungsi RLS helper wajib bisa dieksekusi role `authenticated`, exposure minim) + 1 warning terbuka: **"Leaked Password Protection Disabled"** — perlu diaktifkan manual di Supabase Dashboard → Authentication → Settings (tidak bisa lewat migration SQL)
- 4 file migration di `supabase/migrations/`

### Tahap 2 — Autentikasi
- Register/login/logout via Supabase Auth (Server Actions + validasi Zod)
- Redirect otomatis ke dashboard sesuai role: `/customer`, `/agent`, `/supervisor`, `/admin` (masih placeholder kosong, guard & isi sungguhan menyusul)
- Diuji end-to-end lewat Supabase REST API: signup → trigger buat profile → blokir login sebelum email dikonfirmasi → sukses setelah konfirmasi → RLS batasi user cuma lihat data sendiri → anon dapat `[]` bukan error
- **Bug ditemukan & diperbaiki saat testing:** revoke `EXECUTE` dari role `anon` (perbaikan advisor Tahap 1) sempat bikin semua query anon ke tabel manapun error keras, bukan cuma ditolak halus — sudah di-rollback sebagian (migration `20260809000003`)
- Catatan: project Supabase punya rate limit pengiriman email bawaan yang ketat (sempat kena "email rate limit exceeded" saat testing manual di browser) — untuk testing cepat, akun bisa dibuat langsung lewat SQL (insert ke `auth.users` dengan password ter-hash + `email_confirmed_at` terisi), trigger tetap jalan normal

### Tahap 3 — RBAC Routing Guard
- `requireRole(allowedRoles)` (`src/lib/auth/require-role.ts`): guard Server Component untuk halaman per-role
  - belum login -> redirect `/login`
  - login tapi role tidak sesuai -> redirect ke dashboard rolenya sendiri (pakai `roleHomePath`), bukan error
- Ke-4 halaman portal (`/customer`, `/agent`, `/supervisor`, `/admin`) sekarang masing-masing memanggil `requireRole(["<role>"])` dan meneruskan `profile` ke `RoleDashboardPlaceholder` (komponen tidak lagi fetch user/profile sendiri — satu sumber kebenaran di guard)
- `tsc --noEmit`, `npm run lint`, `npm run build` semua lolos

---

## Sedang Dikerjakan

Tidak ada — pengerjaan dijeda sebelum mulai Tahap 4 (belum commit, menunggu review user).

---

## Langkah Selanjutnya (belum dikerjakan)

4. **Ticketing sisi customer** — form buat tiket (subjek, deskripsi, kategori) + validasi Zod, daftar tiket sendiri, detail + timeline
5. **Ticketing sisi agent/supervisor** — daftar tiket dengan filter status, balas, ubah status/assignee, catatan internal
6. **Alur status & reopen** — transisi `Open → In Progress → Pending Customer → Resolved → Closed`, reopen oleh customer (butuh policy update tambahan untuk tabel `tickets` yang sengaja belum dibuat di Tahap 1)
7. **Admin: kelola user & role** — panel admin minimal, lihat daftar user & ubah role

## Item Terbuka (di luar kendali lewat kode/migration)
- Aktifkan "Leaked Password Protection" di Supabase Dashboard secara manual
- Disk lokal sempat penuh (ENOSPC) saat sesi ini — sudah dibersihkan sebagian (~5GB cache), tapi Docker Desktop (~20GB) & folder Downloads (~8GB berisi installer lama) masih berpotensi jadi masalah lagi kalau butuh ruang lebih

## Akun Uji (lokal, project Supabase `helpin-app`)
- `izzipizi1711@gmail.com` — role `customer`, dibuat manual via SQL karena rate limit email saat testing (bukan akun produksi, boleh dihapus/reset kapan saja)
