import {confirmAction} from '../components/confirm.js'
import {esc,bar,time,link,icon} from '../components/ui.js'
import {msg,english,label,bind} from '../components/messages.js'
import {t} from '../services/i18n.js'
import {registry,display,evaluate} from '../exercises/registry.js'
import {criterion,instructionFields,promptView} from '../exercises/instructions.js'
import {score} from '../core/sessionManager.js'

export function correction(q,item){
  const result=evaluate(q,item.answer)
  const title=!item.answer?msg('session.unanswered'):result===null?msg('session.self'):result?msg('session.correct'):msg('session.incorrect')
  const tone=!item.answer||result===null?'neutral':result?'right':'wrong'
  return `<section class="feedback ${tone}" role="status"><strong>${icon(tone==='neutral'?'library':result?'check':'cross')}${title}</strong>
  <div>${msg('session.answer')}: ${item.answer?english(display(q,item.answer)):msg('session.unanswered')}</div>
  ${q.model?`<p>${msg('session.model')}: ${english(q.model)}</p>${q.criteria.map((_,i)=>'<label><input type="checkbox"> '+criterion(q,i)+'</label>').join('')}`:
    '<div>'+msg('session.accepted')+': '+q.answers.map(a=>english(q.parts?a:display(q,a))).join(' / ')+'</div>'}
  <p>${msg('@explain',{id:q.id})}</p></section>`
}
export function results(s,data){
  const {correct,wrong,percent}=score(s.items)
  const missed=s.items.filter(i=>!i.answer).length
  const objective=s.items.filter(i=>!data.byId.get(i.id).model).length
  const grade=s.mode==='Exam'&&objective
    ? `<h2>${msg('session.score')} · ${msg('@percent',{value:Math.round(correct*100/objective)})}</h2>
      <p>${msg('session.grade',{right:correct,total:objective})}</p>`
    : ''
  return `<div class="study"><h1 data-msg="results.${s.mode}"></h1><div class="card">${grade}
  <h2>${msg('session.accuracy')} · ${msg('@percent',{value:percent})}</h2>
  <p>${msg('session.counts',{right:correct,wrong,blank:missed,self:s.items.length-missed-correct-wrong})} · ${time(s.end-s.start)}</p>
  ${msg('session.note')}
  <div class="actions">${link('review',msg('review.title'))}${link('progress',msg('nav.progress'))}</div></div>
  ${s.items.map((i,n)=>{
    const q=data.byId.get(i.id)
    return `<h2>${n+1}. ${promptView(q)}</h2>${passage(q,data)}${correction(q,i)}`
  }).join('')}</div>`
}
function passage(q,data){
  const text=data.texts.get(q.readingId)?.text||q.context
  return text?'<blockquote lang="en">'+esc(text)+'</blockquote>':''
}
export function session(root,s,data,save,render,end){
  const {items,pos,mode}=s
  const item=items[pos], q=data.byId.get(item.id)
  const exam=mode==='Exam', last=pos===items.length-1
  const done=i=>exam?!!i.answer:i.checked
  const count=items.filter(done).length
  const jump=n=>{s.pos=n;save();render()}
  const action=exam||item.checked?last?msg('session.finish'):msg('session.next'):q.model?msg('session.compare'):msg('session.check')
  root.innerHTML=`<div class="study exercise ${exam?'exam':'practice'}">
  <div class="row session-head"><h1>${icon(exam?'exams':'practice')}${msg('mode.'+mode)}</h1><strong id="clock"></strong></div>
  <div class="row"><b>${msg('session.question',{pos:pos+1,total:items.length})}</b>
  <small data-msg="session.status" data-vars='${JSON.stringify({done:count,left:items.length-count})}'></small></div>
  ${bar(count/items.length*100,'session.progress')}
  <div class="card question"><div class="kicker"><span>${esc(q.level)}</span> ${label(q.type)}</div>
  <p class="direction">${msg(instructionFields(q).direction)}</p>
  ${passage(q,data)}<h2>${promptView(q,false)}</h2>
  <form novalidate>${item.checked?correction(q,item):registry.get(q.type).render(q,item.answer,item.order)}
  <div class="actions controls"><button type="button" id="prev" ${pos?'':'disabled'}>${msg('session.prev')}</button>
  <button class="primary">${action}</button>
  ${exam&&!last?'<button type="button" id="finish">'+msg('session.end')+'</button>':''}</div>
  <div role="alert"></div></form></div>
  <div class="actions steps">${items.map((i,n)=>`<button data-jump="${n}" ${pos===n?'aria-current="step"':''} ${!exam&&!i.checked&&n>items.findIndex(x=>!x.checked)&&items.some(x=>!x.checked)?'disabled':''}>${n+1}${done(i)?' ✓':''}</button>`).join('')}</div></div>`
  const form=root.querySelector('form')
  form.oninput=e=>{
    if(e.target.name!=='answer') return
    item.answer=e.target.value.trim()?e.target.value:''
    save()
    if(exam){
      const n=items.filter(done).length
      bind(root.querySelector('small'),'session.status',{done:n,left:items.length-n})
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
    if(!exam||await confirmAction(t('session.confirm',{count:items.filter(i=>!done(i)).length}),t('session.submit'))) end()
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
      bind(form.querySelector('[role=alert]'),'session.required')
      return
    }
    item.checked=true;save();render()
  }
}
