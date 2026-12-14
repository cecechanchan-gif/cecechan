function fanMarkup(){
 const entries=books().slice(0,5)
 const order=[[],[0],[0,1],[1,0,2],[3,0,1,2],[3,1,0,2,4]][entries.length]
 return '<div class="shelf">'+order.map((index,j)=>{
  const [id,,status]=entries[index],offset=j-(entries.length-1)/2
  const rank=index<3?index+1:0
  const badge=rank?topAlbumBadge(rank):''
  const placement=offset>0?' book-rank-right':''
  const art=id===9
   ? '<img class="cover album-cover" src="album-covers/paw-patrol.webp" alt="" draggable="false" decoding="async">'
   : bookArt(id)
  return '<button class="book'+placement+'" data-action="album'+id+'" data-status="'+status+'" data-name="'+albums[id]+'" aria-label="'+albums[id]+topAlbumLabel(rank)+'，'+status+'" style="left:'+(50+offset*16.8)+'%;--angle:'+offset*9+'deg;--drop:'+offset**2*5+'%;z-index:'+(6-Math.ceil(Math.abs(offset)))+'"><span class="surface">'+art+'<span class="glint"></span>'+badge+'</span></button>'
 }).join('')+'</div><div class="fan-caption"><b></b><span></span></div>'
}
function mountFan(){
 const fan=$('.shelf')
 if(!fan)return
 const cards=[...fan.children],mid=(cards.length-1)/2,caption=fan.nextElementSibling
 function label(card){
  caption.firstChild.textContent=card.dataset.name
  caption.lastChild.textContent=card.dataset.status
 }
 label(cards[Math.floor(mid)])
 if(!window.gsap)return
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
 const faces=cards.map(c=>c.firstChild),lights=cards.map(c=>c.querySelector('.glint'))
 let active=-1,touch=null,drag=false
 const clamp=gsap.utils.clamp
 function pose(i,selected){
  const o=i-mid,focus=i===selected,gap=i-selected
  const shift=selected<0?0:focus?-o*1.6:Math.sign(gap)*(Math.abs(gap)===1?21:6)
  return {xPercent:shift,yPercent:focus?-19:o*o*5,rotation:focus?0:o*9+(selected<0?0:Math.sign(gap)*3),scale:focus?1.12:1}
 }
 cards.forEach((card,i)=>{card.style.transform='none';gsap.set(card,pose(i,-1))})
 function select(i){
  if(active===i)return
  active=i
  label(cards[i]||cards[Math.floor(mid)])
  cards.forEach((card,j)=>{
   card.style.zIndex=j===i?10:6-Math.ceil(Math.abs(j-mid))
   card.classList.toggle('lift',i===j)
   gsap.to(card,{...pose(j,i),duration:calm?0:.38,ease:'power3.out',overwrite:true})
   if(j!==i)gsap.to(faces[j],{rotationX:0,rotationY:0,duration:calm?0:.28,overwrite:true})
   gsap.to(lights[j],{opacity:i===j&&!calm?1:0,duration:.18,overwrite:'auto'})
  })
 }
 function track(e){
  const rect=fan.getBoundingClientRect()
  const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('.book')
  let i=cards.indexOf(hit)
  if(touch||i>=0)i=clamp(0,cards.length-1,Math.round(((e.clientX-rect.left)/rect.width-.5)/.168+mid))
  if(i<0)return
  select(i)
  if(calm)return
  const b=cards[i].getBoundingClientRect()
  const x=clamp(-1,1,2*(e.clientX-b.left)/b.width-1),y=clamp(-1,1,2*(e.clientY-b.top)/b.height-1)
  gsap.to(faces[i],{rotationX:-y*11,rotationY:x*13,transformPerspective:520,duration:.19,ease:'power2.out',overwrite:'auto'})
  gsap.to(lights[i],{xPercent:x*28,yPercent:y*22,duration:.23,overwrite:'auto'})
 }
 fan.onpointerdown=e=>{
  drag=false
  if(e.pointerType==='touch')touch={x:e.clientX,y:e.clientY}
  track(e)
 }
 fan.onpointermove=e=>{
  if(touch){
   const dx=Math.abs(e.clientX-touch.x),dy=Math.abs(e.clientY-touch.y)
   if(!drag&&dy>dx)return
   if(dx>7)drag=true
  }
  track(e)
 }
 fan.onpointerup=()=>{if(touch){touch=null;if(!drag)select(-1)}}
 fan.onpointerleave=()=>{if(!touch)select(-1)}
 fan.onpointercancel=()=>{touch=null;select(-1)}
 fan.addEventListener('click',e=>{
  if(drag&&e.detail){e.preventDefault();e.stopPropagation();drag=false}
  else if(e.detail&&active>=0&&cards[active]!==e.target.closest('.book')){const chosen=cards[active];e.stopPropagation();select(-1);chosen.click();return}
  select(-1)
 },true)
 fan.onfocusin=e=>{if(e.target.matches(':focus-visible'))select(cards.indexOf(e.target))}
 fan.onfocusout=()=>select(-1)
}
