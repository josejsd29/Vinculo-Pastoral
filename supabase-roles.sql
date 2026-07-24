-- Ejecutar una vez en Supabase > SQL Editor.
-- Catálogo de roles editable y rol Secretaría.
alter table public.profiles drop constraint if exists profiles_role_check;

create table if not exists public.app_roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

insert into public.app_roles (name) values
  ('usuario'), ('secretaria'), ('admin'), ('principal')
on conflict (name) do nothing;

alter table public.app_roles enable row level security;
grant select, insert, update, delete on public.app_roles to authenticated;

create policy "Usuarios autenticados consultan roles"
on public.app_roles for select to authenticated using (true);

create policy "Administradores gestionan roles"
on public.app_roles for all to authenticated
using (public.is_admin()) with check (public.is_admin());
