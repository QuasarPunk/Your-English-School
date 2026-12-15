import {languages,language,t,setLanguage} from '../services/i18n.js'

export function languageSwitch(host,save){
  host.setAttribute('role','group')
  host.style.setProperty('--languages',languages.length)
  const controls=languages.map(code=>{
    const button=document.createElement('button')
    button.type='button'
    button.dataset.code=code
    button.textContent=code.toUpperCase()
    button.onclick=()=>{
      save(code)
      setLanguage(code)
    }
    host.append(button)
    return button
  })
  return ()=>{
    host.setAttribute('aria-label',t('shell.language'))
    host.style.setProperty('--index',languages.indexOf(language()))
    for(const button of controls){
      const code=button.dataset.code
      button.setAttribute('aria-pressed',String(code===language()))
      button.title=t('shell.'+code)
      button.setAttribute('aria-label',button.textContent+' · '+button.title)
    }
  }
}

