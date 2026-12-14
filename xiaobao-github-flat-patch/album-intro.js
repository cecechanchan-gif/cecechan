// Nature photographs from images.unsplash.com/photo-{id}
const naturePhotos=['1441974231531-c6227db76b6e','1522030299830-16b8d3d049fe','1464822759023-fed622ff2c3b','1500375592092-40eb2168fd21','1568430462989-44163eb1752f']
const introKey='xiaobao.curiosity.opened.v1'
let hasOpened=false
try{hasOpened=localStorage.getItem(introKey)==='1'}catch{}
function natureFan(){
 return '<div class="nature-fan" aria-hidden="true">'+naturePhotos.map((id,i)=>
  '<div class="print-card" style="--spread:'+[-40,40,-20,20,0][i]+'deg"><img draggable="false" src="nature-photo-'+id+'.jpg" alt=""></div>'
 ).join('')+'</div>'
}
function playNatureIntro(){
 const fan=modal.querySelector('.nature-fan')
 if(!fan||hasOpened||!window.gsap)return
 hasOpened=true
 try{localStorage.setItem(introKey,'1')}catch{}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const cards=[...fan.children],title=modal.querySelector('#title')
 const content=Array.from(fan.parentElement.children).filter(el=>el!==fan)
 const tilt=[-25,22,-14,25,-9],spread=[-40,40,-20,20,0]
 const landing=[-12,9,6,-8,0],fall=.42,gap=.07
 const gather=fall+gap*(cards.length-1)+.12
 let cancelled=false,timeline
 function release(){
  title.style.removeProperty('opacity')
  title.style.removeProperty('transform')
  for(const el of content){
   el.style.removeProperty('opacity')
   el.style.removeProperty('transform')
   el.inert=false
  }
  modal.classList.remove('opening')
  modal.removeEventListener('close',abort)
 }
 function abort(){
  cancelled=true
  timeline?.kill()
  release()
 }
 modal.addEventListener('close',abort,{once:true})
 modal.classList.add('opening')
 content.forEach(el=>el.inert=true)
 gsap.set([title,...content],{opacity:0,y:15})
 gsap.set(cards,{visibility:'hidden'})
 const decoded=Promise.allSettled(cards.map(el=>el.firstChild.decode()))
 Promise.race([decoded,new Promise(resolve=>setTimeout(resolve,450))]).then(()=>{
  if(cancelled||!modal.open||!fan.isConnected)return abort()
  const height=fan.getBoundingClientRect().bottom+cards[0].offsetHeight
  timeline=gsap.timeline({onComplete:release})
  cards.forEach((card,i)=>{
   gsap.set(card,{visibility:'visible',y:-height,x:landing[i]*3,rotation:tilt[i]})
   timeline.to(card,{x:landing[i],y:[4,-3,2,5,0][i],rotation:tilt[i]*.55,duration:fall,ease:'power2.in'},i*gap)
  })
  timeline.to(cards,{x:0,y:0,rotation:i=>spread[i],duration:.48,ease:'back.out(1.45)'},gather)
   .to(title,{opacity:1,y:0,duration:.26,ease:'power2.out'},gather+.48)
   .to(content,{opacity:1,y:0,duration:.28,stagger:.045,ease:'power2.out'},gather+.64)
 })
}
