import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {load} from '../src/core/contentLoader.js'
import {registry} from '../src/exercises/registry.js'

const read=async path=>JSON.parse(await readFile(new URL('../'+path,import.meta.url),'utf8'))
export const schema=await read('schemas/exercise.schema.json')
export const data=await load(path=>read('data/'+path))

// Keyword subset used in exercise.schema.json. Fail closed when extending it.
export function matches(v,s){
  for(const k of Object.keys(s)) assert(['type','oneOf','required','properties','const','minLength','minimum','items','minItems','maxItems','uniqueItems','additionalProperties'].includes(k),'Unsupported keyword '+k)
  if('const' in s&&v!==s.const) return false
  if(s.oneOf&&s.oneOf.filter(branch=>matches(v,branch)).length!==1) return false
  switch(s.type){
    case 'object':return v!==null&&typeof v==='object'&&!Array.isArray(v)
      &&(s.required||[]).every(k=>Object.hasOwn(v,k))
      &&Object.entries(s.properties).every(([k,sub])=>!Object.hasOwn(v,k)||matches(v[k],sub))
      &&(s.additionalProperties!==false||Object.keys(v).every(k=>Object.hasOwn(s.properties,k)))
    case 'array':return Array.isArray(v)&&v.length>=(s.minItems??0)&&v.length<=(s.maxItems??Infinity)
      &&(!s.uniqueItems||new Set(v).size===v.length)&&v.every(x=>matches(x,s.items))
    case 'integer':return Number.isInteger(v)&&v>=s.minimum
    case 'string':return typeof v==='string'&&v.trim().length>=s.minLength
    case 'boolean':return typeof v==='boolean'
    default:return 'const' in s
  }
}
export function validate(d=data){
  const {questions,readings,lessons,taxonomy,byId,texts}=d
  assert.equal(byId.size,questions.length)
  assert.equal(texts.size,readings.length)
  assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length)
  for(const q of questions){
    assert(matches(q,schema),q.id+' schema')
    assert(registry.has(q.type),q.id)
    for(const [key,values] of Object.entries(taxonomy)){
      assert([q[key]].flat().every(x=>values.includes(x)),q.id+' '+key)
    }
    if(q.readingId||q.skills.includes('Reading Comprehension')) assert.equal(texts.get(q.readingId)?.level,q.level,q.id)
    if(q.options){
      for(const key of ['id','text']) assert.equal(new Set(q.options.map(o=>o[key])).size,q.options.length,q.id)
      assert(q.options.some(o=>o.id===q.answers[0]),q.id)
    }
    if(q.parts) assert(q.answers.includes(q.parts.join(' ')),q.id)
    if(q.model) assert(!q.answers&&q.type==='Guided Writing',q.id)
  }
  for(const r of readings){
    assert(r.text.trim()&&r.title.trim()&&r.topics.every(t=>taxonomy.topics.includes(t)),r.id)
    assert(questions.filter(q=>q.readingId===r.id).length>=2,r.id)
  }
  for(const l of lessons){
    assert(['en','es','example','translation','error','compare','teach'].every(k=>l[k]?.trim()),l.id)
    assert(questions.some(q=>q.grammarFocus.includes(l.id)),l.id)
  }
  return {questions:questions.length,readings:readings.length,lessons:lessons.length}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) console.log(validate())
