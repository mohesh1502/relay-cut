import assert from 'node:assert/strict'
import test from 'node:test'
import {example} from './example.js'
import {analyse,collect} from './graph.js'

test('one ticket frees four stories but does not finish them',()=>{
  const {root,graph}=example()
  const before=analyse(graph,root)
  assert.equal(before.ready[0].key,'SHIP-8')
  assert.equal(before.ready[0].unlocks.length,4)
  const after=analyse(graph,root,new Set(['SHIP-8']))
  assert.equal(after.ready.length,5)
  assert.equal(after.rows[0].open.length,5)
  assert.equal(analyse(graph,root).ready.length,2)
})
test('inaccessible target and loop remain blocked',()=>{
  const {root,graph}=example(true)
  const {ready,loops,unknown}=analyse(graph,root)
  assert.equal(unknown,1)
  assert.equal(loops.size,2)
  assert.equal(ready.length,1)
})
const ticket=(needs=[],status='new')=>({fields:{status:{statusCategory:{key:status}},
  issuelinks:needs.map(key=>({type:{name:'Blocks'},inwardIssue:{key}}))}})
test('done, duplicate links and unrelated outward links',async()=>{
  const issue=ticket(['B','B','C'])
  issue.fields.issuelinks.push({type:{name:'Blocks'},outwardIssue:{key:'D'}})
  const calls=[]
  const graph=await collect('A',async id=>{
    calls.push(id)
    return id==='A'?issue:id==='B'?ticket(['X'],'done'):ticket()
  })
  assert.deepEqual(calls,['A','B','C'])
  assert.deepEqual(analyse(graph,'A').ready[0].unlocks,['A'])
})
test('partial access cannot imply a ticket is ready',async()=>{
  const g=await collect('A',async k=>{
    if(k==='A') return ticket(['B','C','D'])
    if(k==='B') throw Error('403')
    if(k==='C') return {fields:{}}
    return ticket()
  })
  const a=analyse(g,'A')
  assert.equal(a.unknown,2)
  assert.equal(a.ready[0].unlocks.length,0)
})
test('scan budget caps even failed reads',async()=>{
  let count=0
  const g=await collect('A',async k=>{count++;return k==='A'?ticket(['B','C']):null},2)
  assert.equal(count,2)
  assert.equal(analyse(g,'A').unknown,2)
})
test('unknown root fails closed',async()=>assert.rejects(collect('A',async()=>null)))
test('rank matches independent before/after counts on 128 seeded DAGs',()=>{
  let seed=42
  for(let n=0;n<128;n++){
    const g=new Map()
    for(let i=0;i<18;i++) {
      const needs=[...g.keys()].filter(()=> (seed=seed*16807%2147483647)%5===0 || i===17)
      g.set(String(i),{key:String(i),needs})
    }
    const list=analyse(g,'17').ready
    let prior=Infinity
    for(const r of list){
      const expected=[...g.values()].filter(x=>x.needs.length && x.needs.every(id=>id===r.key)).length
      assert.equal(r.unlocks.length,expected)
      assert.ok(expected<=prior)
      prior=expected
    }
  }
})
