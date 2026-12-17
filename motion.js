(()=>{
 if(!window.gsap||!window.ScrollTrigger||!window.Lenis||!window.Flip)return
 gsap.registerPlugin(ScrollTrigger,Flip)
 if(window.SplitText && window.DrawSVGPlugin) gsap.registerPlugin(SplitText,DrawSVGPlugin)
 const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
 const mm=gsap.matchMedia()
 mm.add('(prefers-reduced-motion: no-preference)',()=>{
  const life=new AbortController(),on=(el,type,fn,opt={})=>el?.addEventListener(type,fn,{...opt,signal:life.signal})
  const desktop=matchMedia('(hover:hover) and (pointer:fine)').matches
  const html=document.documentElement
  html.classList.add('animated')
  let lenis=new Lenis({lerp:.115,smoothWheel:true,syncTouch:false,autoRaf:false,prevent:n=>n.closest?.('dialog,.table-wrap,[data-lenis-prevent]')||!!$('dialog[open]')})
  if(typeof lenis.animate?.advance!=='function' || typeof lenis.animate?.fromTo!=='function'){
   lenis.destroy()
   lenis=null
  }
  lenis?.on('scroll',ScrollTrigger.update)
  // Wake Lenis for input or navigation, then sleep as soon as it settles.
  let raf=0
  function frame(t){
   raf=0
   lenis.raf(t)
   if(lenis.isScrolling==='smooth')wake()
  }
  function wake(){
   if(raf)return
   lenis.time=performance.now()
   raf=requestAnimationFrame(frame)
  }
  lenis?.on('virtual-scroll',wake)
  on(document,'click',e=>{
   const a=e.target.closest('a[href^="#"]')
   if(!a||!a.hash||e.metaKey||e.ctrlKey||e.shiftKey||e.defaultPrevented)return
   const target=document.getElementById(a.hash.slice(1))
   if(!target)return
   e.preventDefault()
   if(location.hash!==a.hash)history.pushState(null,'',a.hash)
   if(!lenis){
    target.scrollIntoView({behavior:'smooth'})
    return
   }
   lenis.resize()
   wake()
   const bottom=target.id==='contact' && target.offsetHeight<=innerHeight+20
   lenis.scrollTo(bottom?'bottom':target,{offset:bottom?0:-76,duration:.88,force:true,onComplete:()=>{
    if(!target.hasAttribute('tabindex'))target.tabIndex=-1
    target.focus({preventScroll:true})
   }})
  })
  const refresh=()=>{lenis?.resize();ScrollTrigger.refresh()}
  const studio=installInteractions({$,all,on,desktop,refresh,signal:life.signal})
  studio.enter()
  const progress=document.createElement('div')
  progress.className='reading-progress'
  $('header').append(progress)
  gsap.fromTo(progress,{scaleX:0},{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.18}})
  const {release}=studio.reveals()
  on($('.filter input'),'input',()=>all('.entry').forEach(release))
  const items=all('.tile,.entry')

  let state,anim
  all('[data-type],[data-filter],#layout').forEach(button=>{
   on(button,'click',()=>{
    anim?.progress(1)
    items.forEach(release)
    const nodes=items.filter(n=>!n.hidden)
    state=Flip.getState(button.id==='layout'?[...nodes,...nodes.flatMap(n=>[n.querySelector('.picture'),n.querySelector('h3')])]:nodes)
   },{capture:true})
   on(button,'click',()=>{
    const active=items.filter(el=>!el.hidden)
    if(active.length)anim=Flip.from(state,{duration:.52,ease:'power3.inOut',nested:true,scale:true,stagger:.025,onComplete:refresh})
    const entering=active.filter(n=>!state.targets.includes(n))
    if(entering.length)gsap.fromTo(entering,{opacity:0,y:16},{opacity:1,y:0,duration:.42,stagger:.045,clearProps:'opacity,transform',overwrite:true})
    refresh()
   })
  })
  const marks=[]
  all('.choices,.filter,.segmented-control,.true-route-picker').forEach(group=>{
   const buttons=[...group.querySelectorAll('button')]
   const selected=()=>group.querySelector('[aria-pressed="true"],button.active')
   if(!selected())return
   const mark=document.createElement('span')
   mark.className='selection-ink'
   mark.setAttribute('aria-hidden','true')
   selected().prepend(mark)
   group.classList.add('sliding')
   marks.push(mark)
   buttons.forEach(b=>on(b,'click',()=>queueMicrotask(()=>{
    const current=selected()
    if(!current||current===mark.parentNode)return
    Flip.killFlipsOf(mark)
    const before=Flip.getState(mark)
    current.prepend(mark)
    Flip.from(before,{duration:.4,ease:'power3.inOut',scale:true})
   })))
  })
  // Direct tip for accuracy. Only the surrounding ring has inertia.
  let orbit,tip
  if(desktop&&!matchMedia('(forced-colors:active)').matches){
   orbit=document.createElement('div');tip=document.createElement('div')
   orbit.className='pointer-orbit';tip.className='pointer-core'
   orbit.setAttribute('aria-hidden','true');tip.setAttribute('aria-hidden','true')
   orbit.innerHTML='<span>View<br>project</span>'
   document.body.append(orbit,tip)
   const tipX=gsap.quickSetter(tip,'x','px'),tipY=gsap.quickSetter(tip,'y','px')
   const followX=gsap.quickTo(orbit,'x',{duration:.24,ease:'power3.out'})
   const followY=gsap.quickTo(orbit,'y',{duration:.24,ease:'power3.out'})
   let active=false,prev,x=0,y=0
   function hide(){
    if(!active)return
    active=false;prev=null
    html.classList.remove('tracking')
    orbit.classList.remove('down')
   }
   function state(target){
    if(target===prev)return
    prev=target
    if(!target||target.closest('dialog,input,textarea,select,option,[contenteditable],iframe,canvas,video,.chart-card,.table-wrap')){
     hide();return
    }
    orbit.classList.toggle('view',!!target.closest('.gallery:not(.list-view) .tile .picture'))
    orbit.classList.toggle('hot',!!target.closest('a,button,summary,label,[role=button]'))
    if(!active){
     active=true
     followX(x,x);followY(y,y)
     html.classList.add('tracking')
    }
   }
   on(document,'pointermove',e=>{
    if(e.pointerType!=='mouse'||(e.buttons&&window.getSelection()?.type==='Range')){hide();return}
    x=e.clientX;y=e.clientY
    state(e.target)
    if(!active)return
    tipX(x);tipY(y)
    followX(x);followY(y)
   },{passive:true})
   on(document,'pointerover',e=>{if(active)state(e.target)})
   on(document,'pointerdown',e=>{if(e.pointerType!=='mouse')hide();else if(active)orbit.classList.add('down')})
   on(window,'pointerup',()=>orbit.classList.remove('down'))
   on(document,'pointercancel',hide)
   on(html,'pointerleave',hide)
   on(window,'blur',hide)
   on(document,'keydown',hide)
   on(document,'visibilitychange',hide)
   on($('dialog'),'beforetoggle',hide)
  }
  const cursor=document.createElement('div')
  cursor.className='work-preview picture'
  cursor.setAttribute('aria-hidden','true')
  document.body.append(cursor)
  if(desktop){
   const x=gsap.quickTo(cursor,'x',{duration:.36,ease:'power3'}),y=gsap.quickTo(cursor,'y',{duration:.36,ease:'power3'})
   all('.entry').forEach((link,i)=>{
    on(link,'pointerenter',e=>{
     cursor.innerHTML='<div class="art a'+i+'"></div>'
     gsap.set(cursor,{x:e.clientX,y:e.clientY})
     gsap.to(cursor,{autoAlpha:1,scale:1,rotate:4,duration:.32,overwrite:true})
    })
    on(link,'pointermove',e=>{x(Math.min(innerWidth-270,e.clientX+28));y(Math.min(innerHeight-175,e.clientY-70))})
    on(link,'pointerleave',()=>gsap.to(cursor,{autoAlpha:0,scale:.7,rotate:-5,duration:.24,overwrite:true}))
   })
   all('.tile .picture,.next .picture,.case-intro .picture').forEach(el=>{
    const tiltX=gsap.quickTo(el,'rotationX',{duration:.48}),tiltY=gsap.quickTo(el,'rotationY',{duration:.48})
    gsap.set(el,{transformPerspective:950})
    on(el,'pointermove',e=>{
     const r=el.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height
     tiltX((.5-v)*11);tiltY((u-.5)*13)
     el.style.setProperty('--mx',u*100+'%');el.style.setProperty('--my',v*100+'%')
    })
    on(el,'pointerleave',()=>{tiltX(0);tiltY(0)})
   })
   all('.touch,.actions button,.social a,.source a:first-child').forEach(el=>{
    on(el,'pointermove',e=>{
     const b=el.getBoundingClientRect()
     gsap.to(el,{x:(e.clientX-b.left-b.width/2)*.18,y:(e.clientY-b.top-b.height/2)*.26,duration:.28,overwrite:'auto'})
    })
    on(el,'pointerleave',()=>gsap.to(el,{x:0,y:0,duration:.62,ease:'elastic.out(1,.45)',overwrite:'auto'}))
   })
  }
  return ()=>{
   life.abort();studio.dispose()
   marks.forEach(m=>{m.closest('.sliding')?.classList.remove('sliding');m.remove()})
   cancelAnimationFrame(raf);lenis?.destroy();cursor.remove();progress.remove()
   orbit?.remove();tip?.remove()
   html.classList.remove('animated','tracking')
  }
 })
})()
