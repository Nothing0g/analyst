// Build plain links so the main navigation also works without JavaScript.
// The archive provides the sequence for both arrows and the project picker.
const fs = require('node:fs')
const path = require('node:path')
const base = fs.existsSync('dist/index.html') ? 'dist' : '.'
const read = file => fs.readFileSync(path.join(base,file),'utf8')
const archive = 'projects/index.html'
const routes = [...read(archive).matchAll(/<a class="entry"[^>]*?href="([^"]+)"/g)]
  .map(m => path.posix.normalize('projects/'+m[1]))
const files = routes.map(route => route.endsWith('/') ? route+'index.html' : route)
if (!files.length || new Set(files).size !== files.length) throw Error('Invalid project index')
const names = files.map(file=>read(file).match(/<h1[^>]*>(.*?)<\/h1>/)[1].replace(/<[^>]+>/g,''))
const icon = d => '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
const house = icon('M3.5 10.4 12 3l8.5 7.4v9.1A1.5 1.5 0 0 1 19 21h-4.3v-7H9.3v7H5a1.5 1.5 0 0 1-1.5-1.5Z')
const grid = icon('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z')
const up = icon('m6.5 14.5 5.5-5.5 5.5 5.5')
const check = icon('M4 12.5 9.5 18 20 6')
const prev = icon('M20 12H4m7-7-7 7 7 7')
const next = icon('M4 12h16m-7-7 7 7-7 7')
const glyphs={
 work:icon('M3 7h18v13H3zM8 7V4h8v3M3 11q9 4 18 0M12 12v3'),
 experience:icon('M3 5v5h5M3.5 10a9 9 0 1 1 .6 6M12 7v5l3 2'),
 about:icon('M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0'),
 contact:icon('M3 5h18v14H3zM3 6l9 7 9-7'),
 search:icon('M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5')
}
const num = i => String(i+1).padStart(2,'0')
const active = match => match ? ' aria-current="page"' : ''
for(const file of ['index.html','privacy.html',archive,...files]){
 const prefix = '../'.repeat(file.split('/').length-1)
 const here=files.indexOf(file), total=files.length
 const link = target => target === file && file !== archive ? '#top' : prefix+target
 const arrow = delta => {
   if(here<0) return ''
   const i=(here+delta+total)%total, back=delta<0
   const label=(back?'Previous':'Next')+' project'
   return '<a class="travel-arrow" rel="'+(back?'prev':'next')+'" href="'+link(routes[i])+'" aria-label="'+label+' — '+names[i]+'">'+(back?prev:next)+'<span aria-hidden="true" class="travel-tip">'+names[i]+'</span></a>'
 }
 const options=routes.map((route,i)=>'<a href="'+link(route)+'"'+active(here===i)+'><span>'+num(i)+'</span>'+names[i]+(here===i?check:'')+'</a>').join('\n')
 const home=file==='index.html', report=here>=0
 const section=(id,label)=>'<a class="travel-link" aria-label="'+label+'" href="'+(home||id==='contact'?'':link('index.html'))+'#'+id+'">'+glyphs[id]+'<span class="travel-tip" aria-hidden="true">'+label+'</span></a>'
 const markup = [
 '<!-- Portfolio navigation -->',
 '<div class="travel" data-context="'+(home?'home':report?'report':file===archive?'archive':'privacy')+'" role="navigation" aria-label="Portfolio navigation">',
 '<div class="travel-bar">',
 '<a class="travel-link" aria-label="Home" href="'+link('index.html')+'"'+active(file==='index.html')+'>'+house+'<span class="travel-tip" aria-hidden="true">Home</span></a>',
 !report ? section('work','Work') : '',
 '<a class="travel-link" aria-label="All projects" href="'+link(archive)+'"'+active(file===archive)+'>'+grid+'<span class="travel-tip" aria-hidden="true">All projects</span></a>',
 arrow(-1),
 '<button class="travel-toggle" type="button" aria-label="Jump to project'+(here>=0?' ('+(here+1)+' of '+total+')':'')+'" aria-controls="project-picker" aria-expanded="false" hidden>'+
 up+'<span class="travel-tip" aria-hidden="true">'+(here>=0?num(here)+' / '+num(total-1)+' · ':'')+'Jump to project</span></button>',
 arrow(1),
 home ? section('experience','Experience') : '',
 home ? section('about','About') : '',
 !report ? section('contact','Contact') : '',
 '<button type="button" class="travel-search" aria-label="Search portfolio" hidden>'+glyphs.search+'<span class="travel-tip" aria-hidden="true">Search</span></button>',
 '</div>',
 '<div id="project-picker" hidden data-lenis-prevent><div>Jump to project</div>'+options+'</div>',
 '</div>',
 '<!-- End navigation -->'
 ].join('\n')
 let html=read(file).replace(/<!-- Portfolio navigation -->[\s\S]*?<!-- End navigation -->\s*/,'')
 if(!html.includes('travel.css')) html=html.replace('</head>', '<link rel="stylesheet" href="'+prefix+'travel.css"><script defer src="'+prefix+'travel.js"></script></head>')
 html=html.replace('<div id="notice"',markup+'\n<div id="notice"')
 fs.writeFileSync(path.join(base,file),html)
}

