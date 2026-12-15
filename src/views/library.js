import {esc,link,icon} from '../components/ui.js'

export function library(lessons,lang){
  return '<h1>'+icon('library')+'Grammar library</h1><p>Explore grammar and written phonetics. Choose English or Spanish explanations in Settings.</p>'+lessons.map(l=>`
  <details class="lesson ${l.id==='Phonetics Theory'?'phonetics':''}"><summary>${icon('library')}${esc(l.id)}</summary>
  <p lang="${lang}">${esc(l[lang])}</p>
  <blockquote>${esc(l.example)}<br><span lang="es">${esc(l.translation)}</span></blockquote>
  ${l.negative?'<p>Negative · '+esc(l.negative)+'<br>Question · '+esc(l.question)+'</p>':''}
  <p><b>Watch out</b> · ${esc(l.error)}</p><p><b>Compare</b> · ${esc(l.compare)}</p>
  <p><b>Explain it in English</b> · ${esc(l.teach)}</p>
  ${link('practice/'+encodeURIComponent(l.id),'Practice '+esc(l.id),'primary')}</details>`).join('')
}
