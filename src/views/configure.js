import {select,esc,icon} from '../components/ui.js'
import {filter,sample} from '../core/questionSelector.js'
import {counts} from '../config/settings.js'
const subjects=['home','screen','robot','leaf','science','globe','history','people','work','library','travel','practice']
const labels={level:'CEFR level',topics:'Topics',skills:'Skills',register:'Register',grammarFocus:'Grammar focus',type:'Exercise format'}
export const levels=['Beginner','Elementary','Intermediate','Upper Intermediate','Advanced','Proficiency']
export function configure(root,data,prefs,mode,focus,start){
  const {taxonomy,questions}=data
  root.innerHTML=`<h1>${icon(mode==='Exam'?'exams':'practice')}${mode} mode</h1><p>Choose any combination. Leave a group empty to include everything in it. CEFR levels are approximate.</p>
  <form class="config"><div class="card"><div class="actions"><label>Questions ${select('count',counts,prefs.count)}</label>
  ${mode==='Exam'?'<label>Minutes (optional)<input name="minutes" type="number" min="1" max="240" placeholder="No limit"></label>':''}
  <button type="button" id="random">Random challenge · all filters off</button></div>
  ${Object.entries(taxonomy).map(([key,values])=>`<details ${key==='level'||(focus&&key==='grammarFocus')?'open':''}><summary>${labels[key]} <small></small></summary><div class="chips ${key}">${values.map((v,i)=>`<label class="option"><input type="checkbox" name="${key}" value="${esc(v)}" ${focus?key==='grammarFocus'&&v===focus?'checked':'':key==='level'&&prefs.level===v?'checked':''}> ${key==='topics'?icon(subjects[i]||'library'):''}<span>${esc(v)}</span> ${key==='level'?levels[i]:''}</label>`).join('')}</div></details>`).join('')}</div>
  <div class="card pinned row"><output aria-live="polite"></output><div class="actions"><button id="clear" type="button">Clear filters</button><button class="primary">Start</button></div></div></form>`
  const form=root.querySelector('form')
  const submit=form.querySelector('.primary')
  function update(){
    const fields=new FormData(form)
    const criteria=Object.fromEntries(Object.keys(taxonomy).map(k=>[k,fields.getAll(k)]))
    form.querySelectorAll('summary small').forEach((el,i)=>el.textContent=Object.values(criteria)[i].join(', '))
    const pool=filter(questions,criteria)
    const n=+fields.get('count')
    form.querySelector('output').textContent=pool.length+' available'+(pool.length<n?' · Broaden filters or reduce the count.':'')
    submit.disabled=!pool.length
    submit.textContent='Start with '+Math.min(n,pool.length)
    return sample(pool,n)
  }
  form.onchange=update
  form.querySelector('#clear').onclick=()=>{
    form.querySelectorAll('[type=checkbox]').forEach(el=>el.checked=false)
    update()
  }
  form.querySelector('#random').onclick=()=>{
    if(form.reportValidity()) start(sample(questions,+form.elements.count.value),mode,+form.elements.minutes?.value||0)
  }
  form.querySelector('#random').title='Use the full bank across all levels'
  form.onsubmit=e=>{e.preventDefault();start(update(),mode,+form.elements.minutes?.value||0)}
  update()
}
