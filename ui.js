import {analyse} from './graph.js'
function el(tag,text,cls='') {
  const n=document.createElement(tag)
  n.textContent=text
  n.className=cls
  return n
}
function button(label,fn) {
  const b=el('button',label)
  b.onclick=fn
  return b
}
export function mount(load,demo=false) {
  const panel=document.getElementById('panel'), refresh=document.getElementById('refresh')
  let partial=false
  if(demo) document.getElementById('source').textContent='Offline demo · Synthetic tickets'
  async function scan() {
    refresh.disabled=true
    panel.textContent='Tracing blockers…'
    try {
      const {root,graph}=await load(partial)
      const simulated=new Set()
      function render() {
        const {rows,ready,loops,unknown}=analyse(graph,root,simulated)
        const lead=ready[0]
        const hero=el('section','')
        const status=graph.get(root).done?'Already done':!rows[0].open.length?'No visible blockers':lead?'Try '+lead.key+' first':'Review the blocked chain'
        hero.append(el('strong',root+' / '+(simulated.size?'What if':'Current view')),el('h1',status),
          el('p',lead?lead.title+' · '+lead.owner+' · Frees '+lead.unlocks.length+' directly':graph.get(root).title))
        const tools=el('div','','actions')
        if(simulated.size) {
          hero.append(el('p','Simulated done · '+[...simulated].join(', ')))
          tools.append(button('Undo last',()=>{simulated.delete([...simulated].at(-1));render()}),
            button('Reset',()=>{simulated.clear();render()}))
        }
        if(demo) tools.append(button(partial?'Restore full example':'Test missing access + cycle',()=>{partial=!partial;scan()}))
        if(tools.childElementCount) hero.append(tools)
        panel.replaceChildren(hero)
        if(unknown) panel.append(el('p',unknown+' unresolved link target(s). Access, missing fields or scan limit prevented a complete ranking.','warn'))
        if(loops.size) panel.append(el('p','Circular dependency · '+[...loops].join(', ')+'. Review these links before assigning work.','warn'))
        if(ready.length) panel.append(el('h2','Ready to tackle · '+ready.length))
        function ticket(r,action) {
          const line=el('div','','row'), info=el('div','')
          info.append(el('small',r.key+'  /  '+r.owner), el('b',r.title),
            el('small',action?(r.unlocks.length?'Frees '+r.unlocks.join(', '):'Other blockers remain'):
              'Waiting on '+r.open.map(id=>graph.has(id)?id:'Unknown').join(', ')))
          line.append(info)
          if(action) line.append(button('Simulate done',()=>{simulated.add(r.key);render()}))
          panel.append(line)
        }
        for(const r of ready) ticket(r,true)
        const waiting=rows.filter(r=>r.open.length)
        if(waiting.length) panel.append(el('h2','Still waiting · '+waiting.length))
        for(const r of waiting) ticket(r,false)
        const note=el('details',''), box=el('textarea','')
        box.readOnly=true
        box.rows=5
        box.setAttribute('aria-label','Stand-up draft')
        box.value=[(simulated.size?'Simulation only · '+[...simulated].join(', ')+' assumed done. ':'')+root+' — '+status,
          ...ready.map(r=>r.owner+' · '+r.key+' unblocks '+(r.unlocks.join(', ')||'no tickets alone')),
          loops.size?'Review cycle involving '+[...loops].join(', '):'',
          unknown?'Incomplete view. Verify unavailable dependencies.':''].filter(Boolean).join('\n')
        note.append(el('summary','Stand-up draft'),box)
        panel.append(note)
      }
      render()
    } catch { panel.textContent='Could not read this issue. Check Jira access and issue linking, then refresh.' }
    finally {refresh.disabled=false}
  }
  refresh.onclick=scan
  scan()
}
