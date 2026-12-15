import {confirmAction} from '../components/confirm.js'
import {select} from '../components/ui.js'
import {msg,bind} from '../components/messages.js'
import {t} from '../services/i18n.js'
import {counts,defaults} from '../config/settings.js'
import {encode,decode} from '../core/storage.js'

export function settings(root,state,data,commit){
  const p=state.prefs
  const options=(key,values)=>`<select name="${key}">${values.map(v=>
    `<option value="${v}" data-msg="settings.${v}" ${p[key]===v?'selected':''}></option>`).join('')}</select>`
  root.innerHTML=`<div class="study"><h1>${msg('nav.settings')}</h1>
  <form class="card"><h3>${msg('settings.preferences')}</h3>
  <label>${msg('settings.explain')} ${options('lang',['auto','en','es'])}</label>
  <label>${msg('settings.theme')} ${options('theme',['Dark','Light'])}</label>
  <label>${msg('settings.level')} ${select('level',data.taxonomy.level,p.level)}</label>
  <label>${msg('config.questions')} ${select('count',counts,p.count)}</label>
  <button class="primary">${msg('settings.save')}</button></form>
  <section class="card"><h3>${msg('settings.data')}</h3>
  <p>${msg('settings.info')}</p>
  <button id="export">${msg('settings.export')}</button>
  <label class="btn settings-file">${msg('settings.import')}<input type="file" accept=".json,application/json"></label>
  <button id="reset">${msg('settings.reset')}</button></section><output role="status"></output></div>`
  const report=key=>bind(root.querySelector('output'),key)
  root.querySelector('form').onsubmit=e=>{
    e.preventDefault()
    const prefs={...p,...Object.fromEntries(new FormData(e.target))}
    prefs.count=Number(prefs.count)
    if(commit({...state,prefs})) report('settings.saved')
  }
  root.querySelector('#export').onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([encode(state)],{type:'application/json'}))
    a.download='your-english-school.json'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  root.querySelector('[type=file]').onchange=async e=>{
    const file=e.target.files[0]
    if(!file) return
    try{
      const next=decode(await file.text(),data)
      if(await confirmAction(t('settings.replace'),t('settings.restore'))&&commit(next)) report('settings.restored')
    }catch{report('settings.invalid')}
    e.target.value=''
  }
  root.querySelector('#reset').onclick=async ()=>{
    if(await confirmAction(t('settings.delete'),t('settings.reset'))&&commit({...defaults(),prefs:p})) report('settings.deleted')
  }
}
