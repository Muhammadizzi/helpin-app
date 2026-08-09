-- Tahap 6 — Izinkan customer membuka kembali (reopen) tiket sendiri
-- yang berstatus Resolved/Closed. Sengaja ditunda dari Tahap 1 supaya
-- transisi yang diizinkan bisa dibatasi dengan tepat, bukan izin
-- update bebas ke semua kolom.

-- Guard kolom: RLS USING/WITH CHECK cuma memeriksa SATU versi baris
-- (lama untuk USING, baru untuk WITH CHECK) — keduanya tidak bisa
-- membandingkan kolom lama vs baru dalam satu ekspresi. Tanpa trigger
-- ini, customer yang memanggil REST API Supabase langsung (di luar
-- aplikasi kita) bisa menumpangkan perubahan kolom lain (subject,
-- category_id, dst) selama status akhirnya tetap 'Reopened'.
create function public.prevent_reopen_tampering()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.current_user_role() = 'customer' then
    if new.status is distinct from 'Reopened'
       or old.status not in ('Resolved', 'Closed')
    then
      raise exception 'Transisi status tidak diizinkan';
    end if;

    if new.subject is distinct from old.subject
       or new.description is distinct from old.description
       or new.category_id is distinct from old.category_id
       or new.customer_id is distinct from old.customer_id
       or new.agent_id is distinct from old.agent_id
       or new.priority is distinct from old.priority
    then
      raise exception 'Customer hanya boleh mengubah status saat reopen';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_prevent_reopen_tampering
  before update on public.tickets
  for each row execute function public.prevent_reopen_tampering();

-- Policy baris: customer hanya boleh menyasar tiket miliknya sendiri
-- yang sedang Resolved/Closed, dan hasil akhirnya harus Reopened.
-- Guard kolom-lain di atas ditegakkan oleh trigger, bukan policy ini.
create policy tickets_update_customer_reopen
  on public.tickets for update
  using (
    customer_id = auth.uid()
    and status in ('Resolved', 'Closed')
  )
  with check (
    customer_id = auth.uid()
    and status = 'Reopened'
  );
