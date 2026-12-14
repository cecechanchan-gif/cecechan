const axes=['语言表达','认知探索','社交情绪','生活习惯','音乐感受']
function radarPoint(i,r){
 const a=i*Math.PI*2/axes.length
 return [160+Math.sin(a)*r,136-Math.cos(a)*r]
}
// Tips encode the five measured values. Valleys only shape the silhouette.
function starPath(radii){
 const anchors=radii.flatMap((r,i)=>[r,.5*Math.min(r,radii[(i+1)%5])])
 const tangent=(j,side)=>{
  const r=anchors[j],a=j*Math.PI/5
  const width=r*(j%2 ? .32 : .158)*side
  const [x,y]=radarPoint(j/2,r)
  return [x+width*Math.cos(a),y+width*Math.sin(a)]
 }
 return 'M'+tangent(0,0)+anchors.map((_,i)=>{
  const j=(i+1)%10
  return 'C'+tangent(i,1)+' '+tangent(j,-1)+' '+tangent(j,0)
 }).join('')+'Z'
}
function graph(){
 const last=week?'上周':'上月'
 const grid=[1,.75,.5,.25].map(k=>'<circle cx="160" cy="136" r="'+90*k+'"/>').join('')
 const spokes=axes.map((label,i)=>{
  const [x,y]=radarPoint(i,90),[tx,ty]=radarPoint(i,[116,129,116,116,129][i])
  return '<path d="M160 136L'+x+' '+y+'"/><text x="'+tx+'" y="'+(ty+5)+'">'+label+'</text>'
 }).join('')
 const series=[0,1].map(k=>'<g class="series '+(k?'previous':'current')+'"><path/>'+axes.map(()=>'<circle/>').join('')+'</g>').join('')
 const svg='<svg viewBox="0 0 320 250" class="chart" role="img" aria-label="'+period+'与'+last+'的听读主题分布，认知探索覆盖最广"><defs><linearGradient id="bloom" x2=".7" y2="1"><stop stop-color="#1cae80" stop-opacity=".78"/><stop offset="1" stop-color="#76c67d" stop-opacity=".54"/></linearGradient></defs><g class="radar-grid">'+grid+spokes+'</g>'+series+'<circle cx="160" cy="136" r="2.8" fill="#146449"/></svg>'
 return '<section class="radar-wrap"><div class="radar-glass"><div class="split"><h2>听过哪些主题</h2>'+button('types','探索了 '+cats+' 类 ›','radar-types')+'</div><div class="radar-light">'+svg+'</div><div class="radar-key"><b>'+period+'</b><b>'+last+'</b></div><p>'+period+'听读内容中，认知探索覆盖最广，语言表达类内容也比'+last+'更丰富。</p><small>图谱仅反映听读内容分布，不评价孩子的能力。</small></div></section>'
}
let stopRadar
function mountRadar(){
 stopRadar?.()
 const chart=page.querySelector('.chart')
 if(!chart)return
 const series=Array.from(chart.querySelectorAll('.series'),(g,index)=>({
  values:d.radar[index],shape:g.querySelector('path'),dots:g.querySelectorAll('circle'),current:index===0
 }))
 const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
 function draw(ms){
  const progress=ease(ms/1840)
  chart.parentElement.style.setProperty('--bloom',progress)
  for(const {values,shape,dots,current} of series){
   const radii=values.map(value=>.9*value*progress)
   radii.forEach((r,i)=>{
    const [x,y]=radarPoint(i,r)
    const dot=dots[i]
    dot.setAttribute('cx',x)
    dot.setAttribute('cy',y)
    dot.setAttribute('r',(current?4.6:2.35)*ease((ms-1530-i*35)/330))
   })
   shape.setAttribute('d',starPath(radii))
  }
 }
 if(!window.IntersectionObserver||matchMedia('(prefers-reduced-motion: reduce)').matches){draw(2000);return}
 let frame=0
 draw(0)
 const observer=new IntersectionObserver(([entry])=>{
  if(entry.intersectionRatio<.32)return
  observer.disconnect()
  const start=performance.now()
  function tick(now){
   const ms=Math.min(now-start,2000)
   draw(ms)
   if(ms<2000)frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 },{root:page,threshold:.32})
 observer.observe(chart)
 stopRadar=()=>{observer.disconnect();cancelAnimationFrame(frame)}
}
