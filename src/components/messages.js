import {t,date,number,percent,category,explanation,has} from '../services/i18n.js'
import {esc} from './ui.js'

// Only leaf text and labelled attributes change. Inputs and their listeners stay mounted.
export function msg(key,vars={}){
  return `<span data-msg="${esc(key)}" data-vars="${esc(JSON.stringify(vars))}"></span>`
}
export function bind(el,key,vars={}){
  el.dataset.msg=key
  el.dataset.vars=JSON.stringify(vars)
  el.textContent=t(key,vars)
}
export const english=text=>`<span lang="en">${esc(text)}</span>`
export const label=value=>has('taxonomy.'+value)?msg('taxonomy.'+value):esc(value)
export function translate(root,data,prefs){
  const lang=explanation(prefs)
  for(const el of root.querySelectorAll('[data-msg]')){
    const key=el.dataset.msg
    const vars=JSON.parse(el.dataset.vars||'{}')
    switch(key){
      case '@number':el.textContent=number(vars.value);break
      case '@date':el.textContent=date(vars.value,vars.time);break
      case '@percent':el.textContent=percent(vars.value);break
      case '@weak':el.textContent=t('stats.weak',{...vars,topic:category(vars.topic)});break
      case '@explain':
        el.lang=lang
        el.textContent=data.byId.get(vars.id).explanation[lang]
        break
      case '@lesson':
        el.lang=lang
        el.parentElement.lang=lang
        el.textContent=data.lessons.find(l=>l.id===vars.id)[lang]
        break
      case '@compare':
        el.lang=lang
        el.textContent=t('compare.'+vars.id,{},lang)
        break
      default:el.textContent=t(key,vars)
    }
  }
  for(const attr of ['aria-label','title','placeholder']){
    for(const el of root.querySelectorAll('[data-'+attr+']')){
      el.setAttribute(attr,t(el.getAttribute('data-'+attr)))
    }
  }
}
