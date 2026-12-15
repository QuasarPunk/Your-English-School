import {t} from '../services/i18n.js'
// Native dialog provides focus trapping, Escape and focus restoration.
export function confirmAction(message, action){
  const dialog=document.createElement('dialog')
  dialog.setAttribute('aria-labelledby','confirmation')
  dialog.innerHTML='<form method="dialog"><h2 id="confirmation"></h2><div class="actions"><button value="cancel" autofocus></button><button value="confirm" class="primary"></button></div></form>'
  dialog.querySelector('[value=cancel]').textContent=t('shell.cancel')
  dialog.querySelector('h2').textContent=message
  dialog.querySelector('.primary').textContent=action
  document.body.append(dialog)
  return new Promise(resolve=>{
    dialog.onclose=()=>{
      dialog.remove()
      resolve(dialog.returnValue==='confirm')
    }
    dialog.showModal()
  })
}
