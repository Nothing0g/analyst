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
  const previews=new Set()
  if(desktop){
   // Move the outer layer independently so fades never interrupt tracking.
   let active
   function dismiss(){
    if(!active)return
    const {shell,face,side}=active
    active=null
    gsap.to(face,{autoAlpha:0,scale:.88,rotation:-side*3,y:7,duration:.21,ease:'power2.in',overwrite:'auto',
     onComplete:()=>{shell.remove();previews.delete(shell)}})
   }
   function follow(link,art){
    function enter(e){
     if(link.matches('summary')&&!link.nextElementSibling?.matches('.cert-large'))return
     if(e.pointerType==='touch'||link.closest('details[open]')||$('dialog[open]'))return
     // Full-size grid art already responds to the pointer in place.
     if(link.matches('.tile')&&!link.closest('.list-view'))return
     dismiss()
     const shell=document.createElement('div'),face=document.createElement('div')
     const cert=link.matches('summary')
     shell.setAttribute('aria-hidden','true')
     shell.style.cssText='position:fixed;inset:0 auto auto 0;pointer-events:none;z-index:30;width:max-content'
     face.className='work-preview picture'
     face.style.cssText='position:relative;inset:auto;width:min(238px,39vw,60vh);box-shadow:0 14px 42px #10152426;transform-origin:50% 50%'
     if(cert){
      const img=link.nextElementSibling.querySelector('img').cloneNode()
      img.loading='eager'
      img.style.cssText='display:block;width:100%;height:auto'
      const wide=/\/(drdo|cracknontech)-preview[.]jpg/.test(img.src)
      face.style.cssText+=';background:#fff;padding:5px;border-radius:10px;width:min(208px,37vw,39vh);aspect-ratio:'+(wide?'570/415':'570/802')
      face.append(img)
     }else{
      const pic=document.createElement('div')
      pic.className=art
      face.append(pic)
     }
     shell.append(face);document.body.append(shell);previews.add(shell)
     const w=face.offsetWidth,h=face.offsetHeight
     let side=e.clientX+w+54<innerWidth?1:-1
     const clamp=gsap.utils.clamp
     const target=p=>[clamp(16,innerWidth-w-16,p.clientX+(side>0?32:-w-32)),clamp(16,innerHeight-h-16,p.clientY-h*.52)]
     const [x,y]=target(e)
     gsap.set(shell,{x,y,transformPerspective:950,rotation:side*1.6})
     gsap.fromTo(face,{autoAlpha:0,scale:.83,rotation:side*5,y:10},
      {autoAlpha:1,scale:1,rotation:0,y:0,duration:.38,ease:'power3.out'})
     const chase=(key,duration)=>gsap.quickTo(shell,key,{duration,ease:'power3.out'})
     const mx=chase('x',.4),my=chase('y',.4),rx=chase('rotationX',.5),ry=chase('rotationY',.5),roll=chase('rotation',.45)
     const box=link.getBoundingClientRect()
     active={link,shell,face,side,move(p){
      if(p.clientX>innerWidth-w-34)side=-1
      else if(p.clientX<w+34)side=1
      const [tx,ty]=target(p)
      mx(tx);my(ty)
      const u=clamp(-.5,.5,(p.clientX-box.left)/box.width-.5)
      const v=clamp(-.5,.5,(p.clientY-box.top)/box.height-.5)
      rx(-v*9);ry(u*10);roll(side*1.6+u*4)
     }}
    }
    on(link,'pointerenter',enter)
    on(link,'pointermove',e=>{if(!active)enter(e);if(active?.link===link)active.move(e)})
    on(link,'pointerleave',()=>{if(active?.link===link)dismiss()})
   }
   all('.entry').forEach((link,i)=>follow(link,'art a'+i))
   all('.tile').forEach(link=>follow(link,link.querySelector('.art')?.className))
   all('#experience summary').forEach(link=>follow(link))
   on(window,'pointerdown',dismiss,{capture:true})
   on(window,'scroll',dismiss,{passive:true})
   on(window,'blur',dismiss)
   on(window,'resize',dismiss)
   on(document,'keydown',dismiss)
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
   cancelAnimationFrame(raf);lenis?.destroy();previews.forEach(el=>el.remove());progress.remove()
   orbit?.remove();tip?.remove()
   html.classList.remove('animated','tracking')
  }
 })
})()
