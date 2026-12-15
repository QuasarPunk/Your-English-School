import {t,language,setLanguage,subscribe} from './services/i18n.js'
import {languageSwitch} from './components/languageSwitch.js'
import {bind,translate} from './components/messages.js'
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
document.querySelector('.skip').onclick=event=>{
  event.preventDefault()
  root.focus()
}

function boot(data){
  let state,protectedCopy=false
  try{state=restore(data)}
  catch{
    state=defaults()
    protectedCopy=true
    bind(notice,'shell.readError')
  }
  function save(next=state,replace=false){
    if(protectedCopy&&!replace) return false
    try{
      persist(next)
      protectedCopy=false
      delete notice.dataset.msg
      notice.textContent=''
      return true
    }catch{
      bind(notice,'shell.saveError')
      return false
    }
  }
  function applyTheme(){
    const dark=state.prefs.theme==='Dark'
    document.documentElement.classList.toggle('dark',dark)
    theme.innerHTML=icon(dark?'sun':'moon')
    theme.title=dark?t('shell.day'):t('shell.dark')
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
    if(state.active&&!await confirmAction(t('shell.replace'),t('shell.new'))) return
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
    if(clock) clock.textContent=t('session.remaining',{time:time(Math.ceil(left/1000)*1000)})
  }
  setLanguage(state.prefs.ui)
  const syncSwitch=languageSwitch(document.querySelector('.language'),code=>{
    state.prefs.ui=code
    save()
  })
  function localize(){
    document.documentElement.lang=language()
    document.title=t('nav.'+route()[0])+' · Your English School'
    syncSwitch()
    applyTheme()
    translate(document,data,state.prefs)
    root.querySelector('form.config')?.dispatchEvent(new Event('localized'))
    tick()
  }
  let fade
  subscribe(()=>{
    fade?.cancel()
    localize()
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      fade=root.animate([{opacity:.84},{opacity:1}],{duration:150,easing:'ease-out'})
    }
  })
  function render(){
    const [page,arg]=route()
    root.dataset.page=page
    const {prefs,active}=state
    nav.innerHTML=routes.map(key=>
      `<a href="#${key}" ${page===key?'aria-current="page"':''} data-msg="nav.${key}"></a>`).join('')
    if(page==='session'&&active) session(root,active,data,()=>save(),render,end)
    else if(page==='results'){
      const s=state.history.find(h=>h.id===arg)
      root.innerHTML=s?results(s,data):'<h1 data-msg="shell.unavailable"></h1>'
    }
    else if(page==='settings') settings(root,state,data,next=>{
      if(!save(next,next.history!==state.history)) return false
      state=next;setLanguage(next.prefs.ui);render();return true
    })
    else if(page==='library') root.innerHTML=library(data.lessons)
    else if(['practice','exams'].includes(page)) configure(root,data,prefs,page==='practice'?'Practice':'Exam',arg,start)
    else dashboard(root,state,data,page==='session'?'home':page,start)
    root.focus({preventScroll:true})
    window.scrollTo(0,0)
    localize()
  }
  window.addEventListener('hashchange',render)
  setInterval(tick,500)
  render()
}
document.documentElement.lang=language()
translate(document,{},defaults().prefs)
load().then(boot).catch(error=>{
  console.error(error)
  root.textContent=t('shell.failure')
})
