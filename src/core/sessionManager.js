import {shuffle} from './questionSelector.js'
import {evaluate} from '../exercises/registry.js'
export function create(ids, byId, mode, minutes=0, now=Date.now()){
  const items=ids.map(id=>{
    const q=byId.get(id)
    const order=q.options?q.options.map(o=>o.id):q.parts?Object.keys(q.parts).map(Number):[]
    const visual=q.type==='True or False'?order:shuffle(order)
    if(q.parts&&visual.every((v,i)=>v===i)) visual.push(visual.shift())
    return {id,order:visual,answer:'',checked:false}
  })
  return {id:crypto.randomUUID(),items,mode,start:now,limit:minutes*60000,pos:0}
}
export function finish(state, byId, now=Date.now()){
  const s=state.active
  if(!s) return
  for(const item of s.items){
    const q=byId.get(item.id)
    item.result=item.answer.trim()?evaluate(q,item.answer):null
    item.checked=true
  }
  s.end=s.limit?Math.min(now,s.start+s.limit):now
  if(!state.history.some(h=>h.id===s.id)) state.history.unshift(s)
  state.active=null
  return s
}
export function score(items){
  const correct=items.filter(i=>i.result===true).length
  const wrong=items.filter(i=>i.result===false).length
  const total=correct+wrong
  return {correct,wrong,total,percent:total?Math.round(correct*100/total):null}
}
