export function createWeather(canvas) {
  const ctx=canvas.getContext('2d'), rand=Math.random
  let frame=0,phone=false
  let portrait=false,w,h,glass,tea,dots=[],lights=[],previous=0,paused=false,wind=0,target=0,clock=0,boost=1
  const flake=document.createElement('canvas');flake.width=32;flake.height=32
  const f=flake.getContext('2d'), glow=f.createRadialGradient(16,16,0,16,16,16)
  for(const [k,a] of [[0,1],[.35,.92],[.57,.68],[.74,.23],[1,0]])glow.addColorStop(k,'rgba(230,244,255,'+a+')')
  f.fillStyle=glow;f.fillRect(0,0,32,32)
  function layout(isTall){
    phone=isTall&&document.body.classList.contains('phone')
    portrait=isTall;w=canvas.parentElement.offsetWidth
    h=phone?991:isTall?893:498
    canvas.width=w;canvas.height=h;canvas.style.height=h+'px'
    tea=phone?[816,972]:isTall?[878,893]:[1439,497]
    // Each path follows the glass, excluding the metal silhouettes and the laptop.
    glass=new Path2D(phone?
      'M74 0H837V719H581V688Q581 673 567 673H272Q258 673 258 688V719H77V651L258 596Q221 523 148 532L133 489L118 477L108 493L112 516L74 555Z':isTall?
      'M96 25H846V849H603V759Q603 752 589 752H350Q336 752 336 762V849H96V790L193 761Q182 696 131 707L117 689H96Z':
      'M218 0H303V225L278 228L269 254L218 287Z M220 296L273 266L275 278Q238 287 220 316Z M222 390L302 379V458H222Z M319 0H1414V457H1007V314Q1008 300 996 300H670Q659 300 659 314V458H320V376L437 345Q435 267 319 271Z M1435 0H1501V457H1435Z')
    dots=Array.from({length:isTall?442:480},()=>{
      const d=Math.pow(rand(),2.45)
      return {x:rand()*w,y:rand()*h,p:rand()*6.28,s:1.1+d*3.8,a:.19+rand()*.65,v:13+d*53}
    })
    const b=isTall?[321,684]:[318,228]
    lights=(phone?[[165,514],[251,503],[329,545],[393,508],[541,494],[626,575],[656,594],[707,526],[805,546],[761,593],[352,627],[546,682]]:
      isTall?[[128,706],[711,694],[646,734],[288,742],[447,727],[669,778],[633,762],[817,739],[751,737],[212,712]]:
      [[765,277],[1028,299],[1282,369],[1382,314],[503,248],[1197,261],[823,242],[1454,289],[1263,340],[582,293],[612,302],[618,245],[725,291],[481,390],[1146,280],[1138,351],[380,244],[1182,317],[1354,283],[1352,230],[1058,315],[854,274]])
      .map(([x,y])=>({x,y,t:rand()*7,r:rand()*2.6+1.8}))
    draw()
  }
  function steam(t) {
    ctx.save()
    ctx.translate(...tea)
    if(portrait)ctx.scale(.75,.75)
    ctx.globalCompositeOperation='lighter'
    const tint=ctx.createLinearGradient(0,-162,0,0)
    tint.addColorStop(0,'#c7e1ff00');tint.addColorStop(.61,'#cbe5ff8c');tint.addColorStop(.94,'#ffeedb66');tint.addColorStop(1,'#ffeee600')
    ctx.strokeStyle=tint;ctx.lineCap='round'
    for(let i=0;i<23;i++){
      const stream=i%3
      const seed=stream*4.1
      ctx.lineWidth=1.25+(i%8)*.67
      ctx.globalAlpha=(.032+Math.sin(t*1.65+seed)*.012)*(i%5===0?1.9:1)
      ctx.beginPath()
      for(let j=0;j<=145;j+=(phone?6:3)){
        const d=j/145,u=t*1.25-j*.043
        const x=(stream-1)*13+Math.sin(u*1.71+seed+i*.013)*(6+d*10)+Math.sin(u*.66+seed)*d*15+Math.cos(i*2.51)*(3+d*7)-d*6
        ctx.lineTo(x,-j+1)
      }
      ctx.stroke()
    }
    ctx.restore()
  }
  function draw(dt=0){
    if(!glass)return
    clock+=dt;wind+=(target-wind)*.035
    ctx.clearRect(0,0,w,h)
    ctx.save();ctx.clip(glass)
    for(const l of lights){
      ctx.globalAlpha=.32+.23*Math.sin(l.t+clock*1.8)
      ctx.fillStyle='#ffda9a';ctx.beginPath();ctx.arc(l.x,l.y,l.r*.55,0,Math.PI*2);ctx.fill()
    }
    for(const d of dots){
      d.x+=dt*(Math.sin(d.p+clock*.77)*d.s*1.8+7+d.v*.17+wind*d.s)
      d.y+=dt*d.v*boost
      if(d.y>h){d.y=-4;d.x=rand()*w}
      if(d.x>w+10)d.x=-4
      if(d.x<-10)d.x=w+5
      ctx.globalAlpha=Math.min(1,d.a*(.85+.2*Math.sin(clock*.47+d.p)))
      ctx.drawImage(flake,d.x,d.y,d.s,d.s*1.11)
    }
    ctx.restore()
    steam(clock)
  }
  function tick(now){
    frame=0
    if(document.hidden||paused)return
    if(now-previous>32){
      draw(Math.min(.06,(now-previous)/1000));previous=now
    }
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    if(paused||document.hidden){
      cancelAnimationFrame(frame);frame=0
    }else if(!frame){
      previous=performance.now();frame=requestAnimationFrame(tick)
    }
  }
  document.addEventListener('visibilitychange',sync)
  window.addEventListener('pointermove',e=>{target=(e.clientX/innerWidth-.5)*6},{passive:true})
  sync()
  return {layout,pause(v){paused=v;sync()},quiet:v=>{boost=v?.64:1}}
}
