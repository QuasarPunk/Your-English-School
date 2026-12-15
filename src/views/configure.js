import {select,esc,icon} from '../components/ui.js'
import {msg,label,bind} from '../components/messages.js'
import {category} from '../services/i18n.js'
import {filter,sample} from '../core/questionSelector.js'
import {counts} from '../config/settings.js'

const subjects=['home','screen','robot','leaf','science','globe','history','people','work','library','travel','practice']
export function configure(root,data,prefs,mode,focus,start){
  const {taxonomy,questions}=data
  function group([key,values]){
    const open=key==='level'||(focus&&key==='grammarFocus')
    return `<details ${open?'open':''}><summary>${msg('group.'+key)} <small></small></summary>
    <div class="chips ${key}">${values.map((v,i)=>{
      const selected=focus?key==='grammarFocus'&&v===focus:key==='level'&&prefs.level===v
      return `<label class="option"><input type="checkbox" name="${key}" value="${esc(v)}" ${selected?'checked':''}>
        ${key==='topics'?icon(subjects[i]||'library'):''}
        ${key==='level'?'<span>'+esc(v)+'</span> '+msg('level.'+v):label(v)}</label>`
    }).join('')}</div></details>`
  }
  root.innerHTML=`<h1>${icon(mode==='Exam'?'exams':'practice')}${msg('config.'+mode)}</h1><p>${msg('config.info')}</p>
  <form class="config" novalidate><div class="card"><div class="actions">
    <label>${msg('config.questions')} ${select('count',counts,prefs.count)}</label>
    ${mode==='Exam'?'<label>'+msg('config.minutes')+'<input name="minutes" type="number" min="1" max="240" data-placeholder="config.unlimited"></label>':''}
    <button type="button" id="random" data-title="config.bank">${msg('config.random')}</button></div>
    <div role="alert" hidden>${msg('config.invalid')}</div>
    ${Object.entries(taxonomy).map(group).join('')}</div>
    <div class="card pinned row"><div><output aria-live="polite"></output> <small hidden>${msg('config.short')}</small></div>
    <div class="actions"><button id="clear" type="button">${msg('config.clear')}</button><button class="primary"></button></div></div>
  </form>`
  const form=root.querySelector('form')
  const submit=form.querySelector('.primary')
  let pool,n
  function update(){
    const fields=new FormData(form)
    const criteria=Object.fromEntries(Object.keys(taxonomy).map(k=>[k,fields.getAll(k)]))
    form.querySelectorAll('summary small').forEach((el,i)=>el.textContent=Object.values(criteria)[i].map(category).join(', '))
    pool=filter(questions,criteria)
    n=+fields.get('count')
    bind(form.querySelector('output'),'config.available',{count:pool.length})
    form.querySelector('.pinned small').hidden=pool.length>=n
    submit.disabled=!pool.length
    bind(submit,'config.start',{count:Math.min(n,pool.length)})
  }
  form.addEventListener('localized',update)
  form.onchange=update
  form.querySelector('#clear').onclick=()=>{
    form.querySelectorAll('[type=checkbox]').forEach(el=>el.checked=false)
    update()
  }
  function begin(random){
    const minutes=form.elements.minutes
    const invalid=minutes&&!minutes.validity.valid
    form.querySelector('[role=alert]').hidden=!invalid
    if(invalid) return minutes.focus()
    update()
    start(sample(random?questions:pool,n),mode,+minutes?.value||0)
  }
  form.querySelector('#random').onclick=()=>begin(true)
  form.onsubmit=e=>{e.preventDefault();begin(false)}
  update()
}
