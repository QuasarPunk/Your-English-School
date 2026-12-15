import {score} from '../core/sessionManager.js'

export function summarize(history,byId,today=new Date()){
  const items=history.flatMap(s=>s.items).filter(i=>i.answer.trim())
  function groups(key){
    const buckets=new Map()
    for(const item of items){
      if(item.result===null) continue
      for(const name of [byId.get(item.id)[key]].flat()){
        if(!buckets.has(name)) buckets.set(name,[])
        buckets.get(name).push(item)
      }
    }
    return [...buckets].map(([name,rows])=>({name,...score(rows),
      lastWrong:rows.find(i=>!i.result)})).sort((a,b)=>a.percent-b.percent||b.wrong-a.wrong)
  }
  const days=new Set(history.filter(s=>s.items.some(i=>i.answer)).map(s=>new Date(s.end).toDateString()))
  let streak=0
  const day=new Date(today)
  const previous=()=>day.setDate(day.getDate()-1)
  if(!days.has(day.toDateString())) previous()
  while(days.has(day.toDateString())){streak++;previous()}
  const mistakes=groups('id').filter(g=>g.wrong).sort((a,b)=>b.wrong-a.wrong||a.percent-b.percent)
  const grammar=groups('grammarFocus')
  return {items,summary:score(items),groups,mistakes,grammar,streak,days:days.size,
    duration:history.reduce((sum,s)=>sum+s.end-s.start,0)}
}
