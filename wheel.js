function openWheel(title, entries) {
 const count=entries.length
 const copies=count>1?7:1
 const middleCopy=Math.floor(copies/2)*count
 const ranks=new Map((books()||[]).slice(0,3).map(([id],index)=>[id,index+1]))
 const items=entries.map(([id,,note])=>'<div class="wheel-slot">'+album(id,'',note,'play',ranks.get(id)||0)+'</div>').join('')
 show(title,playbackDemo+'<div class="album-wheel" role="region" tabindex="0" aria-label="'+title+'，上下滚动浏览">'+items.repeat(copies)+'</div>')
 const wheel=modal.querySelector('.album-wheel')
 const rows=Array.from(wheel.querySelectorAll('.album'))
 if(!count)return

 const limit=62*Math.PI/180
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let frame=0, scrollTimer=0, pitch=0, half=0
 let centeredIndex=middleCopy+Math.floor(count/2)
 let visible=new Set()
 let restoringFocus=false

 function paint(){
  const offset=wheel.scrollTop
  const center=offset/pitch
  centeredIndex=Math.round(center)
  const reach=Math.ceil(half/pitch)+2
  const start=Math.max(0,Math.floor(center)-reach)
  const end=Math.min(rows.length-1,Math.ceil(center)+reach)
  const next=new Set()
  for(let index=start;index<=end;index++){
   const row=rows[index]
   const dy=index*pitch-offset
   const t=Math.min(1,Math.abs(dy)/half)
   const angle=-Math.sign(dy)*62*t
   const arc=half*Math.sin(t*limit)/limit+Math.max(0,Math.abs(dy)-half)*Math.cos(limit)
   // Keep some of the linear spacing so curved rows stay visibly separate.
   const shift=.55*(Math.sign(dy)*arc-dy)
   row.style.transform='translateY('+shift+'px) perspective(600px) rotateX('+angle+'deg) scale('+(1-.18*t)+')'
   row.style.opacity=1-.55*t
   row.classList.add('wheel-visible')
   next.add(row)
  }
  for(const row of visible)if(!next.has(row))row.classList.remove('wheel-visible')
  visible=next
 }

 function centerOn(index, behavior='instant'){
  wheel.scrollTo({top:index*pitch,behavior})
 }
 function measure(){
  const nextPitch=wheel.firstElementChild.offsetHeight
  half=Math.max(1,wheel.clientHeight/2)
  if(nextPitch&&nextPitch!==pitch){
   pitch=nextPitch
   centerOn(centeredIndex)
  }
  if(pitch)paint()
 }

 function wrap(){
  if(copies===1||!pitch)return
  const index=Math.round(wheel.scrollTop/pitch)
  const logical=(index%count+count)%count
  const shift=middleCopy+logical-index
  if(!shift)return

  // Each copy is identical, so shifting by whole cycles leaves the same rows on screen.
  const focused=rows.indexOf(document.activeElement)
  centerOn(wheel.scrollTop/pitch+shift)
  paint()
  if(focused>=0){
   restoringFocus=true
   const replacement=rows[focused+shift]
   if(replacement)replacement.focus({preventScroll:true})
   else wheel.focus({preventScroll:true})
   restoringFocus=false
  }
 }

 function onScroll(){
  if(!frame)frame=requestAnimationFrame(()=>{
   frame=0
   // Restore the buffer even after a fling that nearly reaches a physical end.
   if(wheel.firstElementChild.offsetHeight!==pitch)return measure()
   const edgeRoom=Math.ceil(half/pitch)
   const index=wheel.scrollTop/pitch
   if(index<edgeRoom||index>rows.length-1-edgeRoom)wrap()
   else paint()
  })
  if(!('onscrollend' in wheel)){
   clearTimeout(scrollTimer)
   scrollTimer=setTimeout(wrap,160)
  }
 }

 function onKeyDown(event){
  const index=Math.round(wheel.scrollTop/pitch)
  const destination={ArrowUp:index-1,ArrowDown:index+1,Home:middleCopy,End:middleCopy+count-1}[event.key]
  if(destination===undefined)return
  event.preventDefault()
  wheel.focus({preventScroll:true})
  centerOn(destination,reduced?'instant':'smooth')
 }
 function onFocus(event){
  const index=rows.indexOf(event.target)
  if(!restoringFocus&&index>=0&&event.target.matches(':focus-visible'))centerOn(index)
 }

 measure()
 const resize=new ResizeObserver(measure)
 resize.observe(wheel)
 wheel.addEventListener('scroll',onScroll,{passive:true})
 wheel.addEventListener('scrollend',wrap)
 wheel.addEventListener('keydown',onKeyDown)
 wheel.addEventListener('focusin',onFocus)
 wheel.focus({preventScroll:true})
 modal.addEventListener('close',()=>{
  resize.disconnect()
  cancelAnimationFrame(frame)
  clearTimeout(scrollTimer)
  wheel.removeEventListener('scroll',onScroll)
  wheel.removeEventListener('scrollend',wrap)
  wheel.removeEventListener('keydown',onKeyDown)
  wheel.removeEventListener('focusin',onFocus)
 },{once:true})
}
