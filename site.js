const one=s=>document.querySelector(s), many=s=>[...document.querySelectorAll(s)]
const root=document.documentElement
const themeButton=one('#theme')
themeButton.setAttribute('role','switch')
themeButton.setAttribute('aria-label','Dark mode')
themeButton.setAttribute('aria-checked',String(root.dataset.theme==='dark'))
themeButton.onclick=()=>{
  root.dataset.theme=root.dataset.theme==='dark'?'light':'dark'
  themeButton.setAttribute("aria-checked",String(root.dataset.theme==="dark"))
  try{localStorage.theme=root.dataset.theme}catch{}
}
const menu=one('#menu')
function setMenu(show){
  menu.setAttribute('aria-expanded',String(show))
  one('nav').classList.toggle('open',show)
}
menu.onclick=()=>setMenu(!one('nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)})
const clock=one('#clock')
if(clock){
 const fmt=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'})
 const tick=()=>clock.textContent=fmt.format(new Date())+' IST'
 tick();setInterval(tick,10000)
}
const dialog=one('dialog'),query=one('.query input')
function matches(a,q){
 const text=[a.textContent,a.dataset.find].join(' ').toLowerCase()
 return q.toLowerCase().trim().split(/\s+/).every(w=>text.includes(w))
}
query.oninput=()=>{
 many('.results a').forEach(a=>a.hidden=!matches(a,query.value))
 one('.results p').hidden=!!one('.results a:not([hidden])')
}
function find(){
 setMenu(false);query.value='';query.oninput();dialog.showModal();query.focus()
}
one('#find').onclick=find
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dialog.open?dialog.close():find()}
 if(e.key==='Escape'){
  if(dialog.open){e.preventDefault();dialog.close()}
  if(menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}
 }
 if(dialog.open&&e.key==='Enter'&&e.target===query)one('.results a:not([hidden])')?.click()
})
dialog.onclick=e=>{if(e.target.closest('a,button')||e.target===dialog)dialog.close()}
let notice
many('[data-copy]').forEach(b=>b.onclick=async()=>{
 const n=one('#notice')
 try{await navigator.clipboard.writeText(b.dataset.copy);n.textContent='Copied';b.classList.remove('confirmed');b.classList.add('confirmed');clearTimeout(b.reset);b.reset=setTimeout(()=>b.classList.remove('confirmed'),1800)}catch{n.textContent=b.dataset.copy}
 clearTimeout(notice);notice=setTimeout(()=>n.textContent='',2200)
})
if(one('.archive .filter')){
 const input=one('.filter input')
 const update=()=>{
  const category=one('[data-filter][aria-pressed=true]').dataset.filter
  many('.entry').forEach(a=>a.hidden=!(category==='all'||category===a.dataset.key)||!matches(a,input.value))
  const num=many('.entry:not([hidden])').length
  one('#count').textContent=num+' project'+(num===1?'':'s')
  one('#empty').hidden=!!num
 }
 input.oninput=update
 many('[data-filter]').forEach(b=>b.onclick=()=>{
  many('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(b===x)));update()
 })
 one('#empty button').onclick=()=>{input.value='';one('[data-filter=all]').click();input.focus()}
 window.addEventListener('pageshow',update)
}
many('[data-type]').forEach(button=>button.onclick=()=>{
 const type=button.dataset.type
 many('[data-type]').forEach(n=>n.setAttribute('aria-pressed',String(n===button)))
 many('.tile').forEach(n=>{
  n.hidden=type==='featured'?!n.hasAttribute('data-featured'):type!==n.dataset.kind
 })
})

const track=new IntersectionObserver(entries=>{
 for(const change of entries)if(change.isIntersecting){
  many('.chapters a,nav a').forEach(a=>a.classList.toggle('current',a.hash==='#'+change.target.id))
 }
},{rootMargin:'-15% 0px -60%'})
many('main section[id]').forEach(el=>track.observe(el))
const layoutButton=one('#layout')
if(layoutButton)layoutButton.onclick=()=>{
 const list=one('.gallery').classList.toggle('list-view')
 const label=list?'Switch to grid view':'Switch to list view'
 layoutButton.title=label
 layoutButton.setAttribute('aria-label',label)
 layoutButton.querySelector('path').setAttribute('d',list?'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z':'M4 5h1M9 5h11M4 12h1M9 12h11M4 19h1M9 19h11')
}
