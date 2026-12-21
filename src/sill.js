// Coordinates follow the 900 × 506 sill painting. Snow belongs behind the
// brass lamp and the seated figure. The visor and vapour are drawn in front.
const {sin,cos,PI}=Math
const windowPath='M55 26 L230 55 V0 H900 V380 H811 L782 319 L795 295 Q838 320 833 278 L816 258 Q818 145 693 177 Q668 179 663 211 Q629 249 652 282 L635 316 L617 378 H286 Q300 361 266 357 V344 H177 L181 378 H70 L53 282 L75 178 L102 153 L129 145 Q89 180 89 249 Q140 272 267 194 Q253 141 168 135 L145 93 L116 100 L121 113 L55 140 Z'
function softDot(size){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const c=canvas.getContext('2d'),r=size/2
  const stop=c.createRadialGradient(r,r,0,r,r,r)
  stop.addColorStop(0,'#fff');stop.addColorStop(.32,'#e5f3ffe4');stop.addColorStop(1,'#b1d9ff00')
  c.fillStyle=stop;c.fillRect(0,0,size,size)
  return canvas
}
function tea(c,t){
  c.save();c.translate(220,350)
  c.globalCompositeOperation='lighter'
  const ink=c.createLinearGradient(0,0,0,-119)
  ink.addColorStop(0,'#ffe2a734');ink.addColorStop(.34,'#ffe6bbcd')
  ink.addColorStop(.7,'#f8ebdb80');ink.addColorStop(1,'#c9e2ff00')
  c.strokeStyle=ink;c.lineCap='round'
  // Each strand travels with the same rising air, diffusing as it cools.
  for(let i=0;i<28;i++){
    const p=i*.29,k=i%3,swirl=t*2.1+p
    c.lineWidth=1.7+i%6
    c.globalAlpha=.048+.016*sin(swirl)
    c.beginPath()
    for(let j=0;j<=120;j+=4){
      const u=j/120,v=j*.064-t*2.25
      const x=(k-1)*11+sin(p*4.6)*(5+u*7)+sin(v+k*2+p*.12)*(4+u*12)
        +u*(12*sin(v*.7+.4*t+k)-13)+sin(p+t)*3
      c.lineTo(x,-j)
    }
    c.stroke()
  }
  c.restore()
}
function visor(c,t){
  const cycle=t%9.6
  const blink=Math.max(0,...[1.32,4.58,4.96,8.2].map(s=>1-Math.abs(cycle-s)/.145))
  const open=Math.max(.075,1-blink*1.45)
  const look=Math.tanh(3*sin(t*1.14-.65)+sin(.6*t))
  const dx=4.2*look+sin(t*1.87),dy=2.5*sin(t*1.65)+1.4*cos(t*.85)
  c.save()
  c.clip(new Path2D('M646 266 Q640 245 656 224 Q664 213 676 214 Q711 219 710 246 Q707 283 670 281 Q651 281 646 266'))
  const lens=c.createRadialGradient(690,218,2,677,241,33)
  lens.addColorStop(0,'#214156');lens.addColorStop(.46,'#0b131d')
  lens.addColorStop(.88,'#07080b');lens.addColorStop(1,'#392018')
  c.fillStyle=lens;c.fillRect(641,210,74,74)
  for(const [x,y,w,h] of [[648,243,6,21],[670,249,10,26]]){
    c.save();c.translate(x+dx,y+dy);c.rotate(.31)
    const a=h*open
    c.shadowColor='#ff7106';c.shadowBlur=13*open+2
    c.fillStyle='#ffae32';c.beginPath();c.roundRect(-w*.56,-a*.55,w*1.12,a*1.1,6);c.fill()
    c.fillStyle='#fff1b9';c.shadowColor='#ffb13b';c.shadowBlur=4
    c.beginPath();c.roundRect(-w*.42,-a*.49,w*.84,a*.98,6);c.fill()
    c.restore()
  }
  c.fillStyle='#badfff4d';c.beginPath();c.ellipse(683+dx*.33,224,4,5,.4,0,PI*2);c.fill()
  c.strokeStyle='#fff1bd78';c.lineWidth=1.7
  c.beginPath();c.moveTo(654,236);c.quadraticCurveTo(660,221,671,218);c.stroke()
  c.restore()
  // Small light breathing inside the brass ear and reflected on the scarf.
  const light=c.createRadialGradient(733,271,8,733,271,23)
  light.addColorStop(0,'#ff9e2300');light.addColorStop(.35,'#ff9827');light.addColorStop(1,'#ff8b0900')
  c.globalAlpha=.15+.12*sin(t*2.3)
  c.fillStyle=light;c.fillRect(708,248,50,50);c.globalAlpha=1
}
export function createSill(scene){
  const view=new Image(900,506)
  view.alt=''
  view.fetchPriority='high'
  const layer=document.createElement('canvas')
  layer.width=900;layer.height=506;layer.id='sillMotion'
  layer.setAttribute('aria-hidden','true')
  scene.append(view,layer)
  const c=layer.getContext('2d'),glass=new Path2D(windowPath),flake=softDot(24)
  const snow=Array.from({length:216},()=>{
    const depth=Math.random()**2
    return {x:Math.random()*900,y:Math.random()*390,r:1.6+depth*5.8,
      v:19+depth*63,p:Math.random()*PI*2,a:.44+Math.random()*.53}
  })
  let last=0,time=0,frame=0,paused=true,ready=false
  function draw(dt){
    time+=dt
    c.clearRect(0,0,900,506)
    c.save()
    if(ready)c.clip(glass)
    for(const f of snow){
      f.y+=f.v*dt
      f.x+=dt*(sin(time*1.3+f.p)*f.r*2+f.v*.22)
      if(f.y>386){f.y=-6;f.x=Math.random()*900}
      if(f.x>905)f.x=-5
      c.globalAlpha=f.a*(.87+.13*cos(time*2+f.p))
      c.drawImage(flake,f.x,f.y,f.r,f.r*1.15)
    }
    c.restore()
    if(ready){tea(c,time);visor(c,time)}
  }
  function tick(now){
    if(now-last>=1000/25){
      draw(Math.min(.09,(now-last)/1000));last=now
    }
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    if(paused||document.hidden){
      cancelAnimationFrame(frame);frame=0
    }else if(!frame){
      last=performance.now()
      frame=requestAnimationFrame(tick)
    }
  }
  document.addEventListener('visibilitychange',sync)
  // While the new view loads, keep the existing snowy skyline. Never show
  // the animated face or steam without the figure and cup underneath.
  view.onload=()=>{
    ready=true
    scene.classList.add('painted')
    draw(0)
  }
  view.onerror=()=>scene.classList.add('unavailable')
  view.src='assets/menu-night.webp'
  draw(0)
  return {
    pause(value){paused=value;sync()},
    destroy(){
      view.onload=view.onerror=null
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',sync)
    }
  }
}
