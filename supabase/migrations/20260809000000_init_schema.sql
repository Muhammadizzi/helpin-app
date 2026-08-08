-- Tahap 1 — Skema inti + RLS untuk HelpDesk App (MVP)
-- Tabel: profiles, categories, tickets, ticket_messages
-- Peran: customer, agent, supervisor, admin

-- =========================================================
-- 1. CATEGORIES
-- Tabel sederhana yang di-seed (sesuai catatan di CLAUDE.md).
-- =========================================================
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  created_at timestamptz not null default now()
);

insert into public.categories (name, description) values
  ('Teknis', 'Kendala teknis pada aplikasi atau layanan'),
  ('Akun', 'Pertanyaan atau kendala terkait akun pengguna'),
  ('Pembayaran', 'Pertanyaan atau kendala terkait pembayaran/tagihan'),
  ('Lainnya', 'Kategori umum di luar topik di atas');

-- =========================================================
-- 2. PROFILES
-- Extend auth.users dengan data profil + role.
-- =========================================================
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  email text not null,
  role text not null default 'customer'
    check (role in ('customer', 'agent', 'supervisor', 'admin')),
  created_at timestamptz not null default now()
);

-- Auto-create row profiles setiap ada user baru di Supabase Auth.
-- Role selalu dimulai dari 'customer' — perubahan ke agent/supervisor/admin
-- hanya lewat aksi admin (lihat Tahap 7), bukan saat registrasi.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'customer'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper: ambil role user yang sedang login.
-- SECURITY DEFINER supaya bisa dipanggil di dalam policy tabel profiles
-- sendiri tanpa memicu evaluasi RLS berulang (rekursi).
create function public.current_user_role()
returns text
language sql
security definer
set search_path = public
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Cegah user biasa menaikkan role dirinya sendiri (privilege escalation)
-- lewat UPDATE langsung ke tabel profiles. Hanya admin yang boleh mengubah
-- kolom role (ditegakkan lewat trigger karena RLS WITH CHECK tidak bisa
-- membandingkan nilai lama vs baru dalam satu klausa).
create function public.prevent_role_self_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and public.current_user_role() <> 'admin' then
    raise exception 'Hanya admin yang dapat mengubah role pengguna';
  end if;
  return new;
end;
$$;

create trigger trg_prevent_role_self_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_self_escalation();

-- =========================================================
-- 3. TICKETS
-- =========================================================
create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  description text not null,
  customer_id uuid not null references public.profiles (id),
  agent_id uuid references public.profiles (id),
  category_id uuid references public.categories (id),
  priority text not null default 'Medium'
    check (priority in ('Low', 'Medium', 'High', 'Urgent')),
  status text not null default 'Open'
    check (status in (
      'Open', 'In Progress', 'Pending Customer',
      'Resolved', 'Closed', 'Reopened'
    )),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_tickets_customer_id on public.tickets (customer_id);
create index idx_tickets_agent_id on public.tickets (agent_id);
create index idx_tickets_status on public.tickets (status);

create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_tickets_updated_at
  before update on public.tickets
  for each row execute function public.set_updated_at();

-- =========================================================
-- 4. TICKET_MESSAGES
-- Timeline percakapan + catatan internal (is_internal).
-- =========================================================
create table public.ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets (id) on delete cascade,
  sender_id uuid not null references public.profiles (id),
  body text not null,
  is_internal boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_ticket_messages_ticket_id on public.ticket_messages (ticket_id);

-- =========================================================
-- 5. ROW LEVEL SECURITY
-- =========================================================
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.tickets enable row level security;
alter table public.ticket_messages enable row level security;

-- ---------- PROFILES ----------
create policy profiles_select_own
  on public.profiles for select
  using (id = auth.uid());

create policy profiles_select_staff
  on public.profiles for select
  using (public.current_user_role() in ('agent', 'supervisor', 'admin'));

create policy profiles_update_own
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

create policy profiles_update_admin
  on public.profiles for update
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- ---------- CATEGORIES ----------
create policy categories_select_all
  on public.categories for select
  using (auth.role() = 'authenticated');

-- ---------- TICKETS ----------
create policy tickets_select_customer
  on public.tickets for select
  using (customer_id = auth.uid());

create policy tickets_select_agent
  on public.tickets for select
  using (agent_id = auth.uid());

create policy tickets_select_staff
  on public.tickets for select
  using (public.current_user_role() in ('supervisor', 'admin'));

create policy tickets_insert_all
  on public.tickets for insert
  with check (
    -- Customer hanya boleh buat tiket atas namanya sendiri.
    (
      customer_id = auth.uid()
      and public.current_user_role() = 'customer'
    )
    or
    -- Agent/supervisor/admin boleh buat tiket atas nama customer lain
    -- (mis. tiket dari telepon/chat langsung), tapi customer_id wajib
    -- menunjuk ke profil yang benar-benar berrole 'customer'.
    (
      public.current_user_role() in ('agent', 'supervisor', 'admin')
      and exists (
        select 1 from public.profiles p
        where p.id = customer_id and p.role = 'customer'
      )
    )
  );

create policy tickets_update_agent
  on public.tickets for update
  using (agent_id = auth.uid())
  with check (agent_id = auth.uid());

create policy tickets_update_staff
  on public.tickets for update
  using (public.current_user_role() in ('supervisor', 'admin'))
  with check (public.current_user_role() in ('supervisor', 'admin'));

-- Catatan: policy UPDATE untuk customer (mis. reopen tiket Resolved)
-- sengaja belum ditambahkan di sini — akan dirancang di Tahap 6 bersamaan
-- dengan logika alur status, supaya transisi yang diizinkan bisa dibatasi
-- dengan tepat (bukan izin update bebas ke semua kolom).

-- ---------- TICKET_MESSAGES ----------
create policy ticket_messages_select_customer
  on public.ticket_messages for select
  using (
    is_internal = false
    and exists (
      select 1 from public.tickets t
      where t.id = ticket_messages.ticket_id
        and t.customer_id = auth.uid()
    )
  );

create policy ticket_messages_select_agent
  on public.ticket_messages for select
  using (
    exists (
      select 1 from public.tickets t
      where t.id = ticket_messages.ticket_id
        and t.agent_id = auth.uid()
    )
  );

create policy ticket_messages_select_staff
  on public.ticket_messages for select
  using (public.current_user_role() in ('supervisor', 'admin'));

create policy ticket_messages_insert_customer
  on public.ticket_messages for insert
  with check (
    sender_id = auth.uid()
    and is_internal = false
    and exists (
      select 1 from public.tickets t
      where t.id = ticket_messages.ticket_id
        and t.customer_id = auth.uid()
    )
  );

create policy ticket_messages_insert_agent
  on public.ticket_messages for insert
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.tickets t
      where t.id = ticket_messages.ticket_id
        and t.agent_id = auth.uid()
    )
  );

create policy ticket_messages_insert_staff
  on public.ticket_messages for insert
  with check (
    sender_id = auth.uid()
    and public.current_user_role() in ('supervisor', 'admin')
  );
