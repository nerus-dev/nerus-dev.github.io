import { benefitFor } from './catalog.js'
import { locIndex } from './words.js'

// Keep these on the exposed half of the printed cover.
const subjects={
  carbonlab:['Сайт автосервиса','Ավտոսերվիսի կայք','Auto service website'],
  ares:['ИИ для команды','Թիմի ԱԲ օգնական','Team AI assistant'],
  'mekstep-web':['Сайт академии','Ակադեմիայի կայք','Academy website'],
  'mekstep-lms':['Онлайн-обучение','Առցանց ուսուցում','Online learning'],
  accounting:['Учёт платежей','Ֆինանսներ','Payment tracking'],
  video:['Видеомонтаж','Տեսամոնտաժ','Video production'],
  crm:['Воронка продаж','Վաճառքի ձագար','Sales pipeline'],
  ecosystem:['Связь систем','Համակարգերի կապ','Connected tools']
}

export const wrapTape=(step,count)=>((step%count)+count)%count
// Each sleeve is two exposed heights tall. Its pivot sits below the desk.
// A cam retracts inactive sleeves as the wheel rotates past the opening.
export function sleevePose(slot,position,count){
  const offset=wrapTape(slot-position+count/2,count)-count/2
  if(Math.abs(offset)>=1)return null
  return {angle:offset*360/count,drop:Math.abs(offset)**1.4*52}
}

// A continuous angle keeps the last-to-first turn as short as every other turn.
export function createDrum(root,films,lang,t,click,play){
  const key=root.querySelector('#cassette'),rotor=key.firstElementChild
  const count=films.length
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const faces=films.map((film,i)=>{
    const face=document.createElement('span')
    face.className='jacket'
    face.style.setProperty('--stripe',film.color)
    face.innerHTML='<span><strong></strong><small></small></span><i></i>'
    const print=face.lastElementChild
    if(film.prototype){
      print.className=film.id
      print.style.backgroundPosition='center'
    }else if(!film.custom){
      print.className=i<4?'firstPrint':'secondPrint'
      print.style.backgroundPosition=(i%2?99.5:.5)+'% '+(i%4<2?1:99)+'%'
    }
    face.querySelector('strong').textContent=film.title
    rotor.append(face)
    return face
  })
  let step=0,position=0,frame=0,gesture,ignoreUntil=0,lastScroll=-Infinity
  const index=()=>wrapTape(step,count)
  const still=()=>reduced.matches||document.body.classList.contains('paused')
  function paint(value,turning=false){
    position=value
    key.classList.toggle('turning',turning||!Number.isInteger(value))
    faces.forEach((face,i)=>{
      const pose=sleevePose(i,value,count)
      if(!pose){if(!face.hidden)face.hidden=true;return}
      if(face.hidden)face.hidden=false
      face.style.transform='rotate('+pose.angle+'deg) translateY('+pose.drop+'%)'
    })
  }
  function announce(){
    const i=index(),film=films[i]
    key.dataset.index=i
    root.querySelector('#nextTape').dataset.count=String(i+1).padStart(2,'0')+' / '+String(count).padStart(2,'0')
    key.setAttribute('aria-label',[t('playTape'),(i+1)+' / '+count,film.title,benefitFor(film,lang())].filter(Boolean).join(' · '))
  }
  function labels(){
    faces.forEach((face,i)=>{
      const film=films[i]
      face.querySelector('small').textContent=film.custom?'':(film.topics||subjects[film.id])[locIndex(lang())]
    })
    announce()
  }
  function settle(target,instant=false){
    cancelAnimationFrame(frame)
    const from=position,start=performance.now()
    if(step!==target&&!instant)click()
    step=target
    announce()
    if(instant||still()||from===target){paint(step);frame=0;return}
    key.classList.add('turning')
    function turn(now){
      const f=Math.min(1,Math.max(0,(now-start)/500))
      paint(f===1?target:from+(target-from)*(.5-.5*Math.cos(Math.PI*f)),f<1)
      frame=f<1?requestAnimationFrame(turn):0
    }
    frame=requestAnimationFrame(turn)
  }
  function move(dir){
    if(!gesture)settle(step+dir)
  }
  root.querySelector('#previousTape').onclick=()=>move(-1)
  root.querySelector('#nextTape').onclick=()=>move(1)
  root.onkeydown=e=>{
    const dir={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key]
    if(!dir)return
    e.preventDefault();e.stopPropagation();move(dir)
  }
  root.addEventListener('wheel',e=>{
    const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
    if(e.ctrlKey||!delta)return
    e.preventDefault()
    if(e.timeStamp-lastScroll>210)move(Math.sign(delta))
    lastScroll=e.timeStamp
  },{passive:false})
  key.onpointerdown=e=>{
    if(gesture||!e.isPrimary||e.button!==0)return
    ignoreUntil=0
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,unit:Math.max(58,key.clientHeight*.76),delta:0}
    key.setPointerCapture(e.pointerId)
  }
  key.onpointermove=e=>{
    if(gesture?.id!==e.pointerId)return
    const dx=gesture.x-e.clientX,dy=gesture.y-e.clientY
    if(!gesture.axis){
      if(Math.max(Math.abs(dx),Math.abs(dy))<7)return
      gesture.axis=Math.abs(dx)>Math.abs(dy)?'x':'y'
      cancelAnimationFrame(frame);frame=0
    }
    const distance=gesture.axis==='x'?dx:dy
    gesture.delta=Math.max(-1,Math.min(1,distance/gesture.unit))
    if(!still())paint(step+gesture.delta)
  }
  key.onpointerup=key.onlostpointercapture=key.onpointercancel=e=>{
    if(gesture?.id!==e.pointerId)return
    const {axis,delta}=gesture
    gesture=null
    if(!axis)return
    ignoreUntil=performance.now()+450
    settle(step+(e.type==='pointerup'&&Math.abs(delta)>.24?Math.sign(delta):0))
  }
  key.onclick=e=>{
    if(e.detail&&performance.now()<ignoreUntil)return
    if(!gesture&&!frame)play(index())
  }
  paint(0)
  return {labels,select(i){settle(i,true)}}
}
