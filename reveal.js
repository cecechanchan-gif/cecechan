let stopReveals
function mountReveals(){
 stopReveals?.()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 if(reduced.matches||!window.IntersectionObserver||!Element.prototype.animate)return
 const blocks=[]
 for(const item of page.children){
  if(item.matches('.highlights,.counts'))blocks.push(...item.children)
  else if(item.querySelector('.recommended'))blocks.push(...item.querySelectorAll('.line,.intro,.album'))
  else blocks.push(item)
 }
 const running=new Set()
 function play(node,frames,duration,delay){
  const anim=node.animate(frames,{duration,delay,easing:'cubic-bezier(.2,.72,.22,1)',fill:'backwards'})
  running.add(anim)
  anim.onfinish=()=>running.delete(anim)
 }
 function reveal(el,delay){
  if(!el.hasAttribute('data-waiting'))return
  observer.unobserve(el)
  el.removeAttribute('data-waiting')
  if(reduced.matches||el.contains(document.activeElement))return
  play(el,[{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'translateY(0)'}],320,delay)
  for(const picture of el.querySelectorAll('.art,.cover,.medal,.face,.mainword img')){
   play(picture,[{filter:'blur(24px)'},{filter:'blur(0px)'}],360,delay)
  }
 }
 // Each newly visible batch starts immediately, without waiting for offscreen rows.
 const observer=new IntersectionObserver(entries=>{
  const batch=entries.filter(e=>e.isIntersecting).sort((a,b)=>blocks.indexOf(a.target)-blocks.indexOf(b.target))
  batch.forEach(({target},i)=>reveal(target,80*i))
 },{root:page,rootMargin:'0px 0px 24px 0px'})
 function focus(e){
  const block=blocks.find(el=>el.contains(e.target))
  if(!block)return
  reveal(block,0)
  for(const anim of running)if(block.contains(anim.effect.target))anim.finish()
 }
 function stop(){
  observer.disconnect()
  blocks.forEach(el=>el.removeAttribute('data-waiting'))
  for(const anim of running)anim.cancel()
  running.clear()
  page.removeEventListener('focusin',focus)
  reduced.removeEventListener('change',stop)
 }
 stopReveals=stop
 page.addEventListener('focusin',focus)
 reduced.addEventListener('change',stop)
 for(const block of blocks){
  block.setAttribute('data-waiting','')
  observer.observe(block)
 }
}
