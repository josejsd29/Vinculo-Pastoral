-- Ejecutar una sola vez en Supabase > SQL Editor.
-- Permite que cada usuario corrija sus propios informes; los administradores ya pueden gestionarlos todos.
create policy "Usuarios actualizan sus propios reportes"
on public.reports for update to authenticated
using (evaluator_id = auth.uid())
with check (evaluator_id = auth.uid());
