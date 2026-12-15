import {test} from 'node:test'
import assert from 'node:assert/strict'
import {data,validate,schema,matches} from '../scripts/validate-content.mjs'
import {filter,sample} from '../src/core/questionSelector.js'
import {evaluate,normalize,registry} from '../src/exercises/registry.js'
import {score,create,finish} from '../src/core/sessionManager.js'
import {persist,restore,decode,encode} from '../src/core/storage.js'
import {defaults} from '../src/config/settings.js'
import {summarize} from '../src/services/progressService.js'

const {questions,byId}=data
test('manifest, schema, taxonomy, IDs, options, explanations, lessons and reading links',()=>{
  const counts=validate()
  assert(counts.questions>=180&&counts.readings>=12&&counts.lessons>=25)
  assert(!matches({...questions[0],explanation:{en:'x'}},schema))
  assert(!matches({...questions[0],options:[]},schema))
  assert(!matches({...questions[0],type:'unknown'},schema))
  for(const q of questions) assert(!/[a-z]\?[a-z]|\uFFFD/i.test(q.explanation.es),q.id)
})
test('ordering is always scrambled and can be restored mid-answer',()=>{
  for(const q of questions.filter(q=>q.parts)){
    const state=defaults()
    state.active=create([q.id],byId,'Practice')
    const item=state.active.items[0]
    assert.notDeepEqual(item.order,q.parts.map((_,i)=>i))
    item.answer='0,1'
    assert.deepEqual(decode(encode(state),data),state)
  }
})
test('AND across filters and OR within levels',()=>{
  const rows=filter(questions,{level:['A1','A2'],topics:['Everyday Life'],skills:['Grammar'],register:['Informal'],type:['Multiple Choice'],grammarFocus:[]})
  assert(rows.length&&rows.every(q=>['A1','A2'].includes(q.level)&&q.topics.includes('Everyday Life')&&q.type==='Multiple Choice'))
  assert.deepEqual(filter(rows,{level:['C2']}),[])
})
test('sampling is unique and caps shortages',()=>{
  assert.equal(new Set(sample(questions,50)).size,50)
  assert.equal(sample([questions[0],questions[0]],10).length,1)
  assert.deepEqual(sample([],5),[])
})
for(const [type,handler] of registry) test(type+' render and mark every item',()=>{
  const rows=questions.filter(q=>q.type===type)
  assert(rows.length)
  for(const q of rows){
    const item=create([q.id],byId,'Practice').items[0]
    assert(handler.render(q,'',item.order).length)
    if(q.model) assert.equal(evaluate(q,'draft'),null)
    else if(q.parts){
      assert(evaluate(q,q.parts.map((_,i)=>i).join(',')))
      assert(!evaluate(q,'0'))
    }else{
      for(const answer of q.answers) assert(evaluate(q,answer))
      assert(!evaluate(q,'wrong answer'))
      for(const o of q.options||[]) assert.equal(evaluate(q,o.id),q.answers.includes(o.id))
    }
  }
})
test('normalization is configurable and preserves spelling',()=>{
  assert.equal(normalize('  I’m   Here! '),"i'm here")
  assert.equal(normalize(' A. ',{case:false,spaces:false,punctuation:false}),' A. ')
  assert.notEqual(normalize('its'),normalize("it's"))
})
test('persist, reload, submit twice, export and restore',()=>{
  const memory=new Map()
  const storage={setItem:(k,v)=>memory.set(k,v),getItem:k=>memory.get(k)??null}
  const state=restore(data,storage)
  state.active=create(['a1-001','a1-002','a1-020','a1-004'],byId,'Exam',1)
  state.active.items[0].answer='a'
  state.active.items[1].answer='b'
  state.active.items[2].answer='<img src=x>'
  persist(state,storage)
  const resumed=restore(data,storage)
  assert.deepEqual(state,resumed)
  const completed=finish(resumed,byId,resumed.active.start+90000)
  assert.equal(completed.end-completed.start,60000)
  finish(resumed,byId)
  assert.equal(resumed.history.length,1)
  assert.deepEqual(score(completed.items),{correct:1,wrong:1,total:2,percent:50})
  const stats=summarize(resumed.history,byId,new Date(completed.end))
  assert.equal(stats.items.length,3)
  assert.equal(stats.streak,1)
  assert.equal(stats.mistakes[0].name,'a1-002')
  assert.deepEqual(decode(encode(resumed),data),resumed)
  completed.items[1].result=true
  assert.throws(()=>decode(encode(resumed),data))
})
test('reject corrupt or unknown snapshots and migrate v0',()=>{
  for(const raw of ['{','{}','null',encode({...defaults(),version:2}),encode({...defaults(),active:{}})]) assert.throws(()=>decode(raw,data))
  assert.deepEqual(decode('{"version":0,"history":[]}',data),defaults())
})
