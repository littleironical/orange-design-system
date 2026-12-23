(()=>{
const f=window.foundation, groups=window.catalog, main=document.querySelector('main'),nav=document.querySelector('nav')
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const base='https://www.figma.com/design/I5hXcTHZqKr1ON8GFVzxHV/Orange-Button'
const paths={Dashboard:'<circle cx="6" cy="6" r="4"/><circle cx="18" cy="6" r="4"/><circle cx="6" cy="18" r="4"/><circle cx="18" cy="18" r="4"/>',Colors:'<path d="M12 22a10 10 0 1 1 10-10q0 4-6 4t-3 4q1 2-1 2Z"/><path stroke-width="3" d="M6 12h.1M9 7h.1M15 7h.1M18 11h.1"/>',Typography:'<path d="M3 6V3h18v3M12 3v18m-4 0h8"/>',Icons:'<path d="M11 3q1-2 2 0l9 16q1 2-1 2H3q-2 0-1-2Z"/>',link:'<path d="M13 3a9 9 0 1 0 8 9M12 12 22 2m-7 0h7v7"/>',copy:'<rect x="8" y="8" width="13" height="14" rx="2"/><path d="M5 16H3V2h13v3"/>',reset:'<path d="M3 12a9 9 0 0 1 17-4M21 3v6h-6M21 12A9 9 0 0 1 4 16m-1 5v-6h6"/>'}
const icon=k=>'<svg width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" viewBox="0 0 24 24">'+paths[k]+'</svg>'
;['cream','active','brand','ink','font'].forEach((k,i)=>document.body.style.setProperty('--'+k,[...f.theme,f.font][i]))
const sheet=document.createElement('style')
document.head.append(sheet);
[".logo","nav a[aria-current]","nav h3","nav a","#crumb","h1",".pill",".stats div","h2",".foot strong"].forEach((selector,i)=>{
 const [family,size,weight]=f.typography[i]
 const rule=sheet.sheet.cssRules[sheet.sheet.insertRule(selector+'{}',sheet.sheet.cssRules.length)]
 rule.style.fontFamily=family+', sans-serif'
 rule.style.fontSize=selector==='h1'?'clamp(30px,6vw,'+size+'px)':selector==='.logo'||selector==='#crumb'?'clamp(16px,3.5vw,'+size+'px)':size+'px'
 rule.style.fontWeight=weight
})
const openFigma=id=>'<a class="pill outline" target="_blank" rel="noopener" href="'+base+'?node-id='+encodeURIComponent((id||'0:1').replace(':','-'))+'">'+icon('link')+'Open in Figma</a>'
const list={Colors:f.colors,Typography:f.types,Icons:f.icons},route=g=>'component/'+encodeURIComponent(g.name),states=new Map()
const number=n=>n+' variant'+(n===1?'':'s')
function frame(box,out,title,staticCard=false){
 const el=document.createElement('iframe')
 el.title=title;el.setAttribute('sandbox',staticCard?'':'allow-scripts')
 if(staticCard){el.tabIndex=-1;el.loading='lazy'}
 el.srcdoc='<meta charset=utf-8><style>body{margin:0;display:grid;place-items:center;min-height:100vh;font-family:sans-serif}'+out.CSS+'</style>'+out.HTML+(staticCard?'':'<script>'+out.JavaScript+'<\/script>')
 box.replaceChildren(el)
}
function dashboard(){
 main.innerHTML='<section><h1>Orange Design Library</h1><p>Explore components, find your variant, and copy the code.</p><div class="actions"><button class="pill primary">Explore Components</button>'+openFigma()+'</div></section><div class="stats">'+Object.entries({Components:groups.length,Variants:groups.reduce((n,g)=>n+g.variants.length,0),...Object.fromEntries(Object.entries(list).map(([k,v])=>[k,v.length]))}).map(([k,n])=>'<div><strong>'+n+'</strong>'+k+'</div>').join('')+'</div><section><h2>All Components</h2><div class="grid"></div></section>'
 $('.primary').onclick=()=>$('h2').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
 for(const g of groups){
 let a=document.createElement('a');a.className='card';a.href='#'+route(g)
 a.innerHTML='<div class="stage"></div><div class="foot"><div><strong>'+esc(g.name)+'</strong><br>'+number(g.variants.length)+'</div>'+icon('link')+'</div>'
 $('.grid').append(a);let v=g.variants[0];frame(a.firstChild,v.render(v.fields),g.name,true)
 }
}
async function copy(el,value){
 let old=el.innerHTML
 try{await navigator.clipboard.writeText(value)}catch{
 let t=document.createElement('textarea');t.value=value;document.body.append(t);t.select();let ok=document.execCommand('copy');t.remove();if(!ok){prompt('Copy this value',value);return}}
 el.textContent='Copied!';setTimeout(()=>el.innerHTML=old,1100)
}
function detail(g){
 if(!states.has(g))states.set(g,{v:g.variants[0],edits:{},tab:0})
 let s=states.get(g),v=s.v,out,langs=['HTML','CSS','JavaScript']
 main.innerHTML='<div class="row"><h1>'+esc(g.name)+'</h1>'+openFigma(g.id)+'</div><div class="split"><div class="stage"></div><div class="panel"><div class="row"><strong>Properties</strong>'+number(g.variants.length)+'</div><div class="fields"></div><button class="reset">'+icon('reset')+'Reset component</button></div></div><section><h2>Code</h2><div class="code"><div class="tabs"><button>HTML</button><button>CSS</button><button>JS</button><button class="pill outline">'+icon('copy')+'Copy Code</button></div><pre></pre></div></section>'
 function show(){ $('pre').textContent=out[langs[s.tab]];document.querySelectorAll('.tabs button:not(.pill)').forEach((b,i)=>{b.setAttribute('aria-pressed',i===s.tab);b.onclick=()=>{s.tab=i;show()}})}
 function refresh(){out=v.render({...v.fields,...s.edits});frame($('.stage'),out,g.name);show()}
 function field(k,tag){let l=document.createElement('label');l.textContent=k;let el=document.createElement(tag);l.append(el);$('.fields').append(l);return el}
 for(let [k,val] of Object.entries(v.props)){
 let el=field(k,'select')
 for(let x of new Set(g.variants.map(u=>u.props[k]).filter(x=>x!=null)))el.add(new Option(x,x,false,x===val))
 el.onchange=()=>{let score=u=>Object.keys(v.props).filter(p=>v.props[p]===u.props[p]).length
 s.v=g.variants.filter(u=>u.props[k]===el.value).sort((a,b)=>score(b)-score(a))[0];let i=[...document.querySelectorAll('select')].indexOf(el);detail(g);document.querySelectorAll('select')[i]?.focus({preventScroll:true})}
 }
 for(let [k,val] of Object.entries(v.fields)){let el=field(k,'input');el.value=s.edits[k]??val;el.oninput=()=>{s.edits[k]=el.value;refresh()}}
 $('.reset').onclick=()=>{states.delete(g);detail(g)}
 $('.tabs .pill').onclick=e=>copy(e.currentTarget,$('pre').textContent);refresh()
}
function foundation(k){
 main.innerHTML='<h1>'+k+'</h1>'
 for(const [category,rows] of Object.entries(Object.groupBy(list[k],a=>a[0]))){
 let sec=document.createElement('section');sec.innerHTML='<h2>'+esc(category)+'</h2><div class="tiles '+(k==='Typography'?'types':'')+'"></div>';main.append(sec)
 for(let [,name,x,w,size,h,ls] of rows){
 let b=document.createElement('button');b.className='tile';let value=x
 if(k==='Colors'){b.innerHTML='<i></i>'+esc(name)+' '+esc(x);b.firstChild.style.background=x}
 if(k==='Typography'){value='font: '+w+' '+size+'px/'+h+'px "'+x+'", sans-serif; letter-spacing: '+ls+'px;';b.innerHTML='<span>'+esc(name)+'</span>'+esc(x+' · '+w+' · '+size+'/'+h);b.firstChild.style.cssText=value}
 if(k==='Icons'){let img=new Image(26,26);img.loading='lazy';img.src=x;b.append(img,name);value=new TextDecoder().decode(Uint8Array.from(atob(x.split(',')[1]),c=>c.charCodeAt(0)))}
 b.onclick=()=>copy(b,value);sec.lastChild.append(b)
 }
 }
}
function draw(){
 let key=location.hash.slice(1),g=groups.find(x=>route(x)===key),k=Object.keys(list).find(x=>x===key)
 if(!g&&!k)key='dashboard'
 const link=(id,name,n)=>'<a href="#'+id+'" '+(id===key?'aria-current="page"':'')+'>'+(id.startsWith('component/')?'':icon(name))+esc(name)+(n==null?'':'<small>'+n+'</small>')+'</a>'
 nav.innerHTML=link('dashboard','Dashboard')+'<h3>FUNDAMENTALS</h3>'+Object.entries(list).map(([k,v])=>link(k,k,v.length)).join('')+'<h3>COMPONENTS</h3>'+groups.map(g=>link(route(g),g.name,g.variants.length)).join('')
 $('#crumb').innerHTML=(g?'Component / ':k?'Fundamentals / ':'')+'<b>'+esc(g?.name||k||'Dashboard')+'</b>'
 if(g)detail(g);else if(k)foundation(k);else dashboard()
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',draw);draw()
})()

