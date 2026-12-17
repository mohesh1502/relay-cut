// Only traverse standard inward Blocks links. No writes or cross-user cache.
export async function collect(root, read, limit = 30) {
  const pending = new Set([root]), graph = new Map()
  let attempts = 0
  for (const key of pending) {
    if (attempts++ >= limit) break
    let issue
    try { issue = await read(key) } catch { continue }
    const f = issue?.fields
    if (!f?.status?.statusCategory?.key || !Array.isArray(f.issuelinks)) continue
    const done = f.status.statusCategory.key === 'done'
    const links = done ? [] : f.issuelinks.filter(l =>
      l.inwardIssue && (l.type?.name === 'Blocks' || l.type?.inward === 'is blocked by'))
    if (links.some(l => !l.inwardIssue.key)) continue
    const needs = [...new Set(links.map(l => l.inwardIssue.key))]
    graph.set(key,{key, title:f.summary, owner:f.assignee?.displayName || 'Unassigned', done, needs})
    for (const id of needs) pending.add(id)
  }
  if (!graph.has(root)) throw Error('Issue unavailable. Check Jira access and issue linking, then refresh.')
  return graph
}

export function analyse(graph, root, simulated = new Set()) {
  const rows = [], visited = new Set(), loops = new Set(), missing = new Set()
  function visit(key, path) {
    if (path.includes(key)) {
      for (const id of path.slice(path.indexOf(key))) loops.add(id)
      return
    }
    if (visited.has(key) || simulated.has(key)) return
    const item = graph.get(key)
    if (!item) { missing.add(key); return }
    if (item.done) return
    visited.add(key)
    const open = item.needs.filter(id => !graph.get(id)?.done && !simulated.has(id))
    rows.push({...item, open})
    for (const id of open) visit(id, [...path, key])
  }
  visit(root, [])
  for (const row of rows) {
    row.unlocks = rows.filter(r => r.open.length === 1 && r.open[0] === row.key).map(r => r.key)
    row.waiting = rows.filter(r => r.open.includes(row.key)).map(r => r.key)
  }
  const ready = rows.filter(r => !r.open.length && r.key !== root)
    .sort((a,b) => b.unlocks.length - a.unlocks.length || b.waiting.length - a.waiting.length || a.key.localeCompare(b.key))
  return {rows, ready, loops, unknown:missing.size}
}
