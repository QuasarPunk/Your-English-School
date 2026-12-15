import {confirmAction} from './components/confirm.js'
import {load} from './core/contentLoader.js'
import {restore,persist} from './core/storage.js'
import {defaults} from './config/settings.js'
import {create,finish} from './core/sessionManager.js'
import {sample,filter} from './core/questionSelector.js'
import {routes,route,navigate} from './router.js'
import {icon,time} from './components/ui.js'
import {configure} from './views/configure.js'
import {session,results} from './views/session.js'
import {dashboard} from './views/dashboard.js'
import {library} from './views/library.js'
import {settings} from './views/settings.js'

const root=document.querySelector('main')
const theme=document.querySelector('#theme')
const notice=document.querySelector('#notice')
const nav=document.querySelector('nav')

function boot(data){
  let state,protectedCopy=false
  try{state=restore(data)}
  catch{
    state=defaults()
    protectedCopy=true
    notice.textContent='Stored data could not be read. Changes are temporary until you import a backup or reset progress.'
  }
  function save(next=state,replace=false){
    if(protectedCopy&&!replace) return false
    try{
      persist(next)
      protectedCopy=false
      notice.textContent=''
      return true
    }catch{
      notice.textContent='Could not save locally. Export your progress before closing this tab.'
      return false
    }
  }
  function applyTheme(){
    const dark=state.prefs.theme==='Dark'
    document.documentElement.classList.toggle('dark',dark)
    theme.innerHTML=icon(dark?'sun':'moon')
    theme.title=dark?'Switch to day theme':'Switch to dark theme'
    theme.setAttribute('aria-label',theme.title)
  }
  theme.onclick=()=>{
    state.prefs.theme=state.prefs.theme==='Dark'?'Light':'Dark'
    applyTheme();save()
    if(route()[0]==='settings') render()
  }
  async function start(ids,mode,minutes=0){
    ids??=sample(filter(data.questions,{level:[state.prefs.level]}),10)
    if(!ids.length) return
    if(state.active&&!await confirmAction('Discard your unfinished session and start a new one?','Start new session')) return
    state.active=create(ids,data.byId,mode,minutes)
    save()
    navigate('session')
  }
  function end(){
    document.querySelector('dialog[open]')?.close('cancel')
    const s=finish(state,data.byId)
    if(!s) return
    save()
    navigate('results/'+s.id)
  }
  function tick(){
    const s=state.active
    if(!s||!s.limit) return
    const left=s.start+s.limit-Date.now()
    if(left<=0) return end()
    const clock=document.querySelector('#clock')
    if(clock) clock.textContent=time(Math.ceil(left/1000)*1000)+' left'
  }
  function render(){
    const [page,arg]=route()
    root.dataset.page=page
    const {prefs,active}=state
    applyTheme()
    nav.innerHTML=Object.entries(routes).map(([key,label])=>
      `<a href="#${key}" ${page===key?'aria-current="page"':''}>${label}</a>`).join('')
    document.title=(routes[page]||'Session')+' · Your English School'
    if(page==='session'&&active) session(root,active,data,prefs.lang,()=>save(),render,end)
    else if(page==='results'){
      const s=state.history.find(h=>h.id===arg)
      root.innerHTML=s?results(s,data,prefs.lang):'<h1>Session unavailable</h1>'
    }
    else if(page==='settings') settings(root,state,data,next=>{
      if(!save(next,next.history!==state.history)) return false
      state=next;render();return true
    })
    else if(page==='library') root.innerHTML=library(data.lessons,prefs.lang)
    else if(['practice','exams'].includes(page)) configure(root,data,prefs,page==='practice'?'Practice':'Exam',arg,start)
    else dashboard(root,state,data,page==='session'?'home':page,start)
    root.focus({preventScroll:true})
    window.scrollTo(0,0)
    tick()
  }
  window.addEventListener('hashchange',render)
  setInterval(tick,500)
  render()
}
load().then(boot).catch(error=>{
  console.error(error)
  root.textContent='Unable to load the school. Check the content files and serve this folder over HTTP.'
})
