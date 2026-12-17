(() => {
  const dock = document.querySelector('.travel')
  if (!dock) return
  const button = dock.querySelector('.travel-toggle')
  const panel = dock.querySelector('#project-picker')
  const bar = dock.querySelector('.travel-bar')
  const links = [...panel.querySelectorAll('a')]
  const controls = [...bar.querySelectorAll('a,button')]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const animate = () => window.gsap && !reduce.matches
  button.hidden = false
  let transition

  function show(open, keyboard=false) {
    transition?.progress(1).kill()
    button.setAttribute('aria-expanded',String(open))
    dock.classList.toggle('expanded',open)
    panel.inert = !open
    if (open) {
      panel.hidden = false
      const current = panel.querySelector('[aria-current]') || links[0]
      panel.scrollTop = current.offsetTop - panel.clientHeight / 2 + current.offsetHeight / 2
      if (keyboard) current.focus({preventScroll:true})
    }
    if (!animate()) {
      panel.hidden = !open
      panel.removeAttribute('style')
      return
    }
    if (open) {
      transition = gsap.timeline()
        .fromTo(panel,{opacity:0,y:12,scale:.93},{
          opacity:1,y:0,scale:1,duration:.32,ease:'power3.out',clearProps:'opacity,transform'
        },0)
        .fromTo(links,{opacity:0,y:6},{opacity:1,y:0,duration:.23,stagger:{amount:.14,from:'end'},ease:'power2.out',clearProps:'opacity,transform'},.03)
    } else {
      transition = gsap.to(panel,{opacity:0,y:6,scale:.97,duration:.15,ease:'power2.in',
        onComplete:()=>{panel.hidden=true;panel.removeAttribute('style')}})
    }
  }

  const expanded = () => button.getAttribute('aria-expanded') === 'true'
  const dismiss = () => { if (expanded()) show(false) }
  button.addEventListener('click',e => show(!expanded(), e.detail===0))
  document.addEventListener('pointerdown',e => {if (!dock.contains(e.target)) dismiss()})
  document.addEventListener('focusin',e => {if (!dock.contains(e.target)) dismiss()})
  dock.addEventListener('click',e => {if (e.target.closest('a')) dismiss()})
  window.addEventListener('pagehide',() => {
    transition?.progress(1).kill()
    panel.hidden=true
    panel.removeAttribute('style')
    button.setAttribute('aria-expanded','false')
    dock.classList.remove('expanded')
  })
  document.addEventListener('keydown',e => {
    if (expanded() && e.key==='Escape') {
      e.preventDefault()
      button.focus({preventScroll:true})
      dismiss()
    }
  })
  dock.addEventListener('keydown',e => {
    const i = links.indexOf(e.target)
    if (e.target === button && ['ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault()
      show(true,true)
    } else if (i>=0 && ['Home','End','ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault()
      const step=e.key==='ArrowUp' ? -1 : 1
      const j=e.key==='Home' ? 0 : e.key==='End' ? links.length-1 : (i+step+links.length)%links.length
      links[j].focus({preventScroll:true})
      const item=links[j]
      if(item.offsetTop < panel.scrollTop) panel.scrollTop=item.offsetTop-6
      if(item.offsetTop+item.offsetHeight > panel.scrollTop+panel.clientHeight)
        panel.scrollTop=item.offsetTop+item.offsetHeight-panel.clientHeight+6
    } else if (bar.contains(e.target) && ['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault()
      const buttons=controls.filter(c=>!c.hidden)
      const n=buttons.indexOf(e.target)+(e.key==='ArrowLeft'?-1:1)
      buttons[(n+buttons.length)%buttons.length].focus({preventScroll:true})
    }
  })

  // The hero has the full header. As it leaves, the dock takes over.
  const home=dock.dataset.context==='home'
  const header=document.querySelector('header')
  const search=dock.querySelector('.travel-search')
  const nav=document.querySelector('#nav')
  const corners=[document.querySelector('.site-bar>a'),document.querySelector('.site-bar .actions')]
  const fades=[nav,document.querySelector('#find'),document.querySelector('#menu')]
  const sections=home ? ['work','experience','about','contact'].map(id=>[document.getElementById(id),bar.querySelector('[href="#'+id+'"]')]) : []
  const narrow=matchMedia('(max-width:760px)')
  let reading,shown,compact,hover=false,pressed=false,timer,queued=false,current
  function tween(el,params){
    if(animate())gsap.to(el,{...params,overwrite:'auto'})
    else for(const node of [].concat(el)){
      if(params.autoAlpha!=null){node.style.opacity=params.autoAlpha;node.style.visibility=params.autoAlpha?'visible':'hidden'}
      if(node===bar)node.style.transform='none'
    }
  }
  function resize(small){
    small=small && !hover && !pressed && !expanded() && !dock.matches(':has(:focus-visible)')
    if(compact===small)return
    compact=small
    if(animate())gsap.to(bar,{scale:small && !narrow.matches ? .9 : 1,opacity:small ? .84 : 1,
     duration:small ? .27 : .38,ease:small?'power2.out':'back.out(1.25)',overwrite:'auto'})
    else {bar.style.opacity=1;bar.style.transform='none'}
  }
  function soften(el,quiet){
    if(animate())gsap.to(el,{opacity:quiet ? .81 : 1,scale:quiet?(narrow.matches ? .95 : .89):1,duration:.28,ease:'power2.out',overwrite:'auto'})
    else {el.style.opacity='';el.style.transform=''}
  }
  for(const corner of corners){
    for(const event of ['pointerenter','focusin'])corner.addEventListener(event,()=>soften(corner,false))
    for(const event of ['pointerleave','focusout'])corner.addEventListener(event,()=>soften(corner,reading && !corner.matches(':focus-within')))
  }
  function update(){
    queued=false
    const y=window.scrollY
    const next=y>(reading?22:58)
    if(next!==reading){
      const first=reading===undefined
      reading=next
      header.classList.toggle('reading',reading)
      for(const corner of corners)soften(corner,reading && !corner.matches(':hover,:focus-within'))
      if(reading && nav.classList.contains('open'))document.querySelector('#menu').click()
      for(const el of fades)el.inert=reading
      tween(fades,{autoAlpha:reading?0:1,duration:first?0:.23,ease:'power2.out'})
      search.hidden=!reading
    }
    const display=!home||reading
    if(display!==shown){
      if(!display){dismiss();resize(true)}
      shown=display
      dock.inert=!display
      dock.setAttribute('aria-hidden',String(!display))
      if(display){
        dock.style.visibility='visible'
        if(animate()){
          gsap.fromTo(dock,{y:72,opacity:0},{y:0,opacity:1,duration:.48,ease:'power4.out',overwrite:true})
          gsap.fromTo(controls,{y:8},{y:0,duration:.35,stagger:.018,ease:'power3.out',overwrite:'auto'})
        }else{dock.style.opacity=1;dock.style.transform='none'}
      }else if(animate() && scrollY>0){
        gsap.to(dock,{y:84,opacity:0,duration:.22,ease:'power2.in',overwrite:true,onComplete:()=>{if(!shown)dock.style.visibility='hidden'}})
      }else{
        if(window.gsap)gsap.killTweensOf(dock)
        dock.style.visibility='hidden'
      }
    }
    if(!home){
      const contact=bar.querySelector('[href="#contact"]')
      if(contact){
        const near=document.querySelector('#contact').getBoundingClientRect().top<innerHeight*.42 || y+innerHeight>=document.documentElement.scrollHeight-6
        const selected=near?contact:(dock.dataset.context==='archive'?bar.querySelector('[aria-label="All projects"]'):null)
        if(current!==selected){
          bar.querySelector('[aria-current]')?.removeAttribute('aria-current')
          selected?.setAttribute('aria-current',near?'location':'page')
          current=selected
        }
      }
      return
    }
    let active=bar.querySelector('[href="#top"]')
    for(const [section,link] of sections){
      if(section && section.getBoundingClientRect().top<innerHeight*.38)active=link
    }
    if(y+innerHeight>=document.documentElement.scrollHeight-8)active=sections.at(-1)[1]
    if(current!==active){
      for(const link of bar.querySelectorAll('[aria-current]'))link.removeAttribute('aria-current')
      active?.setAttribute('aria-current','location')
      current=active
    }
  }
  function scroll(){
    if(!queued){queued=true;requestAnimationFrame(update)}
    if(shown)resize(true)
    clearTimeout(timer)
    timer=setTimeout(()=>resize(true),620)
  }
  window.addEventListener('scroll',scroll,{passive:true})
  window.addEventListener('pageshow',()=>{hover=false;pressed=false;update();resize(true)})
  window.addEventListener('resize',update)
  reduce.addEventListener('change',()=>{
    if(window.gsap)gsap.killTweensOf([bar,dock,...corners])
    bar.style.transform='';bar.style.opacity=''
    dock.style.transform='';dock.style.opacity=''
    for(const el of corners)soften(el,reading)
    compact=undefined;resize(true)
  })
  dock.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;resize(false)}})
  dock.addEventListener('pointerleave',()=>{
    hover=false
    if(!pressed && !expanded()) resize(true)
  })
  dock.addEventListener('focusout',()=>requestAnimationFrame(()=>resize(true)))
  dock.addEventListener('pointerdown',()=>{pressed=true;resize(false)})
  window.addEventListener('pointerup',()=>{
    pressed=false
    clearTimeout(timer)
    timer=setTimeout(()=>resize(true),1250)
  })
  window.addEventListener('pointercancel',()=>{pressed=false})
  dock.addEventListener('focusin',()=>resize(false))
  search.addEventListener('click',()=>{dismiss();document.querySelector('#find').click()})
  update()

  // Move just the glyphs so links keep a stable click target.
  for (const control of controls) {
    const icon=control.querySelector('svg')
    const lift = raised => {
      if (animate()) gsap.to(icon,{y:raised?-2:0,scale:raised?1.14:1,duration:raised ? .24 : .36,
        ease:raised?'power3.out':'back.out(2)',overwrite:true})
    }
    control.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse') lift(true)})
    control.addEventListener('pointerleave',()=>lift(false))
  }
})()
