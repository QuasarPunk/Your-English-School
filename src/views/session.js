import {confirmAction} from '../components/confirm.js'
import {esc,bar,time,link,icon} from '../components/ui.js'
import {registry,display,evaluate} from '../exercises/registry.js'
import {score} from '../core/sessionManager.js'
export function correction(q,item,lang){
  const result=evaluate(q,item.answer)
  const title=!item.answer?'Unanswered':result===null?'Self-assessment':result?'Correct':'Incorrect'
  const tone=!item.answer||result===null?'neutral':result?'right':'wrong'
  return `<section class="feedback ${tone}" role="status"><strong>${icon(tone==='neutral'?'library':result?'check':'cross')}${title}</strong>
  <div>Your answer: ${esc(display(q,item.answer))}</div>
  ${q.model?`<p>Model: ${esc(q.model)}</p>${q.criteria.map(c=>'<label><input type="checkbox"> '+esc(c)+'</label>').join('')}`:
  '<div>Accepted: '+q.answers.map(a=>esc(q.parts?a:display(q,a))).join(' / ')+'</div>'}
  <p lang="${lang}">${esc(q.explanation[lang])}</p></section>`
}
export function results(s,data,lang){
  const {correct,wrong,percent}=score(s.items)
  const missed=s.items.filter(i=>!i.answer).length
  const objective=s.items.filter(i=>!data.byId.get(i.id).model).length
  const grade=s.mode==='Exam'&&objective
    ? `<h2>Exam score · ${Math.round(correct*100/objective)}%</h2><p>${correct} of ${objective} objective questions correct, including blanks in the total.</p>`
    : ''
  return `<div class="study"><h1>${s.mode} results</h1><div class="card">${grade}<h2>${percent??'—'}${percent===null?'':'%'} accuracy</h2>
  <p>${correct} correct · ${wrong} incorrect · ${missed} unanswered · ${s.items.length-missed-correct-wrong} self-assessed · ${time(s.end-s.start)}</p>
  Accuracy includes only answered, automatically marked questions.
  <div class="actions">${link('review','Review mistakes')}${link('progress','Progress')}</div></div>
  ${s.items.map((i,n)=>{
    const q=data.byId.get(i.id)
    return `<h2>${n+1}. ${esc(q.prompt)}</h2>${passage(q,data)}${correction(q,i,lang)}`
  }).join('')}</div>`
}
function passage(q,data){
  const text=data.texts.get(q.readingId)?.text||q.context
  return text?'<blockquote>'+esc(text)+'</blockquote>':''
}
export function session(root,s,data,lang,save,render,end){
  const {items,pos,mode}=s
  const item=items[pos], q=data.byId.get(item.id)
  const exam=mode==='Exam', last=pos===items.length-1
  const done=i=>exam?!!i.answer:i.checked
  const count=items.filter(done).length
  const jump=n=>{s.pos=n;save();render()}
  root.innerHTML=`<div class="study exercise ${exam?'exam':'practice'}"><div class="row session-head"><h1>${icon(exam?'exams':'practice')}${mode}</h1><strong id="clock"></strong></div>
  <div class="row"><b>Question ${pos+1} of ${items.length}</b><small>${count} answered · ${items.length-count} pending</small></div>${bar(count/items.length*100,'Session progress')}
  <div class="card question"><div class="kicker"><span>${q.level}</span> ${esc(q.type)}</div>
  ${passage(q,data)}<h2>${esc(q.prompt)}</h2>
  <form>${item.checked?correction(q,item,lang):registry.get(q.type).render(q,item.answer,item.order)}
  <div class="actions controls"><button type="button" id="prev" ${pos?'':'disabled'}>Previous</button>
  <button class="primary">${exam||item.checked?last?'Finish':'Next question':q.model?'Compare model':'Check answer'}</button>
  ${exam&&!last?'<button type="button" id="finish">Finish exam</button>':''}</div>
  <div role="alert"></div></form></div>
  <div class="actions steps">${items.map((i,n)=>`<button data-jump="${n}" ${pos===n?'aria-current="step"':''} ${!exam&&!i.checked&&n>items.findIndex(x=>!x.checked)&&items.some(x=>!x.checked)?'disabled':''}>${n+1}${done(i)?' ✓':''}</button>`).join('')}</div></div>`
  const form=root.querySelector('form')
  form.oninput=e=>{
    if(e.target.name!=='answer') return
    item.answer=e.target.value.trim()?e.target.value:''
    save()
    if(exam){
      const n=items.filter(done).length
      root.querySelector('small').textContent=n+' answered · '+(items.length-n)+' pending'
      root.querySelector('progress').value=n/items.length*100
      root.querySelector('[data-jump="'+pos+'"]').textContent=(pos+1)+(done(item)?' ✓':'')
    }
  }
  form.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>{
    const parts=item.answer?item.answer.split(','):[]
    const id=b.dataset.part
    item.answer=(parts.includes(id)?parts.filter(x=>x!==id):[...parts,id]).join(',')
    save();render()
    root.querySelector('[data-part="'+id+'"]').focus()
  })
  root.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>jump(+b.dataset.jump))
  form.querySelector('#prev').onclick=()=>jump(pos-1)
  const finish=async ()=>{
    if(!exam||await confirmAction('Submit this exam? '+items.filter(i=>!done(i)).length+' pending.','Submit exam')) end()
  }
  if(exam){
    form.noValidate=true
    const button=form.querySelector('#finish')
    if(button) button.onclick=finish
  }
  form.onsubmit=e=>{
    e.preventDefault()
    if(exam||item.checked) return last?finish():jump(pos+1)
    if(!item.answer||q.parts&&item.answer.split(',').length!==q.parts.length){
      form.querySelector('[role=alert]').textContent='Complete your answer first.'
      return
    }
    item.checked=true;save();render()
  }
}
