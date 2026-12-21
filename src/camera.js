export const clamp = (v,min,max) => Math.min(max,Math.max(min,v))
const smallMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
export function createCamera(world,onResize) {
  let vw=innerWidth, vh=innerHeight, portrait=false, view='desk'
  let base, current, from, next, started, duration, frame=0, paused=false
  let x=0,y=0
  function composition(){
    vw=world.parentElement.clientWidth; vh=world.parentElement.clientHeight
    const ratio=vw/vh
    portrait=ratio<1.09
    document.body.classList.toggle('portrait',portrait)
    // Mobile close-ups have a fluid stage. The desk still has fixed photo coordinates,
    // including when the phone was rotated while a tape was playing.
    const mobile=document.body.classList.contains('phone')
    const W=mobile?(portrait?898:1672):world.offsetWidth,H=mobile?(portrait?1752:941):world.offsetHeight
    let sx=vw/W, sy=vh/H
    if(mobile){
      // Align physical keys with their independent, viewport-sized touch targets.
      if(!portrait){
        const keyHeight=parseFloat(getComputedStyle(document.body).getPropertyValue('--hit'))||60
        sy=Math.min(sy,(vh-keyHeight)/876)
      }
      base={sx,sy,x:0,y:0}
      updateSizes()
      return
    }
    if(portrait){
      sx=clamp(sy,sx*1.01,sx*1.017)
      sy=clamp(sx,sy*1.008,sy*1.81)
    }else{
      sx=clamp(sy,sx*1.009,sx*1.071)
      sy=clamp(sx,sy*(ratio>1.49?1.005:.95),sy*1.185)
    }
    base={sx,sy,x:(vw-W*sx)/2,y:(vh-H*sy)*(portrait?.633:.9)}
    if(!portrait && H*sy<vh) base.y=vh-H*sy
    updateSizes()
  }
  function updateSizes(){
    const area=world.parentElement
    area.style.setProperty('--vh',vh+'px')
    area.style.setProperty('--vw',vw+'px')
  }
  function getBox(id){
    const el=document.getElementById(id)
    return {w:el.offsetWidth,h:el.offsetHeight,x:el.offsetLeft+el.offsetWidth/2,y:el.offsetTop+el.offsetHeight/2}
  }
  function frameOf(target){
    if(target==='desk')return {...base}
    if(document.body.classList.contains('phone'))return {sx:1,sy:1,x:0,y:0}
    const vertical=vh>vw
    let box=getBox(({game:'monitor',film:'monitor',rack:'library',audio:'console',profile:'projector',book:'journal',eco:'library',arad:'drawer',tea:'tea'})[target])
    let {w,h,x:cx,y:cy}=box
    let tx=.5,ty=.5,scale=1
    switch(target){
      case 'game': case 'film': {
        const hud=vh<490?49:Math.min(84,Math.max(65,vh*.102))
        const reserve=target==='film'&&(vh<=620||vw<=880)?65:47
        const displayH=vh-hud-(vertical?150:Math.max(reserve,vh*.087))
        scale=Math.min(vw*(vertical?.943:.885)/w,displayH/h,1440/w)
        ty=vertical?(target==='film'?.423:.477):.50
        ty=Math.max(ty,(hud+h*scale/2)/vh)
        break
      }
      case 'profile': {
        const limit=vertical ? (vh<=700 ? .435 : .47) : .786
        scale=Math.min(vw*(vertical?.85:.415)/w,vh*limit/h)
        tx=vertical?.5:.3
        ty=vertical?.333:.515
        break
      }
      case 'rack':
        scale=Math.min(vw*(vertical?1.026:.94)/w,vh*(vertical?.7:.756)/h)
        ty=vertical?.465:.497;break
      case 'audio':
        scale=Math.min(vw*.895/w,vh*.52/h,3.65)
        ty=.47;break
      case 'book':case 'eco':
        scale=Math.min(vw*1.14/w,vh*.99/h)
        break
      case 'arad':
        scale=Math.min(vw*1.005/w,vh*(portrait?1.05:1.37)/w)
        cx+=w*.06;cy-=w*.135;ty=portrait?.55:.454;tx=.53;break
      case 'tea':
        scale=Math.min(vw*.59/w,vh*.41/h);ty=.59;tx=vertical?.52:.66;break
    }
    // Clamp where the camera would otherwise see through the edges of the set.
    const maxX=world.offsetWidth*scale, maxY=world.offsetHeight*scale
    const sx=scale,sy=scale
    const x=clamp(vw*tx-cx*scale,Math.min(0,vw-maxX),Math.max(0,vw-maxX))
    const y=clamp(vh*ty-cy*scale,Math.min(0,vh-maxY-(target==='arad'&&!portrait?65*scale:0)),Math.max(0,vh-maxY))
    return {sx,sy,x,y}
  }
  function apply(t){
    current=t
    world.style.transform='matrix('+[t.sx,0,0,t.sy,t.x,t.y].join(',')+')'
  }
  function animate(now){
    frame=0
    const u=duration?clamp((now-started)/duration,0,1):1
    const e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2
    const dest={...next}
    if(u<1) {
      for(const k in from) dest[k]=from[k]+(next[k]-from[k])*e
      if(duration>600)dest.y-=Math.sin(Math.PI*e)*vh*.018
    }
    apply(dest)
    if(u<1)frame=requestAnimationFrame(animate)
  }
  function go(target,ms=900){
    const cut=document.body.classList.contains('phone')
    cancelAnimationFrame(frame)
    frame=0; view=target; started=performance.now()
    from=current||base; next=frameOf(target)
    duration=(paused||smallMotion.matches||cut)?0:ms
    animate(started)
    return {duration,rect:rect('monitor',next)}
  }
  function rect(id,cam=current){
    if(view!=='desk'&&document.body.classList.contains('phone')){
      const {x,y,width:w,height:h}=document.getElementById(id).getBoundingClientRect()
      return {x,y,w,h}
    }
    const b=getBox(id)
    return {x:cam.x+(b.x-b.w/2)*cam.sx,y:cam.y+(b.y-b.h/2)*cam.sy,w:b.w*cam.sx,h:b.h*cam.sy}
  }
  function drift(ev){
    if(view!=='desk'||ev.pointerType!=='mouse'||paused||smallMotion.matches||document.body.classList.contains('phone')||
       (frame && duration>240))return
    x=(ev.clientX/vw-.5)*Math.min(10,vw*.011)
    y=(ev.clientY/vh-.5)*Math.min(5,vh*.006)
    from=current;next={...base,x:base.x-x,y:Math.min(base.y+.4,base.y-y)}
    started=performance.now();duration=240
    if(!frame)frame=requestAnimationFrame(animate)
  }
  function resize(){
    composition();go(view,0)
    onResize?.(portrait,view,rect('monitor'))
  }
  composition();go('desk',0)
  window.addEventListener('resize',resize)
  // WebKit can run modules while a stylesheet is still in flight. In that
  // case the room changes size without the browser window being resized.
  const room=world.parentElement
  function checkRoomSize(){
    if(vw!==room.clientWidth||vh!==room.clientHeight)resize()
  }
  if(window.ResizeObserver)new ResizeObserver(checkRoomSize).observe(room)
  else window.addEventListener('load',checkRoomSize,{once:true})
  window.addEventListener('pointermove',drift,{passive:true})
  return {go,rect,resize,get portrait(){return portrait},get deskFrame(){return base},get active(){return view},pause(state){paused=state}}
}
