import {view, requestJira} from '@forge/bridge'
import {collect} from './graph.js'
import {mount} from './ui.js'
mount(async () => {
  const root = (await view.getContext()).extension.issue.key
  const graph = await collect(root,async key => {
    const response = await requestJira('/rest/api/3/issue/'+encodeURIComponent(key)+'?fields=summary,status,assignee,issuelinks',{method:'GET'})
    if (!response.ok) throw Error('Unavailable')
    return response.json()
  })
  return {graph,root}
})
