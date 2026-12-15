import {languages,detect} from '../services/i18n.js'
import {counts,defaults,key} from '../config/settings.js'
import {evaluate} from '../exercises/registry.js'

function check(ok){
  if(!ok) throw Error('Invalid or incompatible progress file.')
}
const unique=a=>new Set(a).size===a.length
const stamp=n=>Number.isSafeInteger(n)&&n>0&&n<=8640000000000000

export function decode(raw,data){
  const state=JSON.parse(raw)
  if(state.version===0){
    state.prefs={...defaults().prefs,...state.prefs}
    state.active??=null
    state.version=1
  }
  const p=state.prefs
  check(state.version===1&&Array.isArray(state.history)&&p&&counts.includes(p.count))
  // v1 backups used lang exclusively for explanations. Keep that choice.
  if(!Object.hasOwn(p,'ui')) p.ui=detect()
  check(languages.includes(p.ui))
  check(['auto','en','es'].includes(p.lang)&&['Light','Dark'].includes(p.theme)&&data.taxonomy.level.includes(p.level))
  const sessions=state.active===null?state.history:[state.active,...state.history]
  check(unique(sessions.map(s=>s.id)))
  for(const s of sessions){
    const active=s===state.active
    check(typeof s.id==='string'&&/^[a-z0-9-]{1,80}$/i.test(s.id))
    check(['Practice','Exam','Review','Quick'].includes(s.mode)&&stamp(s.start))
    check(Number.isInteger(s.limit)&&s.limit>=0&&s.limit<=14400000&&(!s.limit||s.mode==='Exam'))
    check(active?s.end===undefined:stamp(s.end)&&s.end>=s.start)
    check(Array.isArray(s.items)&&s.items.length>0&&s.items.length<=50&&unique(s.items.map(i=>i.id)))
    check(Number.isInteger(s.pos)&&s.pos>=0&&s.pos<s.items.length)
    for(const item of s.items){
      const q=data.byId.get(item.id)
      check(q&&typeof item.answer==='string'&&typeof item.checked==='boolean')
      const order=q.options?.map(o=>o.id)??q.parts?.map((_,i)=>i)??[]
      check(Array.isArray(item.order)&&unique(item.order)&&order.length===item.order.length&&order.every(v=>item.order.includes(v)))
      if(item.answer&&q.options) check(order.includes(item.answer))
      if(item.answer&&q.parts){
        const parts=item.answer.split(',')
        check(unique(parts)&&parts.every(i=>order.map(String).includes(i)))
      }
      if(active) check(item.result===undefined&&(!item.checked||s.mode!=='Exam'&&item.answer.trim()))
      else check(item.checked&&item.result===(item.answer.trim()?evaluate(q,item.answer):null))
    }
  }
  return state
}
export function restore(data,storage=localStorage){
  const raw=storage.getItem(key)
  return raw===null?defaults():decode(raw,data)
}
export const encode=state=>JSON.stringify(state)
export const persist=(state,storage=localStorage)=>storage.setItem(key,encode(state))
