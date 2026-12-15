import {esc,link,icon,bar,time} from '../components/ui.js'
import {art} from '../components/art.js'
import {score} from '../core/sessionManager.js'
import {summarize} from '../services/progressService.js'
import {correction} from './session.js'

const pct=n=>n===null?'—':n+'%'
const activities=[
  ['practice','Practice','Get instant feedback'],
  ['exams','Exams','Test your skills'],
  ['review','Review mistakes','Try missed questions'],
  ['library','Grammar library','Explore the rules'],
  ['progress','Progress','Track your learning']
]
function hero(state){
  return `<section class="hero"><img src="./assets/images/flight.svg" alt=""><div class="intro">
  <div class="kicker">Learn. Practice. Improve.</div><h1>${state.history.length?'Welcome back!':'Ready to learn?'}</h1>
  <p>Build your English skills, one question at a time.</p>
  <div class="actions">${state.active?link('session','Continue session','primary'):
    '<button class="primary" id="quick">'+icon('bolt')+'Quick challenge</button>'}
    <small>${state.active?state.active.mode:state.prefs.level+' · 10 questions'}</small></div></div></section>
  <h2>Choose your activity</h2><div class="grid">${activities.map(([route,title,desc])=>
    `<a href="#${route}" class="card tile ${route}">${art(route)}<h3>${title}</h3><p>${desc}</p></a>`).join('')}</div>`
}
function breakdown(stats){
  return '<h2>Performance by area</h2>'+[['level','CEFR level'],['grammarFocus','Grammar'],['skills','Skills'],['topics','Topics']].map(([key,title])=>
    `<details open><summary>${title}</summary>${stats.groups(key).map(g=>`
    <div class="row">${esc(g.name)}<small>${g.correct}/${g.total} · ${pct(g.percent)}</small></div>${bar(g.percent,g.name)}`).join('')||'<p>No scored answers yet.</p>'}</details>`).join('')
}
function historyList(rows){
  return rows.map(s=>{
    const {percent}=score(s.items)
    return `<a class="row card tile" href="#results/${s.id}"><span><b>${s.mode}</b> · ${new Date(s.end).toLocaleString('en-GB')}<br><small>${s.items.filter(i=>i.answer).length} answered · ${time(s.end-s.start)}</small></span>
    <strong>${pct(percent)}</strong></a>`
  }).join('')||'<div class="card">Finish a session to see your answers, explanations and writing here.</div>'
}
export function dashboard(root,state,data,route,start){
  const stats=summarize(state.history,data.byId)
  const {summary,items,streak,days,duration,mistakes,grammar}=stats
  if(route==='review'){
    root.innerHTML='<h1>'+icon('review')+'Review mistakes</h1>'+(mistakes.length?
      '<p>Most frequent mistakes first. Counts include every finished attempt.</p><button class="primary" id="retry">Practice up to 50 mistakes</button>'+
      mistakes.map(g=>{
        const q=data.byId.get(g.name)
        return `<details><summary>${esc(q.prompt)} · ${g.wrong} incorrect · ${g.correct} correct</summary>
        <p>${esc(data.texts.get(q.readingId)?.text||q.context)}</p>${correction(q,g.lastWrong,state.prefs.lang)}
        <button data-retry="${esc(q.id)}">Retry this question</button></details>`
      }).join(''):'<div class="card empty">'+art('review')+'<h3>Your review list is clear</h3><p>Missed questions will appear here after a session.</p>'+link('practice','Start practice','primary')+'</div>')
    root.querySelectorAll('[data-retry]').forEach(b=>b.onclick=()=>start([b.dataset.retry],'Review'))
    if(mistakes.length) root.querySelector('#retry').onclick=()=>start(mistakes.slice(0,50).map(g=>g.name),'Review')
    return
  }
  const home=route==='home'
  const weak=grammar.find(g=>g.wrong)
  const metrics=[['Exercises completed',items.length],['Overall accuracy',pct(summary.percent)],['Study time · min:sec',time(duration)],['Study streak',streak+' days']]
  root.innerHTML=(home?hero(state):'<h1>'+icon('progress')+'Your progress</h1><p>CEFR categories describe practice material. These results are not a certification.</p>')+
    `<div class="row snapshot"><h2>Learning snapshot</h2>${home?link('progress','View progress'):''}</div>
    <div class="stats">${metrics.map(([label,value],i)=>`<div class="card">${icon(['check','target','clock','streak'][i])}<div><strong>${value}</strong><small>${label}</small></div></div>`).join('')}</div>
    <p>${items.length?days+' study days · '+summary.total+' automatically marked · '+(items.length-summary.total)+' self-assessed. Accuracy excludes writing and blanks.':'Complete your first session to start tracking accuracy and study days.'}</p>
    ${weak?`<section class="card"><h3>Suggested practice</h3><p>Your lowest grammar score is ${esc(weak.name)} (${weak.correct}/${weak.total}). Try another round.</p>${link('practice/'+encodeURIComponent(weak.name),'Practice this topic')}</section>`:mistakes.length?link('review','Review missed questions'):''}
    ${home?'':breakdown(stats)+'<h2>Most frequent mistakes</h2>'+ (mistakes.slice(0,5).map(g=>'<p>'+esc(data.byId.get(g.name).prompt)+' · '+g.wrong+' missed</p>').join('')||'<p>No mistakes recorded.</p>')+link('review','Open review')+
    '<h2>Accuracy over time</h2><div class="card">'+(state.history.slice(0,12).reverse().map(s=>{
      const n=score(s.items).percent
      return new Date(s.end).toLocaleDateString('en-GB')+' · '+pct(n)+bar(n??0)
    }).join('')||'Your last 12 sessions will appear here.')+'</div>'}
    <h2>${home?'Recent sessions':'Session history'}</h2>${historyList(state.history.slice(0,home?3:undefined))}`
  const quick=root.querySelector('#quick')
  if(quick) quick.onclick=()=>start(null,'Quick')
}
