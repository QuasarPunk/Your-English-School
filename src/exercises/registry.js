import {esc} from '../components/ui.js'
export function normalize(text,{case:fold=true,spaces=true,punctuation=true}={}) {
  let v=text.normalize('NFC').replaceAll('’',"'")
  if(spaces) v=v.trim().replace(/\s+/g,' ')
  if(punctuation) v=v.replace(/[.!?]$/,'')
  return fold?v.toLowerCase():v
}
const typed={
  render:(q,a)=>`<label>Your answer<input name="answer" autocomplete="off" required value="${esc(a)}"></label>`,
  evaluate:(q,a)=>q.answers.some(v=>normalize(v,q.normalize)===normalize(a,q.normalize))
}
const choice={
  render:(q,a,order)=>order.map(id=>{
    const option=q.options.find(o=>o.id===id)
    return `<label class="option"><input type="radio" required name="answer" value="${esc(id)}" ${a===id?'checked':''}> ${esc(option.text)}</label>`
  }).join(''),
  evaluate:(q,a)=>a===q.answers[0]
}
const ordering={
  ...typed,
  render(q,a,order){
    const used=a?a.split(',').map(Number):[]
    const buttons=ids=>ids.map(i=>`<button type="button" data-part="${i}">${esc(q.parts[i])}</button>`).join('')
    return `<p>Select fragments in order. Select a placed fragment to remove it.</p>
      <div class="actions">${buttons(order.filter(i=>!used.includes(i)))}</div>
      <div class="card actions" aria-live="polite">${buttons(used)||'Your sentence'}</div>`
  },
  evaluate:(q,a)=>typed.evaluate(q,display(q,a))
}
const writing={
  render:(q,a)=>`<p>Self-assessment · Suggested length: ${esc(q.length)}</p><ul>${q.criteria.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul><label>Your draft<textarea name="answer" required>${esc(a)}</textarea></label><small>Draft saved locally as you type. Compare with a model after submission.</small>`,
  evaluate:()=>null
}
export const registry=new Map([
  ['Multiple Choice',choice],['True or False',choice],['Fill in the Blank',typed],
  ['Error Correction',typed],['Sentence Ordering',ordering],['Guided Writing',writing]
])
export function display(q,a){
  if(!a) return 'Unanswered'
  if(q.parts) return a.split(',').map(i=>q.parts[i]).join(' ')
  return q.options?.find(o=>o.id===a)?.text ?? a
}
export const evaluate=(q,a)=>registry.get(q.type).evaluate(q,a)
