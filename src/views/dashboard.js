import {esc,link,icon,bar,time} from '../components/ui.js'
import {msg,label,english} from '../components/messages.js'
import {art} from '../components/art.js'
import {score} from '../core/sessionManager.js'
import {summarize} from '../services/progressService.js'
import {correction} from './session.js'
import {promptView} from '../exercises/instructions.js'

const pct=value=>msg('@percent',{value})
const activities=['practice','exams','review','library','progress']
function hero(state){
  return `<section class="hero"><img src="./assets/images/flight.svg" alt=""><div class="intro">
  <div class="kicker">${msg('shell.tagline')}</div><h1>${state.history.length?msg('home.welcome'):msg('home.ready')}</h1>
  <p>${msg('home.intro')}</p>
  <div class="actions">${state.active?link('session',msg('home.resume'),'primary'):
    '<button class="primary" id="quick">'+icon('bolt')+msg('home.quick')+'</button>'}
    <small>${state.active?msg('mode.'+state.active.mode):esc(state.prefs.level)+' · '+msg('config.total',{count:10})}</small></div></div></section>
  <h2>${msg('home.choose')}</h2><div class="grid">${activities.map(route=>
    `<a href="#${route}" class="card tile ${route}">${art(route)}<h3>${route==='review'?msg('review.title'):msg('nav.'+route)}</h3><p>${msg('home.'+route)}</p></a>`).join('')}</div>`
}
function breakdown(stats){
  return '<h2>'+msg('stats.areas')+'</h2>'+['level','grammarFocus','skills','topics'].map(key=>
    `<details open><summary>${msg('group.'+key)}</summary>${stats.groups(key).map(g=>`
    <div class="row">${label(g.name)}<small>${msg('@number',{value:g.correct})}/${msg('@number',{value:g.total})} · ${pct(g.percent)}</small></div>${bar(g.percent,key==='level'?g.name:'taxonomy.'+g.name)}`).join('')||'<p>'+msg('stats.empty')+'</p>'}</details>`).join('')
}
function historyList(rows){
  return rows.map(s=>{
    const {percent}=score(s.items)
    return `<a class="row card tile" href="#results/${s.id}"><span><b>${msg('mode.'+s.mode)}</b> · ${msg('@date',{value:s.end,time:true})}<br>
    <small>${msg('stats.answered',{count:s.items.filter(i=>i.answer).length})} · ${time(s.end-s.start)}</small></span>
    <strong>${pct(percent)}</strong></a>`
  }).join('')||'<div class="card">'+msg('stats.noHistory')+'</div>'
}
function review(root,mistakes,data,start){
  root.innerHTML='<h1>'+icon('review')+msg('review.title')+'</h1>'+(mistakes.length?
    '<p>'+msg('review.info')+'</p><button class="primary" id="retry">'+msg('review.batch')+'</button>'+
    mistakes.map(g=>{
      const q=data.byId.get(g.name)
      return `<details><summary>${promptView(q)} · ${msg('review.counts',{wrong:g.wrong,right:g.correct})}</summary>
      <p>${english(data.texts.get(q.readingId)?.text||q.context)}</p>${correction(q,g.lastWrong)}
      <button data-retry="${esc(q.id)}">${msg('review.retry')}</button></details>`
    }).join(''):'<div class="card empty">'+art('review')+'<h3>'+msg('review.clear')+'</h3><p>'+msg('review.future')+'</p>'+link('practice',msg('review.start'),'primary')+'</div>')
  root.querySelectorAll('[data-retry]').forEach(b=>b.onclick=()=>start([b.dataset.retry],'Review'))
  if(mistakes.length) root.querySelector('#retry').onclick=()=>start(mistakes.slice(0,50).map(g=>g.name),'Review')
}
export function dashboard(root,state,data,route,start){
  const stats=summarize(state.history,data.byId)
  const {summary,items,streak,days,duration,mistakes,grammar}=stats
  if(route==='review') return review(root,mistakes,data,start)
  const home=route==='home'
  const weak=grammar.find(g=>g.wrong)
  const metrics=[
    ['stats.completed',msg('@number',{value:items.length})],['stats.accuracy',pct(summary.percent)],
    ['stats.time',time(duration)],['stats.streak',msg('stats.days',{count:streak})]
  ]
  root.innerHTML=(home?hero(state):'<h1>'+icon('progress')+msg('stats.title')+'</h1><p>'+msg('stats.cefr')+'</p>')+
    `<div class="row snapshot"><h2>${msg('stats.snapshot')}</h2>${home?link('progress',msg('stats.view')):''}</div>
    <div class="stats">${metrics.map(([key,value],i)=>`<div class="card">${icon(['check','target','clock','streak'][i])}<div><strong>${value}</strong><small>${msg(key)}</small></div></div>`).join('')}</div>
    <p>${items.length?msg('stats.studyDays',{count:days})+' · '+msg('stats.totals',{auto:summary.total,self:items.length-summary.total}):msg('stats.first')}</p>
    ${weak?`<section class="card"><h3>${msg('stats.suggest')}</h3><p>${msg('@weak',{topic:weak.name,right:weak.correct,total:weak.total})}</p>${link('practice/'+encodeURIComponent(weak.name),msg('stats.try'))}</section>`:mistakes.length?link('review',msg('review.title')):''}
    ${home?'':breakdown(stats)+'<h2>'+msg('stats.errors')+'</h2>'+ (mistakes.slice(0,5).map(g=>'<p>'+promptView(data.byId.get(g.name))+' · '+msg('stats.missed',{count:g.wrong})+'</p>').join('')||'<p>'+msg('stats.none')+'</p>')+link('review',msg('review.open'))+
    '<h2>'+msg('stats.trend')+'</h2><div class="card">'+(state.history.slice(0,12).reverse().map(s=>{
      const n=score(s.items).percent
      return msg('@date',{value:s.end})+' · '+pct(n)+bar(n??0)
    }).join('')||msg('stats.future'))+'</div>'}
    <h2>${home?msg('stats.recent'):msg('stats.history')}</h2>${historyList(state.history.slice(0,home?3:undefined))}`
  const quick=root.querySelector('#quick')
  if(quick) quick.onclick=()=>start(null,'Quick')
}
