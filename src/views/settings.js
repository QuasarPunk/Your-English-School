import {confirmAction} from '../components/confirm.js'
import {select} from '../components/ui.js'
import {counts,defaults} from '../config/settings.js'
import {encode,decode} from '../core/storage.js'

export function settings(root,state,data,commit){
  const p=state.prefs
  root.innerHTML=`<div class="study"><h1>Settings</h1>
  <form class="card"><h3>Study preferences</h3>
  <label>Explanations <select name="lang"><option value="en">English</option><option value="es" ${p.lang==='es'?'selected':''}>Español</option></select></label>
  <label>Theme <select name="theme"><option value="Dark">Dark</option><option value="Light" ${p.theme==='Light'?'selected':''}>Daylight</option></select></label>
  <label>Default level ${select('level',data.taxonomy.level,p.level)}</label>
  <label>Questions ${select('count',counts,p.count)}</label>
  <button class="primary">Save preferences</button></form>
  <section class="card"><h3>Local data</h3>
  <p>History, drafts and preferences stay in this browser. Export a backup before clearing site data or switching devices.</p>
  <button id="export">Export JSON</button>
  <label>Import a backup<input type="file" accept=".json,application/json"></label>
  <button id="reset">Delete progress</button></section><output role="status"></output></div>`
  const report=msg=>root.querySelector('output').textContent=msg
  root.querySelector('form').onsubmit=e=>{
    e.preventDefault()
    const prefs=Object.fromEntries(new FormData(e.target))
    prefs.count=Number(prefs.count)
    if(commit({...state,prefs})) report('Preferences saved.')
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
      if(await confirmAction('Replace all current progress and preferences with this backup?','Restore backup')&&commit(next)) report('Backup restored.')
    }catch{report('Invalid or incompatible backup. Nothing was imported.')}
    e.target.value=''
  }
  root.querySelector('#reset').onclick=async ()=>{
    if(await confirmAction('Permanently delete history, written work and the unfinished session?','Delete progress')&&commit({...defaults(),prefs:p})) report('Progress deleted.')
  }
}
