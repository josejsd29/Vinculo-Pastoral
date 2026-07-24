-- Ejecutar una vez en Supabase > SQL Editor.
-- Teléfono opcional dentro del perfil de Vínculo.
alter table public.profiles add column if not exists phone text;

-- Corrige el nombre mostrado en Supabase Authentication para el Administrador Principal.
update auth.users
set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('full_name', 'Pr. José Núñez')
where email = 'josenv1929@icloud.com';
