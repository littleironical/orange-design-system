import {writeFileSync,mkdirSync} from 'node:fs'
const ids=['1048','894','1353','16124','16149','16252','16249','16131','16155','16159','16196','16228','16249','16253','16265','16284','16296'].map(i=>'2055:'+i)
const children=n=>(n.children||[]).filter(c=>c.visible!==false)
function walk(n){return [n,...children(n).flatMap(walk)]}
function paint(n,paints=n.fills){
 const p=paints?.find(p=>p.type==='SOLID'&&p.visible!==false)
 if(!p)return null
 const {r,g,b,a=1}=p.color
 return '#'+[r,g,b,a*(p.opacity??1)*(n.opacity??1)].map(x=>Math.round(255*x).toString(16).padStart(2,'0')).join('').replace(/^([0-9a-f]{6})ff$/,'$1')
}
function svg(n){
 function draw(c){
 const m=c.relativeTransform
 const transform=m&&c!==n?' transform="matrix('+[m[0][0],m[1][0],m[0][1],m[1][1],m[0][2],m[1][2]].map(Number).join(' ')+')"':''
 const shape=(paths,color)=>color?(paths||[]).map(p=>{
 if(!/^[MmLlHhVvCcSsQqTtAaZz0-9eE+.,\s-]+$/.test(p.path))throw Error('Unexpected icon geometry')
 return '<path fill="'+color+'" fill-rule="'+(p.windingRule==='EVENODD'?'evenodd':'nonzero')+'" d="'+p.path+'"/>'
 }).join(''):''
 const body=shape(c.fillGeometry,paint(c))+shape(c.strokeGeometry,paint(c,c.strokes))+(c.type==='BOOLEAN_OPERATION'?'':children(c).map(draw).join(''))
 return body?'<g'+transform+'>'+body+'</g>':''
 }
 const body=draw(n)
 if(!body)throw Error('Missing icon geometry for '+n.id)
 return 'data:image/svg+xml;base64,'+Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+Number(n.size.x)+' '+Number(n.size.y)+'">'+body+'</svg>').toString('base64')
}
export function extract([colors,type,icons,...chrome]){
 const f={theme:chrome.slice(0,4).map(n=>paint(n)),font:chrome[3].style.fontFamily,typography:chrome.slice(4).map(n=>[n.style.fontFamily,n.style.fontSize,n.style.fontWeight]),colors:[],types:[],icons:[]}
 for(const group of children(children(colors).find(n=>n.children))){
 for(const row of walk(group)){
 const rect=children(row).find(n=>n.name==='Rectangle'&&paint(n))
 if(rect)f.colors.push([group.name,row.name,paint(rect)])
 }}
 for(const group of children(type))for(const row of children(group)){
 const samples=children(row)
 if(samples.length<4||samples[0].type!=='TEXT')continue
 const {fontFamily,fontWeight,fontSize,lineHeightPx,letterSpacing}=samples[0].style
 f.types.push([group.name,row.name,fontFamily,fontWeight,fontSize,lineHeightPx,letterSpacing??0])
 }
 for(const group of children(icons)){
 const grid=children(group).find(n=>n.name==='Icons'&&n.children)
 if(!grid)continue
 for(const row of children(grid))for(const item of children(row))if(item.type==='INSTANCE'||item.type==='COMPONENT'||item.type==='FRAME')f.icons.push([group.name,item.name,svg(item)])
 }
 if(!f.colors.length||!f.types.length||!f.icons.length||!f.font||f.theme.some(c=>!c))throw Error('Check foundation board structure and layer IDs')
 return f
}
if(process.argv[1]?.endsWith('foundations.mjs')){
 // The dashboard title supplies both theme ink and heading typography.
 // Fetch each node once, then resolve every role in its original order.
 const byId=new Map()
 for(const batch of [[...new Set(ids.filter(id=>id!==ids[2]))],[ids[2]]]){
 const url='https://api.figma.com/v1/files/I5hXcTHZqKr1ON8GFVzxHV/nodes?ids='+batch.join(',')+(batch.length===1?'&geometry=paths':'')
 const response=await fetch(url,{headers:{'X-Figma-Token':process.env.FIGMA_READ_TOKEN},redirect:'error'})
 if(!response.ok)throw Error('Figma foundations HTTP '+response.status)
 const {nodes}=await response.json()
 for(const id of batch){
   const doc=nodes?.[id]?.document
   if(!doc)throw Error('Missing Figma node '+id+' — check the layer ID in foundations.mjs')
   byId.set(id,doc)
 }
 }
 const docs=ids.map(id=>byId.get(id))
 for(const id of ids.slice(7)){
   const style=byId.get(id).style
   if(!style?.fontFamily||!Number.isFinite(style.fontSize)||!Number.isFinite(style.fontWeight))
     throw Error('Incomplete Figma text style on layer '+id)
 }
 const f=extract(docs)
 console.log('Foundation counts',f.colors.length,f.types.length,f.icons.length)
 mkdirSync('site',{recursive:true})
 writeFileSync('site/foundations.js','window.foundation='+JSON.stringify(f)+';')
}
