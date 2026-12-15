import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {languages} from '../src/services/i18n.js'
import {routes} from '../src/router.js'
import {data} from './validate-content.mjs'
import {instructionFields} from '../src/exercises/instructions.js'

const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8')

// JSON.parse alone silently discards repeated properties. Scan quoted keys
// within their own object scope, including escaped Unicode spellings.
export function parseCatalog(raw){
  const obj=JSON.parse(raw)
  const stack=[]
  for(const [token] of raw.matchAll(/"(?:\\.|[^"\\])*"\s*:?|[{}]/g)){
    if(token==='{') stack.push(new Set())
    else if(token==='}') stack.pop()
    else if(token.endsWith(':')){
      const key=JSON.parse(token.slice(0,-1))
      assert(key.trim()&&!key.includes('.')&&!stack.at(-1).has(key),'Invalid or duplicate key: '+key)
      stack.at(-1).add(key)
    }
  }
  const flat=new Map()
  function scan(value,key){
    if(typeof value==='string'){
      assert(value.trim()&&!/[{}]/.test(value.replace(/\{\w+\}/g,'')),'Empty or malformed: '+key)
      flat.set(key,[...value.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort())
    }else{
      assert(value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length,'Invalid section: '+key)
      for(const [name,child] of Object.entries(value)) scan(child,key?key+'.'+name:name)
    }
  }
  scan(obj,'')
  return flat
}

export async function validateLocales(){
  const files=await Promise.all(languages.map(code=>read('data/locales/'+code+'.json')))
  const [reference,...others]=files.map(parseCatalog)
  for(const catalog of others) assert.deepEqual(catalog,reference,'Locale keys or placeholders differ')
  const requireKey=k=>{
    if(reference.has(k)) return
    assert(reference.has(k+'.one')&&reference.has(k+'.other'),'Unknown UI translation: '+k)
  }
  const entries=await readdir(new URL('../src/',import.meta.url),{recursive:true})
  for(const file of ['index.html',...entries.filter(x=>x.endsWith('.js')).map(x=>'src/'+x)]){
    const source=await read(file)
    for(const [,key] of source.matchAll(/(?:\b(?:msg|t|bind|report)\(\s*|data-(?:msg|aria-label|title|placeholder)=)["']([a-z]+\.[^"'$\n]+)["']/g)){
      if(!key.endsWith('.')) requireKey(key)
    }
    for(const [,key] of source.matchAll(/['"]((?:stats|session|instruction|settings|shell|review|config|library)\.[\w]+)['"]/g)) requireKey(key)
  }
  for(const name of [...routes,'session','results']) requireKey('nav.'+name)
  for(const name of ['practice','exams','review','library','progress']) requireKey('home.'+name)
  for(const code of languages) requireKey('shell.'+code)
  for(const mode of ['Practice','Exam','Review','Quick']){
    requireKey('mode.'+mode)
    requireKey('results.'+mode)
  }
  for(const mode of ['Practice','Exam']) requireKey('config.'+mode)
  for(const value of ['auto','en','es','Light','Dark']) requireKey('settings.'+value)
  for(const [group,values] of Object.entries(data.taxonomy)){
    requireKey('group.'+group)
    for(const id of values) requireKey((group==='level'?'level.':'taxonomy.')+id)
  }
  for(const lesson of data.lessons) requireKey('compare.'+lesson.id)
  for(const q of data.questions){
    const fields=instructionFields(q)
    requireKey(fields.direction)
    if(fields.task) requireKey(fields.task)
    const hint=q.prompt.match(/ \(([^()]* [^()]*)\)$/)
    if(hint) requireKey('hint.'+hint[1])
    q.criteria?.forEach((_,i)=>requireKey('writing.'+q.id+'.check'+(i+1)))
  }
  return {languages,keysPerLanguage:reference.size}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) console.log(await validateLocales())

