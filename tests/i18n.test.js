import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parseCatalog,validateLocales} from '../scripts/validate-locales.mjs'
import {data} from '../scripts/validate-content.mjs'
import {t,detect,subscribe,setLanguage,language,percent,date,explanation} from '../src/services/i18n.js'
import {decode,encode} from '../src/core/storage.js'
import {defaults} from '../src/config/settings.js'
import {create} from '../src/core/sessionManager.js'
import {instructionFields} from '../src/exercises/instructions.js'

test('catalog parity, interpolation and UI references',async()=>{
  assert((await validateLocales()).keysPerLanguage>100)
  for(const raw of ['{"x":"a","x":"b"}','{"x":" "}','{"x":[]}','{"x":"{bad"}','{'])
    assert.throws(()=>parseCatalog(raw))
  assert.notDeepEqual(parseCatalog('{"a":"{n}"}'),parseCatalog('{"a":"{m}"}'))
})
test('regional detection, subscriptions, plural rules, formats and fallback',()=>{
  assert.equal(detect('es-AR'),'es')
  assert.equal(detect('en-GB'),'en')
  assert.equal(detect('de-DE'),'es')
  setLanguage('es')
  const events=[]
  const stop=subscribe(code=>events.push(code))
  assert.equal(t('stats.days',{count:1}),'1 día')
  assert.equal(t('stats.days',{count:2}),'2 días')
  assert.equal(t('nav.home',{},'missing'),'Home')
  const when=Date.UTC(2026,5,10)
  const stamp=date(when)
  assert.equal(explanation({lang:'en'}),'en')
  assert.equal(explanation({lang:'auto'}),'es')
  setLanguage('en')
  setLanguage('en')
  stop()
  assert.equal(language(),'en')
  assert.deepEqual(events,['en'])
  assert.notEqual(date(when),stamp)
  assert.equal(percent(45),'45%')
  assert.equal(t('session.question',{pos:3,total:4}),'Question 3 of 4')
})
test('legacy progress keeps explicit explanations and exam data',()=>{
  const state=defaults()
  state.active=create(['a1-001','a1-002'],data.byId,'Exam',5)
  state.active.items[0].answer='a'
  delete state.prefs.ui
  state.prefs.lang='es'
  const migrated=decode(encode(state),data)
  assert.deepEqual(migrated.active,state.active)
  assert.equal(migrated.prefs.lang,'es')
  migrated.prefs.ui='en'
  assert.deepEqual(decode(encode(migrated),data),migrated)
  migrated.prefs.ui='unknown'
  assert.throws(()=>decode(encode(migrated),data))
})
test('reading questions stay in English and mixed directions are separate',()=>{
  for(const q of data.questions.filter(q=>q.readingId)) assert.equal(instructionFields(q).text,q.prompt)
  assert.equal(instructionFields(data.byId.get('a1-008')).text,'My brother play tennis.')
  assert.equal(instructionFields(data.byId.get('a1-004')).text,'I have ___ apple.')
  assert.equal(instructionFields(data.byId.get('b2-002')).direction,'instruction.would')
})
