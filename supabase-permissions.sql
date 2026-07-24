-- Ejecutar una sola vez en Supabase > SQL Editor.
-- Otorga acceso a la aplicación; las políticas RLS siguen limitando cada acción.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.districts to authenticated;
grant select, insert, update, delete on public.pastors to authenticated;
grant select, insert, update, delete on public.departments to authenticated;
grant select, insert, update, delete on public.forms to authenticated;
grant select, insert, update, delete on public.reports to authenticated;
