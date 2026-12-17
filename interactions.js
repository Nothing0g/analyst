// Shared motion for the portfolio, index and case studies.
// Installed only while reduced motion is off, alongside the Lenis/GSAP controller.
function installInteractions({$,all,on,desktop,refresh,signal}) {
 const cleanup=[]
 const ease='power3.out'
 const visible=el=>el && !el.hidden && el.getClientRects().length
 const group=(el,sel)=>Array.from(el.querySelectorAll(sel))
 const clear='opacity,transform'
 const dispose=()=>cleanup.reverse().forEach(fn=>fn())
 const run=fn=>{if(!signal.aborted)fn()}
 const frame=fn=>requestAnimationFrame(()=>run(fn))
 // Preserve ordinary links, tabs, history and browser restoration. The incoming
 // page reads only the direction and destination of a same-site navigation.
 let direction=0
 try {
  const saved=JSON.parse(sessionStorage.getItem('portfolio-direction'))
  sessionStorage.removeItem('portfolio-direction')
  if(saved?.path===location.pathname && Date.now()-saved.at<7000) direction=saved.dx
 }catch{}
 on(document,'click',e=>{
  const link=e.target.closest('a[href]')
  if(!link||link.target||link.origin!==location.origin||link.pathname===location.pathname||
    e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.defaultPrevented||e.button)return
  const dx=link.rel==='prev'||link.matches('.crumb,.travel-link,.site-bar a')?-1:1
  try{sessionStorage.setItem('portfolio-direction',JSON.stringify({path:link.pathname,at:Date.now(),dx}))}catch{}
 })
 function enter(){
  if(location.hash && location.hash!=='#top' || scrollY>60)return
  const tl=gsap.timeline({defaults:{ease}})
  const title=$('h1')
  if(title && window.SplitText){
   const split=SplitText.create(title,{type:'words',tag:'span',wordsClass:'rise-word',aria:'auto'})
   if(title.closest('.intro')) title.setAttribute('aria-label','Shubham Kumar.')
   let done=false
   const restore=()=>{if(!done){split.revert();done=true}}
   cleanup.push(restore)
   tl.from(split.words,{yPercent:54,opacity:0,x:direction*16,rotation:direction*1.5,
    duration:.65,stagger:.078,onComplete:restore},0)
  }else if(title)tl.from(title,{y:20,opacity:0,duration:.6,clearProps:clear},0)
  const image=$('.case-intro .picture')
  if(image){
   const side=direction<0?'0 0 0 94%':'0 94% 0 0'
   tl.fromTo(image,{clipPath:'inset('+side+' round 20px)'},{
    clipPath:'inset(0% 0% 0% 0% round 20px)',duration:.86,ease:'expo.inOut',clearProps:'clipPath'},0)
  }
  const fog=$('#hero-fog')
  if(fog)tl.from(fog,{opacity:0,duration:1.05,clearProps:'opacity'},0)
  const info=all('.intro p,.intro .social a,.case-intro p,.source a,.archive .filter,.crumb,.category')
  if(info.length)tl.from(info,{opacity:0,y:14,duration:.48,stagger:.045,clearProps:clear},.16)
  if(!direction){
   const nav=all('.brand,#nav a,.actions>*').filter(visible)
   if(nav.length)tl.from(nav,{opacity:0,y:-7,duration:.38,stagger:.032,clearProps:clear},.025)
  }
  on(window,'pageshow',e=>{if(e.persisted)tl.progress(1)})
 }

 function reveals(){
  const selectors=[
   '.section-heading','.takeaway','.insight-card','.method-card','.metric-card','.next',
   '.split>h2','details','.lines>div','.bio p','footer h2','footer p','.address','footer .social','.end',
   '.entry','.tile','.chart-card','.education','.heading','.chapters','.evidence-card','.recommendation',
   '.loan-signal-card','.posha-step','.posha-validation-card','.pid-sheet','.case-flow article',
   '.case-observation','.motivation-node','.true-arch-node','.posha-hero-schematic','.filter-bar','.dashboard-controls'
  ].join(',')
  const plots='.plot-bars i,.chart-bar,.posha-meter span,.loan-bar,.data-line,.case-trend,.data-area,.heat-cell'
  const pending=new Set(),seen=new WeakSet(),playing=new WeakMap(),numbers=new Map()
  const play=(el,index)=>{
   const pause=Math.min(index,4)*.054
   const props={duration:.58,delay:pause,ease,overwrite:'auto',clearProps:clear}
   if(el.matches(plots)){
    if(el.matches('.data-line,.case-trend')){
     if(window.DrawSVGPlugin && el.getTotalLength()>0){
      playing.set(el,gsap.from(el,{drawSVG:'0%',duration:.96,delay:pause,ease:'power2.inOut',clearProps:'strokeDasharray,strokeDashoffset'}))
     }
    }else if(el.matches('.heat-cell,.data-area')){
     playing.set(el,gsap.from(el,{opacity:0,duration:.4,delay:pause,clearProps:'opacity'}))
    }else{
     const vertical=el.matches('.loan-bar')
     playing.set(el,gsap.from(el,{...props,[vertical?'scaleY':'scaleX']:0,
      transformOrigin:vertical?'50% 100%':'0% 50%',duration:.77,clearProps:'transform,transformOrigin'}))
    }
    return
   }
   // Reveal report values only after the dashboard has supplied the data.
   if(el.matches('.metric-card')){
    const label=el.querySelector('.metric-value')
    const raw=label?.textContent.trim()
    const parts=raw?.match(/^([~â‰ˆâ‚¹$]?)([\d,]+(?:\.\d+)?)([KkM%Ã—]?)$/)
    if(parts){
     const n=Number(parts[2].replaceAll(',','')),v={value:n*.45}
     const digits=parts[2].split('.')[1]?.length||0
     const fmt=new Intl.NumberFormat('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits,useGrouping:parts[2].includes(',')})
     const finish=()=>{label.textContent=raw;numbers.delete(label)}
     numbers.set(label,finish)
     gsap.to(v,{value:n,duration:.78,delay:pause,ease,onUpdate:()=>{label.textContent=parts[1]+fmt.format(v.value)+parts[3]},onComplete:finish})
    }
   }
   const cover=el.matches('.tile,.next')
   const sticky=el.matches('.chapters')
   const anim=gsap.from(el,{...props,opacity:0,...(sticky?{}:{y:cover?26:18}),duration:cover ? .7 : .54})
   playing.set(el,anim)
  }
  const observer=new IntersectionObserver(entries=>{
   const groups=new Map()
   for(const entry of entries){
    const el=entry.target
    if(!entry.isIntersecting || !el.isConnected || el.hidden)continue
    observer.unobserve(el);pending.delete(el)
    el.classList.remove('await-entry')
    // Anchor jumps and fast scrolling should never leave the reader waiting.
    if(entry.boundingClientRect.top < innerHeight*.28 || el.matches(':focus-within'))continue
    const key=el.parentElement
    const count=groups.get(key)||0
    groups.set(key,count+1)
    play(el,count)
   }
  },{rootMargin:'0px 0px -3% 0px'})
  function watch(el){
   if(seen.has(el) || el.hidden)return
   seen.add(el)
   if(!el.matches(plots) && el.getBoundingClientRect().top>=innerHeight) el.classList.add('await-entry')
   pending.add(el);observer.observe(el)
  }
  const release=el=>{
   observer.unobserve(el);pending.delete(el);el.classList.remove('await-entry')
   playing.get(el)?.progress(1)
  }
  const any=selectors+','+plots
  all(any).forEach(watch)
  const study=$('.study')
  if(study){
   const redraw=new MutationObserver(records=>{
    for(const record of records){
     for(const el of record.addedNodes){
      if(el.nodeType!==1)continue
      if(el.matches(any))watch(el)
      el.querySelectorAll(any).forEach(watch)
     }
     for(const el of record.removedNodes){
      if(el.nodeType!==1)continue
      if(pending.has(el))release(el)
      el.querySelectorAll(any).forEach(n=>{if(pending.has(n))release(n)})
     }
    }
   })
   redraw.observe(study,{childList:true,subtree:true})
   cleanup.push(()=>redraw.disconnect())
  }
  on(document,'focusin',e=>{const el=e.target.closest('.await-entry');if(el)release(el)})
  on(window,'pageshow',e=>{if(e.persisted){pending.forEach(release);refresh()}})
  cleanup.push(()=>{observer.disconnect();pending.forEach(el=>el.classList.remove('await-entry'));numbers.forEach(fn=>fn())})
  return {release}
 }

 // Give every text link a single accessible label, with a second visual line
 // for the rolling hover. Never duplicate the link or its tab stop.
 if(desktop)for(const link of all('#nav a,.social a,.chapters a,.end a,.all')){
  const parent=link
  if(!parent)continue
  const text=Array.from(parent.childNodes).find(n=>n.nodeType===3 && n.textContent.trim())
  if(!text)continue
  const slot=document.createElement('span'),line=document.createElement('span')
  slot.className='roll-slot';line.className='roll-line'
  const echo=document.createElement('span')
  echo.className='roll-echo';echo.setAttribute('aria-hidden','true')
  echo.textContent=text.textContent.trim()
  text.replaceWith(slot);slot.append(line);line.append(text,echo)
  const move=gsap.quickTo(line,'yPercent',{duration:.37,ease})
  on(link,'pointerenter',()=>move(-100));on(link,'pointerleave',()=>move(0))
  on(link,'focus',()=>{if(link.matches(':focus-visible'))move(-100)})
  on(link,'blur',()=>move(0))
  cleanup.push(()=>{move.tween.kill();slot.replaceWith(text)})
 }

 // Navigation and feedback on the persistent shell.
 const menu=$('#nav'),toggle=$('#menu'),theme=$('#theme')
 const observer=new MutationObserver(records=>{
  for(const {target:el} of records){
   if(el===menu){
    if(menu.classList.contains('open')){
     gsap.fromTo(menu,{opacity:0,y:-8},{opacity:1,y:0,duration:.24,clearProps:clear,overwrite:true})
     gsap.fromTo(group(menu,'a'),{opacity:0,x:-10},{opacity:1,x:0,duration:.29,stagger:.05,clearProps:clear,overwrite:true})
    }
    const glyph=toggle.querySelector(menu.classList.contains('open')?'.close':'.menu')
    if(glyph)gsap.fromTo(glyph,{rotation:-75,scale:.68},{rotation:0,scale:1,ease,duration:.36,overwrite:true,clearProps:'transform'})
   }
   if(el===theme){
    const night=el.getAttribute('aria-checked')==='true'
    gsap.to(el,{'--thumb':night?'24px':'0px',duration:.45,ease:'back.out(1.5)',overwrite:'auto'})
    gsap.fromTo(group(el,'svg'),{rotation:night?-72:72,scale:.6},{rotation:0,scale:1,duration:.44,ease,clearProps:'transform',overwrite:true})
   }
  }
 })
 theme.style.setProperty('--thumb',theme.getAttribute('aria-checked')==='true'?'24px':'0px')
 observer.observe(menu,{attributes:true,attributeFilter:['class']})
 observer.observe(theme,{attributes:true,attributeFilter:['aria-checked']})
 cleanup.push(()=>{observer.disconnect();theme.style.removeProperty('--thumb')})
 on($('#layout'),'click',()=>{
  gsap.fromTo($('#layout svg'),{scale:.52,rotation:-60},{scale:1,rotation:0,duration:.44,ease:'back.out(1.5)',clearProps:'transform',overwrite:true})
 })
 for(const el of all('.touch,.actions button,.source a,.social a,.choices button,.travel-bar a,.travel-bar button,.filter button,.segment-btn,.true-route-tab,#layout,.filter-reset,.all,[data-copy]')){
  on(el,'pointerdown',e=>{
   if(e.button!==0)return
   gsap.fromTo(el,{scale:.94},{scale:1,duration:.38,ease:'back.out(1.9)',overwrite:'auto'})
  })
 }

 // Animate a disclosure's contents, keeping the native summary and keyboard behavior.
 for(const detail of all('details')){
  const summary=detail.querySelector('summary'),list=detail.querySelector('ul')
  if(!summary || !list)continue
  const cross=summary.querySelector('.plus')
  let animation,expanded=detail.open
  on(summary,'click',e=>{
   e.preventDefault()
   const start=detail.offsetHeight
   animation?.kill()
   expanded=!expanded
   detail.open=true
   detail.style.height='auto'
   const full=detail.offsetHeight
   const folded=summary.offsetHeight+parseFloat(getComputedStyle(detail).paddingTop)+parseFloat(getComputedStyle(detail).borderTopWidth)
   animation=gsap.timeline({onComplete:()=>{
    detail.open=expanded
    gsap.set(detail,{clearProps:'height,overflow'})
    gsap.set(list.children,{clearProps:clear})
    refresh()
   }})
   animation.fromTo(detail,{height:start,overflow:'hidden'},{height:expanded?full:folded,duration:expanded ? .44 : .3,ease:'power3.inOut'},0)
   if(cross)animation.to(cross,{rotation:expanded?45:0,duration:.38,ease:'power3.out'},0)
   if(expanded)animation.fromTo(list.children,{opacity:0,y:9},{opacity:1,y:0,duration:.27,stagger:.04,ease},.1)
   else animation.to(list.children,{opacity:0,duration:.15},0)
  })
  cleanup.push(()=>{
   animation?.kill();detail.open=expanded;gsap.set(detail,{clearProps:'height,overflow'})
   gsap.set(list.children,{clearProps:clear});if(cross)gsap.set(cross,{clearProps:'transform'})
  })
 }

 const dialog=$('#search'),query=$('.query input'),toast=$('#notice')
 function results(){
  const matches=all('.results a:not([hidden]),.results p:not([hidden])')
  if(matches.length)gsap.fromTo(matches,{y:6,opacity:.28},{y:0,opacity:1,duration:.23,stagger:{amount:.14},ease,clearProps:clear,overwrite:true})
 }
 const modal=new MutationObserver(()=>{
  if(!dialog.open)return
  gsap.fromTo(dialog,{opacity:0,scale:.955,y:-10},{opacity:1,scale:1,y:0,duration:.35,ease:'back.out(1.2)',clearProps:clear,overwrite:true})
  results()
 })
 modal.observe(dialog,{attributes:true,attributeFilter:['open']})
 on(query,'input',results)
 const confirmation=new MutationObserver(()=>{
  if(!toast.textContent)return
  gsap.fromTo(toast,{y:14,scale:.88,opacity:0},{y:0,scale:1,opacity:1,duration:.42,ease:'back.out(1.6)',overwrite:true,clearProps:clear})
  const b=$('[data-copy].confirmed')
  if(b)gsap.fromTo(b,{scale:.76},{scale:1,duration:.45,ease:'back.out(2.4)',overwrite:true,clearProps:'transform'})
 })
 confirmation.observe(toast,{childList:true})
 cleanup.push(()=>{confirmation.disconnect();modal.disconnect()})
 for(const button of all('.segment-btn,.true-route-tab,.filter-reset')){
  on(button,'click',()=>frame(()=>{
   const section=button.closest('.report-section')||$('.study')
   if(!section)return
   const changed=group(section,'.true-route-readout,.control-summary,.true-arch-node.is-active').filter(visible)
   if(changed.length)gsap.fromTo(changed,{opacity:.25,y:6},{opacity:1,y:0,duration:.36,stagger:.035,ease,clearProps:clear,overwrite:'auto'})
   refresh()
  }))
 }

 // Keep card motion on composited layers. Never change the dimensions of the artwork.
 for(const tile of all('.tile,.next,.case-intro .picture')){
  const art=tile.querySelector('.art')
  if(!art)continue
  const zoom=scale=>gsap.to(art,{scale,duration:.6,ease,overwrite:'auto'})
  const reset=()=>zoom(1)
  if(desktop){
   on(tile,'pointerenter',()=>zoom(1.07))
   on(tile,'pointerleave',reset)
  }
  on(tile,'focus',()=>zoom(1.05))
  on(tile,'blur',reset)
  cleanup.push(()=>{gsap.killTweensOf(art);gsap.set(art,{clearProps:'transform'})})
 }
 return {enter,reveals,dispose}
}

