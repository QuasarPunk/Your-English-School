import {msg,english} from '../components/messages.js'
import {has} from '../services/i18n.js'

// Adapt legacy composite prompts at the presentation boundary only.
export function instructionFields(q){
  if(q.readingId) return {direction:'instruction.read',text:q.prompt}
  const direction='instruction.'+q.type
  if(q.parts) return {direction,text:'“'+q.parts[0]+'”'}
  if(q.model) return {direction,task:'writing.'+q.id+'.task'}
  const content=q.prompt.replace(/^Correct only the error\. Keep the original wording: /,'')
  const fields={direction,text:content}
  if(q.id==='b2-002'||q.id==='c1-018'){
    fields.direction=q.id==='b2-002'?'instruction.would':'instruction.backshift'
    fields.text=content.slice(content.indexOf(':')+1).trim()
  }
  const hint=fields.text.match(/ \(([^()]+)\)$/)
  if(hint&&has('hint.'+hint[1])){
    fields.hint='hint.'+hint[1]
    fields.text=fields.text.slice(0,hint.index)
  }
  return fields
}
export function promptView(q,full=true){
  const {direction,text,hint,task}=instructionFields(q)
  return (full?msg(direction)+' ':'')+
    (task&&has(task)?msg(task):english(text??q.prompt))+(hint?' ('+msg(hint)+')':'')
}
export function criterion(q,i){
  const key='writing.'+q.id+'.check'+(i+1)
  return has(key)?msg(key):english(q.criteria[i])
}
