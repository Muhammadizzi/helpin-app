-- Tahap 1 (lanjutan) — Perbaikan hasil Supabase security advisors
-- Referensi: database linter 0011 (search_path mutable), 0028 & 0029
-- (SECURITY DEFINER function bisa dipanggil publik lewat RPC)

-- 1. set_updated_at belum punya search_path tetap — tambahkan.
alter function public.set_updated_at() set search_path = public;

-- 2. handle_new_user & prevent_role_self_escalation murni fungsi trigger
-- (butuh konteks NEW/OLD), tidak pernah dipanggil langsung oleh aplikasi.
-- Cabut EXECUTE dari publik — trigger tetap jalan normal karena firing
-- trigger tidak memerlukan privilege EXECUTE dari user yang memicu DML.
revoke execute on function public.handle_new_user() from public;
revoke execute on function public.prevent_role_self_escalation() from public;
revoke execute on function public.set_updated_at() from public;

-- 3. current_user_role() dipakai di dalam RLS policy dan policy dievaluasi
-- di bawah role 'authenticated' — jadi tidak boleh di-revoke total (akan
-- merusak semua policy). Yang dicabut hanya akses 'anon' (user belum
-- login tidak butuh ini) dan grant PUBLIC yang longgar; grant ulang
-- secara eksplisit hanya ke 'authenticated'.
revoke execute on function public.current_user_role() from public;
grant execute on function public.current_user_role() to authenticated;
