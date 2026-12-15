import {msg} from '../components/messages.js'
import {criterion} from './instructions.js'
import {t} from '../services/i18n.js'
import {esc} from '../components/ui.js'
export function normalize(text,{case:fold=true,spaces=true,punctuation=true}={}) {
  let v=text.normalize('NFC').replaceAll('’',"'")
  if(spaces) v=v.trim().replace(/\s+/g,' ')
  if(punctuation) v=v.replace(/[.!?]$/,'')
  return fold?v.toLowerCase():v
}
const typed={
  render:(q,a)=>`<label>${msg('session.answer')}<input lang="en" name="answer" autocomplete="off" required value="${esc(a)}"></label>`,
  evaluate:(q,a)=>q.answers.some(v=>normalize(v,q.normalize)===normalize(a,q.normalize))
}
const choice={
  render:(q,a,order)=>order.map(id=>{
    const option=q.options.find(o=>o.id===id)
    return `<label class="option" lang="en"><input type="radio" required name="answer" value="${esc(id)}" ${a===id?'checked':''}> ${esc(option.text)}</label>`
  }).join(''),
  evaluate:(q,a)=>a===q.answers[0]
}
const ordering={
  ...typed,
  render(q,a,order){
    const used=a?a.split(',').map(Number):[]
    const buttons=ids=>ids.map(i=>`<button lang="en" type="button" data-part="${i}">${esc(q.parts[i])}</button>`).join('')
    return `<p>${msg('instruction.order')}</p>
      <div class="actions">${buttons(order.filter(i=>!used.includes(i)))}</div>
      <div class="card actions" aria-live="polite">${buttons(used)||msg('instruction.sentence')}</div>`
  },
  evaluate:(q,a)=>typed.evaluate(q,display(q,a))
}
const writing={
  render:(q,a)=>`<p>${msg('instruction.length',{range:q.length.replace(/ words$/,'')})}</p>
  <ul>${q.criteria.map((_,i)=>'<li>'+criterion(q,i)+'</li>').join('')}</ul>
  <label>${msg('instruction.draft')}<textarea lang="en" name="answer" required>${esc(a)}</textarea></label>
  <small>${msg('instruction.saved')}</small>`,
  evaluate:()=>null
}
export const registry=new Map([
  ['Multiple Choice',choice],['True or False',choice],['Fill in the Blank',typed],
  ['Error Correction',typed],['Sentence Ordering',ordering],['Guided Writing',writing]
])
export function display(q,a){
  if(!a) return t('session.unanswered')
  if(q.parts) return a.split(',').map(i=>q.parts[i]).join(' ')
  return q.options?.find(o=>o.id===a)?.text ?? a
}
export const evaluate=(q,a)=>registry.get(q.type).evaluate(q,a)
