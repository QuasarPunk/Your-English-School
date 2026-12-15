import {detect} from '../services/i18n.js'
export const counts=[5,10,15,20,30,50]
export const defaults=()=>({version:1,prefs:{theme:'Dark',lang:'auto',ui:detect(),count:10,level:'A1'},history:[],active:null})
export const key='yes.progress'
