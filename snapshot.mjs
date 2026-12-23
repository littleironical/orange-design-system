import {writeFile} from 'node:fs/promises'
const file = 'I5hXcTHZqKr1ON8GFVzxHV'
async function read(path) {
  const response = await fetch('https://api.figma.com/v1/files/' + file + '/' + path, {
    headers: {'X-Figma-Token': process.env.FIGMA_READ_TOKEN}, redirect:'error'
  })
  if (!response.ok) throw Error('Figma '+path.split('?')[0]+' HTTP '+response.status)
  return response.json()
}
const sets=(await read('component_sets')).meta.component_sets
const components=(await read('components')).meta.components
const ids=[...new Set([...sets,...components].map(x=>x.node_id))]
if(!ids.length)throw Error('Empty published inventory')
const nodes={}, metadata=new Map()
for(let i=0;i<ids.length;i+=25){
  const response=await read('nodes?geometry=paths&ids='+encodeURIComponent(ids.slice(i,i+25).join(',')))
  for(const [id,result] of Object.entries(response.nodes)){
    if(result?.document)nodes[id]=result.document
    for(const [nodeId,info] of Object.entries(result?.components||{})){
      if(info.componentSetId)metadata.set(nodeId,info.componentSetId)
    }
  }
}
for(const id of ids)if(!nodes[id])throw Error('Missing Figma artwork for '+id)
const members=new Map(sets.map(s=>[s.node_id,[]]))
const inTree=new Map()
function scan(node,parent){
  if(members.has(node.id)&&node.id!==parent)return
  for(const child of node.children||[]){
    if(child.type==='INSTANCE')continue
    inTree.set(child.id,parent)
    scan(child,parent)
  }
}
for(const id of members.keys())scan(nodes[id],id)

// Recovery for the original Orange published nodes when their current
// canvas layers have lost both their component type and parent metadata.
// Never infer membership from array positions or matching display names.
const legacy=new Map()
function remember(set,children){
  for(const id of children.split(' '))legacy.set(id,set)
}
remember('1:74','1:70 1:67 1:69 1:68 1:66 1:65')
remember('2002:20','2002:19 2002:21')
remember('2029:637','2029:638 2029:898 2029:728 2029:888 2029:658 2029:738 2029:668 2029:828 2029:698 2029:808 2029:708 2029:858 2029:718 2029:678 2029:688 2029:838 2029:938 2029:818 2029:758 2029:798 2029:748 2029:768 2029:648 2029:778 2029:848 2029:788 2029:868 2029:878 2029:908 2029:958 2029:918 2029:928 2029:948 2029:968 2029:978 2029:988')
remember('2030:95','2030:108 2030:96 2030:100 2030:102 2030:98 2030:104 2030:106 2030:110')
remember('2030:112','2030:113 2030:131 2030:116 2030:122 2030:119 2030:134 2030:125 2030:128')
const brief=item=>({id:item.node_id,key:item.key,name:item.name,updated:item.updated_at})
const inventory={sets:sets.map(brief),components:components.map(brief)}
let recovered=0
for(const c of components){
  const id=c.node_id, frame=c.containing_frame||{}
  const published=frame.containingComponentSet?.nodeId||frame.containingStateGroup?.nodeId
  const parent=[published,metadata.get(id),frame.nodeId,inTree.get(id)].find(v=>members.has(v))
  let owner=parent
  if(!owner&&!published&&!metadata.has(id)&&members.has(legacy.get(id))){
    owner=legacy.get(id)
    recovered++
  }
  if(!owner)continue
  // Keep the fetched artwork, using published identity for the workflow's
  // component-only child filter. Exclude unpublished canvas children.
  members.get(owner).push({...nodes[id],id,name:c.name,type:'COMPONENT'})
}
for(const s of sets){
  const children=members.get(s.node_id)
  if(!children.length)throw Error('No published variants linked to '+JSON.stringify(s.name)+' ('+s.node_id+'). Check the published set in Figma before generation.')
  nodes[s.node_id]={...nodes[s.node_id],children}
  console.log('Published group',JSON.stringify(s.name),children.length,'variants')
}
console.log('Published sets:',sets.length,'Components:',components.length,'Recovered legacy links:',recovered)
await writeFile('inventory.json',JSON.stringify(inventory))
await writeFile('artwork.json',JSON.stringify(nodes))
