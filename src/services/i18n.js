import en from '../../data/locales/en.json' with {type:'json'}
import es from '../../data/locales/es.json' with {type:'json'}

export const catalogs={es,en}
export const languages=Object.keys(catalogs)
export function detect(language=globalThis.navigator?.language){
  const code=language?.toLowerCase().split('-')[0]
  return languages.includes(code)?code:'es'
}
let current=detect()
const listeners=new Set()
export const language=()=>current
export const explanation=prefs=>prefs.lang==='auto'?(['en','es'].includes(current)?current:'en'):prefs.lang
export function subscribe(fn){
  listeners.add(fn)
  return ()=>listeners.delete(fn)
}
export function setLanguage(code){
  if(!languages.includes(code)||code===current) return
  current=code
  listeners.forEach(fn=>fn(current))
}
function lookup(code,key){
  return key.split('.').reduce((obj,k)=>obj&&Object.hasOwn(obj,k)?obj[k]:undefined,catalogs[code])
}
export const has=key=>lookup('en',key)!==undefined
export function t(key,vars={},code=current){
  let value=lookup(code,key)??lookup('en',key)
  if(value&&typeof value==='object'){
    const category=new Intl.PluralRules(code).select(vars.count)
    value=value[category]??value.other
  }
  if(typeof value!=='string') return key
  return value.replace(/\{(\w+)\}/g,(_,name)=>{
    const v=vars[name]
    return typeof v==='number'?number(v,code):String(v??'')
  })
}
export const number=(v,code=current)=>new Intl.NumberFormat(code).format(v)
export const percent=v=>v===null?'—':new Intl.NumberFormat(current,{style:'percent'}).format(v/100)
export const date=(stamp,withTime=false)=>new Intl.DateTimeFormat(current,{
  dateStyle:'medium',...(withTime?{timeStyle:'short'}:{})
}).format(stamp)
export const category=value=>has('taxonomy.'+value)?t('taxonomy.'+value):value

