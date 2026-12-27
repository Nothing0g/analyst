(()=>{
const root=document.querySelector('#experience')
const small=document.createElement('img')
small.alt=''
small.className='cert-peek'
const viewer=document.createElement('dialog')
viewer.id='cert-reader'
viewer.setAttribute('aria-labelledby','cert-name')
viewer.innerHTML=`<header><strong id="cert-name"></strong><div>
<button aria-label="Zoom out">−</button><button aria-label="Fit certificate">Fit</button><button aria-label="Zoom in">+</button>
<a target="_blank" rel="noopener">Open PDF ↗</a><button aria-label="Close viewer" autofocus>×</button>
</div></header><section data-lenis-prevent><p role="status"></p><canvas role="img"></canvas></section>`
document.body.append(small,viewer)
const [minus,fit,plus,close]=viewer.querySelectorAll('button')
const name=viewer.querySelector('strong'),link=viewer.querySelector('a'),stage=viewer.querySelector('section'),canvas=viewer.querySelector('canvas'),status=viewer.querySelector('p')
let page,task,draw,seq=0,zoom=1,timer
function paint(){
 if(!page)return
 const base=page.getViewport({scale:1})
 const scale=zoom*Math.min((stage.clientWidth-24)/base.width,(stage.clientHeight-26)/base.height)
 const w=base.width*scale,h=base.height*scale
 const ratio=Math.min(2.5,Math.max(1.5,devicePixelRatio),Math.sqrt(10000000/(w*h)))
 draw?.cancel()
 canvas.width=Math.ceil(w*ratio);canvas.height=Math.ceil(h*ratio)
 canvas.style.width=w+'px';canvas.style.height=h+'px'
 canvas.hidden=false
 draw=page.render({canvasContext:canvas.getContext('2d'),viewport:page.getViewport({scale:scale*ratio})})
 const active=draw
 draw.promise.then(()=>{if(active===draw)status.hidden=true}).catch(e=>{if(active===draw&&e.name!=='RenderingCancelledException')failed()})
 minus.disabled=zoom<=1;plus.disabled=zoom>=4
 fit.textContent=zoom===1?'Fit':Math.round(zoom*100)+'%'
}
function failed(){canvas.hidden=true;status.hidden=false;status.textContent='Preview unavailable. Select Open PDF to view the original.'}
function resize(z){
 const x=(stage.scrollLeft+stage.clientWidth/2)/stage.scrollWidth,y=(stage.scrollTop+stage.clientHeight/2)/stage.scrollHeight
 zoom=Math.min(4,Math.max(1,z));paint()
 stage.scrollLeft=x*stage.scrollWidth-stage.clientWidth/2
 stage.scrollTop=y*stage.scrollHeight-stage.clientHeight/2
}
minus.onclick=()=>resize(zoom/1.4);plus.onclick=()=>resize(zoom*1.4);fit.onclick=()=>resize(1)
close.onclick=()=>viewer.close()
viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
viewer.onclose=()=>{seq++;draw?.cancel();draw=null;task?.destroy();task=page=null;canvas.width=canvas.height=0}
viewer.onkeydown=e=>{if(e.key==='+'||e.key==='=')plus.click();if(e.key==='-')minus.click();if(e.key==='0')fit.click();e.stopPropagation()}
window.addEventListener('resize',()=>{clearTimeout(timer);if(viewer.open)timer=setTimeout(paint,120)})
async function show(title,pdf){
 const id=++seq
 name.textContent=title
 canvas.setAttribute('aria-label',title+' certificate')
 link.href=pdf
 canvas.hidden=true;zoom=1;fit.textContent='Fit';minus.disabled=plus.disabled=true
 status.hidden=false;status.textContent='Loading certificate…'
 viewer.showModal()
 try{
  const cdn='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/'
  const lib=await import(cdn+'pdf.min.mjs')
  if(id!==seq)return
  lib.GlobalWorkerOptions.workerSrc=cdn+'pdf.worker.min.mjs'
  task=lib.getDocument({url:pdf,isEvalSupported:false})
  const doc=await task.promise
  const first=await doc.getPage(1)
  if(id!==seq)return
  page=first;paint()
 }catch{if(id===seq)failed()}
}
function hide(){small.classList.remove('seen')}
window.addEventListener('scroll',hide,{passive:true})
for(const detail of root.querySelectorAll('details')){
 const summary=detail.querySelector('summary'),title=summary.querySelector('strong').textContent
 const key=title.toLowerCase().startsWith('cracknontech')?'cracknontech':title.startsWith('NTPC')?'ntpc':title.startsWith('DRDO')?'drdo':title.startsWith('Engineers India')?'eil':''
 if(!key)continue
 const file='assets/certificates/'+key,pdf=file+'-certificate.pdf',src=file+'-preview.jpg'
 const preview=document.createElement('button')
 preview.className='cert-large'
 preview.innerHTML=`<img loading="lazy" src="${src}" alt="${title} ${key==='cracknontech'?'Analyst Fellowship':'internship'} certificate"><span>View PDF ↗</span>`
 summary.after(preview)
 const hint=document.createElement('small')
 hint.className='cert-hint'
 summary.firstElementChild.append(hint)
 const update=()=>{hint.textContent=detail.open?'View certificate PDF ↗':'Preview certificate'}
 update();detail.addEventListener('toggle',update)
 function peek(){
  const box=summary.getBoundingClientRect()
  if(detail.open||box.left<255||!matchMedia('(hover:hover)').matches)return
  small.src=src;small.style.left=box.left-235+'px'
  small.style.top=Math.max(146,Math.min(innerHeight-146,box.top+box.height/2))+'px'
  small.classList.add('seen')
 }
 summary.addEventListener('mouseenter',()=>{if(!document.documentElement.classList.contains('animated'))peek()})
 summary.addEventListener('focus',()=>{if(summary.matches(':focus-visible'))peek()})
 summary.addEventListener('mouseleave',hide);summary.addEventListener('blur',hide)
 summary.addEventListener('click',e=>{
  hide()
  if(folding||!detail.open||e.target.closest('.plus'))return
  e.preventDefault();e.stopImmediatePropagation();show(title,pdf)
 },true)
 preview.onclick=()=>show(title,pdf)
 let folding=false
 const fold=document.createElement('button')
 fold.className='cert-fold';fold.textContent=key==='cracknontech'?'Collapse fellowship':'Collapse internship'
 fold.onclick=()=>{summary.focus();folding=true;summary.click();folding=false}
 detail.append(fold)
}
})()
