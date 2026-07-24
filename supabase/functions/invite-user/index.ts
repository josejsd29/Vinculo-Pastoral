import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const authorization = request.headers.get('Authorization') || ''
    const caller = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authorization } } })
    const { data: { user }, error: authError } = await caller.auth.getUser()
    if (authError || !user) throw new Error('Sesión no válida')

    const service = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data: profile } = await service.from('profiles').select('role').eq('id', user.id).single()
    if (!profile || !['admin', 'principal'].includes(profile.role)) throw new Error('No tienes permiso para invitar usuarios')

    const { email, full_name, role, district_id, temp_password, mode, phone } = await request.json()
    if (!email || !full_name) throw new Error('Nombre y correo son obligatorios')
    let invited, inviteError
    if (mode === 'invite') {
      ({ data: invited, error: inviteError } = await service.auth.admin.inviteUserByEmail(email, { data: { full_name } }))
    } else {
      if (!temp_password || temp_password.length < 8) throw new Error('La contraseña temporal debe tener al menos 8 caracteres')
      ({ data: invited, error: inviteError } = await service.auth.admin.createUser({ email, password: temp_password, email_confirm: true, user_metadata: { full_name } }))
    }
    let authUser = invited?.user
    if ((!authUser && inviteError?.message?.toLowerCase().includes('already')) || !authUser) {
      const { data: existing } = await service.auth.admin.listUsers({ page: 1, perPage: 1000 })
      authUser = existing?.users?.find((item) => item.email?.toLowerCase() === email.toLowerCase())
    }
    if (inviteError && !authUser) throw inviteError
    if (!authUser) throw new Error('No fue posible recuperar la cuenta creada')
    const { error: profileError } = await service.from('profiles').upsert({ id: authUser.id, full_name, email, role: role || 'usuario', district_id: district_id || null, phone: phone || null }, { onConflict: 'id' })
    if (profileError) throw profileError
    return Response.json({ ok: true }, { headers: cors })
  } catch (error) {
    return Response.json({ error: error.message || 'Error al invitar' }, { status: 400, headers: cors })
  }
})
