/* Campo de teléfono opcional en la creación de usuarios. */
function addPhoneField(){const form=document.querySelector('form[onsubmit="createUserWithMode(event)"]');if(form&&!form.querySelector('[name=phone]')){const columns=form.querySelectorAll('.form-layout > div');if(columns[0]){const label=document.createElement('label');label.className='field';label.innerHTML='Teléfono (opcional)<input name="phone" type="tel" placeholder="Ej. +507 6000-0000">';columns[0].appendChild(label)}}}
new MutationObserver(()=>setTimeout(addPhoneField,0)).observe(target,{childList:true,subtree:true});
