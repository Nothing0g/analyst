function responsiveBars(rows,options={}){
 const max=options.max??Math.max(1,...rows.map(r=>r.value))
 const list=document.createElement('ul')
 list.className='plot-bars'
 list.setAttribute('aria-label',options.aria||'Comparison')
 for(const row of rows){
  const item=document.createElement('li')
  item.innerHTML='<span></span><b></b><div><i></i></div>'
  item.firstChild.textContent=row.label
  item.querySelector('b').textContent=options.valueLabel?.(row.value)??row.value
  const fill=item.querySelector('i')
  fill.style.width=Math.min(100,row.value/max*100)+'%'
  fill.className=row.tone||''
  list.append(item)
 }
 const scale=document.createElement('div')
 scale.className='plot-scale'
 for(const x of [0,max/2,max]){
  const tick=document.createElement('span')
  tick.textContent=options.xFormat?.(x)??Math.round(x)
  scale.append(tick)
 }
 return list.outerHTML+scale.outerHTML
}
