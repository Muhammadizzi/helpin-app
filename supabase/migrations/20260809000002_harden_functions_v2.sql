-- Tahap 1 (lanjutan #2) — Supabase project punya ALTER DEFAULT PRIVILEGES
-- yang otomatis grant EXECUTE langsung ke role anon & authenticated saat
-- fungsi baru dibuat (di luar grant PUBLIC biasa). Revoke dari PUBLIC saja
-- tidak cukup — harus dicabut eksplisit dari kedua role tersebut juga.

revoke execute on function public.handle_new_user() from anon, authenticated;
revoke execute on function public.prevent_role_self_escalation() from anon, authenticated;
revoke execute on function public.set_updated_at() from anon, authenticated;

revoke execute on function public.current_user_role() from anon, authenticated;
grant execute on function public.current_user_role() to authenticated;
