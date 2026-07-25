/* Gestión de usuarios. La invitación se procesa por la Edge Function segura invite-user. */
async function userManagement() {

    const { data: users, error } = await db
        .from('profiles')
        .select('*, districts(name)')
        .order('full_name');

    if (error) {
        return toast(error.message, true);
    }

    let filtered = users || [];

    if (V.userSearch) {
        const q = V.userSearch.toLowerCase();

        filtered = filtered.filter(u =>
            (u.full_name || '').toLowerCase().includes(q) ||
            (u.email || '').toLowerCase().includes(q) ||
            (u.districts?.name || '').toLowerCase().includes(q)
        );
    }

    if (V.userRoleFilter !== 'all') {
        filtered = filtered.filter(u => u.role === V.userRoleFilter);
    }

    shell(
`<article class="panel"><div class="panel-head"><div><h3>Invitar usuario</h3><div class="panel-sub">Envía una invitación y asigna el acceso antes del primer ingreso.</div></div></div><form onsubmit="inviteUser(event)"><div class="form-layout"><div><label class="field">Nombre completo<input name="full_name" required placeholder="Pr. Nombre Apellido"></label><label class="field">Correo electrónico<input name="email" type="email" required></label></div><div><label class="field">Rol<select name="role"><option value="usuario">Usuario de distrito</option><option value="admin">Administrador</option></select></label><label class="field">Distrito<select name="district_id"><option value="">Acceso global / sin distrito</option>${V.departments.length?V.pastors.map(p=>p.districts).filter((d,i,a)=>d&&a.findIndex(x=>x.id===d.id)===i).map(d=>`<option value="${d.id}">${e(d.name)}</option>`).join(''):''}</select></label></div></div><button class="btn">Enviar invitación</button></form></article><article class="panel recent"><div class="panel-head"><div><h3>Usuarios registrados</h3><div class="panel-sub">Gestiona los roles y distritos de la plataforma.</div></div></div>${filtered.length?filtered.map(u=>`<div class="setting-row"><div><strong>${e(u.full_name||'Sin nombre')}</strong><span>${e(u.email)} · ${e(u.districts?.name||'Acceso global')}</span></div><div><span class="badge ${u.role==='usuario'?'complete':'admin'}">${u.role==='principal'?'Principal':u.role==='admin'?'Administrador':'Usuario'}</span> <button class="btn ghost" onclick="editUser('${u.id}','${e(u.full_name)}','${u.role}','${u.district_id||''}')">Editar</button></div></div>`).join(''):'<div class="empty">Aún no hay usuarios registrados.</div>'}</article>`,
        'Usuarios y permisos',
        'Invita personas y define su nivel de acceso.'
    );
}
async function inviteUser(ev){ev.preventDefault();const payload=Object.fromEntries(new FormData(ev.target).entries());const {data,error}=await db.functions.invoke('invite-user',{body:payload});if(error)return toast('No se pudo enviar la invitación. Confirma que la función “invite-user” esté publicada.',true);if(data?.error)return toast(data.error,true);toast('Invitación enviada a '+payload.email);ev.target.reset();setTimeout(userManagement,600)}
function editUser(id,name,role,district){const options=V.pastors.map(p=>p.districts).filter((d,i,a)=>d&&a.findIndex(x=>x.id===d.id)===i).map(d=>`<option value="${d.id}" ${d.id===district?'selected':''}>${e(d.name)}</option>`).join('');const host=document.createElement('div');host.className='modal-back';host.innerHTML=`<div class="modal"><button class="close" onclick="this.closest('.modal-back').remove()">×</button><h2>Editar acceso</h2><form onsubmit="saveUser(event,'${id}')"><label class="field">Nombre<input name="full_name" value="${name}" required></label><label class="field">Rol<select name="role"><option value="usuario" ${role==='usuario'?'selected':''}>Usuario de distrito</option><option value="admin" ${role==='admin'?'selected':''}>Administrador</option><option value="principal" ${role==='principal'?'selected':''}>Administrador Principal</option></select></label><label class="field">Distrito<select name="district_id"><option value="">Acceso global</option>${options}</select></label><button class="btn full">Guardar</button></form></div>`;document.body.appendChild(host)}
async function saveUser(ev,id){ev.preventDefault();const value=Object.fromEntries(new FormData(ev.target).entries());value.district_id=value.district_id||null;const {error}=await db.from('profiles').update(value).eq('id',id);if(error)return toast(error.message,true);document.querySelector('.modal-back')?.remove();toast('Acceso actualizado.');userManagement()}
function addUsersNav(){if(!admin())return;const nav=document.querySelector('.nav');if(nav&&!document.querySelector('#usersNav')){const b=document.createElement('button');b.id='usersNav';b.innerHTML='<span class="nav-icon">♙</span>Usuarios';b.onclick=userManagement;nav.appendChild(b)}}
new MutationObserver(addUsersNav).observe(target,{childList:true,subtree:true});
