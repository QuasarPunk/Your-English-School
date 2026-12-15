import {esc,link,icon} from '../components/ui.js'
import {msg,english,label} from '../components/messages.js'

export function library(lessons){
  return '<h1>'+icon('library')+msg('nav.library')+'</h1><p>'+msg('library.info')+'</p>'+lessons.map(l=>{
    const phonetics=l.id==='Phonetics Theory'
    return `<details class="lesson ${phonetics?'phonetics':''}"><summary>${icon('library')}${label(l.id)}</summary>
    <p data-lesson>${msg('@lesson',{id:l.id})}</p>
    <blockquote>${english(l.example)}<br><span lang="es">${esc(l.translation)}</span></blockquote>
    ${l.negative?'<p>'+msg('library.negative')+' · '+english(l.negative)+'<br>'+msg('library.question')+' · '+english(l.question)+'</p>':''}
    <p><b>${msg('library.warning')}</b> · ${phonetics?msg('library.ed'):english(l.error)}</p>
    <p><b>${msg('library.compare')}</b> · ${msg('@compare',{id:l.id})}</p>
    <p><b>${msg('library.teach')}</b> · ${english(l.teach)}</p>
    ${link('practice/'+encodeURIComponent(l.id),msg('library.practice'),'primary')}</details>`
  }).join('')
}
