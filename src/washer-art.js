// Local coordinates are in pixels with the origin on the suspended stage.
const {sin,cos,PI}=Math
function shade(c,x,y,u,v,...colors){
  const gradient=c.createLinearGradient(x,y,u,v)
  colors.forEach((s,i)=>gradient.addColorStop(i/(colors.length-1),s))
  return gradient
}
function shape(c,path,color,stroke,width=1){
  const p=new Path2D(path)
  if(color){c.fillStyle=color;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
  return p
}
function ellipse(c,x,y,r,h,color){
  c.beginPath();c.ellipse(x,y,r,h,0,0,PI*2);c.fillStyle=color;c.fill()
}
function box(c,x,y,w,h,r,color){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()
}
function metal(c,x,w){
  return shade(c,x,0,x+w,0,'#1a202c','#76879c','#d2e2ef','#4a5767','#24233a','#9c7451','#141827')
}
function place(c,x,y,tilt,draw){
  c.save();c.translate(x,y);c.rotate(tilt);draw();c.restore()
}
function seeded(){
  let n=142
  return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
}
// Rasterize fixed details once, including the wool fibres and tiny metal fittings.
function cache(x,y,w,h,draw){
  const layer=document.createElement('canvas')
  layer.width=w*3;layer.height=h*3
  const c=layer.getContext('2d')
  c.scale(3,3);c.translate(-x,-y)
  c.lineCap=c.lineJoin='round'
  draw(c,seeded())
  return target=>target.drawImage(layer,x,y,w,h)
}
function weave(c,path,x,y,w,h){
  c.save();c.clip(path)
  for(let i=x;i<x+w;i+=2.7){
    c.beginPath()
    for(let j=y;j<y+h;j+=3.3){
      c.moveTo(i,j);c.lineTo(i+1.2,j+2.6);c.lineTo(i+2.4,j)
    }
    c.lineWidth=.86;c.strokeStyle='#ffe8bb35';c.stroke()
  }
  c.restore()
}
function hat(c,rnd){
  const red=shade(c,-42,-27,41,-62,'#41071a','#891025','#da262f','#fb4941','#932039','#380618')
  const cap=shape(c,'M-42 -26 Q-44 -47 -58 -41 Q-64 -33 -65 -45 C-62 -65 -38 -85 -19 -80 C11 -73 30 -59 40 -25Z',red,'#6a1623',1.1)
  shape(c,'M-62 -45 Q-46 -67 -28 -49 L-18 -36 Q-34 -54 -42 -29 Q-46 -48 -62 -39','#42051a8c')
  shape(c,'M-62 -53 Q-28 -106 21 -52 Q-26 -96 -62 -53','#ffae9a75')
  shape(c,'M-30 -74 Q-13 -74 -4 -45 Q-17 -66 -30 -74','#ffcf9c30')
  weave(c,cap,-70,-81,113,60)
  const fluff=shade(c,-44,-25,45,-42,'#a8b6cf','#f7ede2','#fffaf0','#e2e6ef','#92aac4')
  c.shadowColor='#1f0b17bb';c.shadowBlur=9;c.shadowOffsetY=6
  shape(c,'M-44 -32 Q-5 -52 41 -34 Q48 -30 43 -20 Q0 -31 -41 -18 Q-48 -25 -44 -32',fluff)
  c.shadowColor='transparent'
  const white=['#adbfd9','#fff8ec','#ebedf3','#d1d9e5','#ffefdb']
  for(let i=0;i<700;i++){
    const x=rnd()*86-43,y=-43+x*x*.005+rnd()*16
    c.globalAlpha=.28+rnd()*.55
    ellipse(c,x,y,.35+rnd()*1.3,.5+rnd()*1.6,white[Math.floor(rnd()*5)])
  }
  c.globalAlpha=1
}
function pom(c,rnd){
  ellipse(c,0,0,11,11,'#d2def1')
  for(let i=0;i<320;i++){
    const a=rnd()*2*PI,r=Math.sqrt(rnd())*11,x=r*cos(a),y=r*sin(a)
    ellipse(c,x,y,.6+rnd()*1.4,.6+rnd()*1.5,y+4*rnd()<1?'#fff5e1':x>2?'#b3c2d9':'#e5e8ef')
  }
}
function collar(c){
  c.shadowColor='#1504139e';c.shadowBlur=9;c.shadowOffsetY=6
  const band=shape(c,'M-33 -86 Q-4 -78 32 -88 Q39 -85 34 -73 Q28 -64 -25 -67 Q-37 -68 -33 -86',shade(c,-33,-81,34,-75,'#75071c','#ef313a','#ff5142','#a70e23','#550617'))
  c.shadowColor='transparent'
  shape(c,'M-32 -76 Q0 -70 35 -79',null,'#ffdd9a',2.5)
  weave(c,band,-38,-90,80,25)
  ellipse(c,-21,-73,10,9,shade(c,-29,-80,-16,-65,'#ff7147','#dc1423','#600615'))
}
function scarf(c){
  for(let i=-7;i<9;i+=2)shape(c,'M'+i+' 35 l-1 6',null,i%3?'#b41029':'#f9cd90',1.4)
  const tail=shape(c,'M-9 -2 Q-15 15 -8 36 L9 36 Q4 18 9 0Z',shade(c,-10,0,9,0,'#6c051b','#d81c24','#fe4636','#80122d'))
  shape(c,'M-10 23 H7 M-9 29 H8',null,'#ffe2a4',3)
  weave(c,tail,-13,-3,26,42)
}
function platform(c,rnd){
  box(c,-108,1,223,14,4,'#161825')
  box(c,-108,-1,223,13,3,shade(c,0,-1,0,12,'#b8c9d6','#556575','#182431','#2b303c','#111421'))
  box(c,-105,2,217,2,.8,'#b37d47')
  for(const x of [-98,-52,0,52,98]){
    ellipse(c,x,7,2.1,2.1,'#131420');ellipse(c,x,6.5,1,1,'#b7d3ed')
  }
  for(const x of [-98,98]){
    box(c,x-4,-30,8,34,3,metal(c,x-4,8))
    for(const y of [-30,-18,-14,-5])box(c,x-5,y,10,3,1,'#bc8146')
    box(c,x-7,-8,14,11,3,metal(c,x-7,14))
  }
  for(let i=0;i<110;i++)ellipse(c,rnd()*208-102,-1.5,rnd()*5+1,rnd()*2+.7,'#e3f2ffab')
  // The base of the original drawer character ends at the waist.
  for(const x of [-20,20]){
    box(c,x-10,-29,20,22,6,metal(c,x-10,20))
    box(c,x-12,-18,24,3,1,'#342836')
    box(c,x-16,-14,32,14,6,shade(c,0,-14,0,1,'#869bb5','#3f4b5a','#171b25','#0c0d19'))
    box(c,x-15,-6,30,2,1,'#a37349')
  }
  ellipse(c,-72,-2,22,3,'#081020b3')
  shape(c,'M-91 -36 L-87 -4 Q-72 1 -57 -4 L-53 -36Z',metal(c,-91,38))
  ellipse(c,-72,-36,20,4,'#95b4ca')
  ellipse(c,-72,-36,18,3,'#18354b')
  shape(c,'M-88 -27 Q-76 -1 -55 -27',null,'#333942',1.4)
  shape(c,'M-80 -18 Q-74 -14 -66 -17',null,'#c7945c',3.4)
  for(let i=0;i<45;i++)ellipse(c,-88+32*rnd(),-34-5*rnd(),1+rnd()*3,1+rnd()*3,'#e1f6ffee')
}

function joint(c,x,y,r){
  ellipse(c,x,y,r,r,shade(c,x-r,y-r,x+r,y+r,'#f6f9ff','#77869b','#131825','#804e30'))
  ellipse(c,x,y,r*.74,r*.74,'#141b27')
  ellipse(c,x,y,r*.49,r*.49,metal(c,x-r*.5,r))
}
function link(c,x,y,u,v){
  const len=Math.hypot(u-x,v-y)
  place(c,x,y,Math.atan2(x-u,v-y),()=>{
    box(c,-6,0,12,len,4,metal(c,-6,12))
    box(c,-8,5,16,len*.46,4,metal(c,-8,16))
    box(c,-8,6+len*.35,16,3,1,'#d18e44')
  })
}
function blade(c,rnd){
  shape(c,'M-15 30 L0 0',null,'#162235',8)
  shape(c,'M-14 28 L0 0',null,'#d49746',5)
  shape(c,'M-13 23 L0 0',null,'#fff1b9',1)
  box(c,-28,-5,56,7,1,'#101723')
  box(c,-27,-2,54,5,1,shade(c,0,-2,0,3,'#d6e5f1','#788da0','#1e3344'))
  shape(c,'M-13 1 H11 L-3 12Z',metal(c,-13,24))
  for(let i=0;i<33;i++)ellipse(c,rnd()*54-27,3+rnd()*3,rnd()*2+.8,rnd()*2+.6,'#e6f7ffc9')
  place(c,-14,28,.45,()=>{
    box(c,-10,-9,18,22,7,'#161822')
    for(let i=0;i<3;i++)box(c,-6,i*5-7,16,4.8,2,metal(c,-6,16))
  })
}
function haze(c,rnd){
  const g=c.createRadialGradient(90,-123,0,90,-123,56)
  g.addColorStop(0,'#ebf7ff85');g.addColorStop(.7,'#c6e7ff62');g.addColorStop(1,'#c6e7ff00')
  c.save();c.translate(90,-123);c.scale(.95,1.55);c.translate(-90,123)
  box(c,34,-179,112,112,32,g)
  for(let i=0;i<180;i++){
    const a=rnd()*2*PI,r=rnd()**.5*51,x=90+cos(a)*r,y=-123+sin(a)*r
    ellipse(c,x,y,.5+rnd(),1.6,'#e2f4ff73')
  }
  c.restore()
}
// The blade removes condensation on its downstroke. The pane fogs up on the return.
function glass(ratio){
  const mist=cache(36,-210,108,177,haze)
  const layer=document.createElement('canvas')
  layer.width=108*ratio;layer.height=177*ratio
  const g=layer.getContext('2d')
  g.setTransform(ratio,0,0,ratio,-36*ratio,210*ratio)
  return (c,phase,x,y)=>{
    g.clearRect(36,-210,108,177);mist(g)
    g.save();g.globalCompositeOperation='destination-out'
    g.globalAlpha=phase<PI?1:(1-cos(phase))*.5
    box(g,63,-185,54,phase<PI?185+y:122,5,'black')
    g.restore()
    c.drawImage(layer,36,-210,108,177)
    for(let i=0;i<4;i++){
      const t=(phase*.65+i*.32)%1
      c.globalAlpha=.78*(1-t)
      ellipse(c,x+25-i*16,y+5+t*t*25,1.1,2.3,'#effbff')
    }
    c.globalAlpha=1
    const shine=Math.max(0,1-Math.abs(phase-2.85)*2.4)
    if(shine)place(c,84,-139,.24,()=>{
      c.scale(shine,shine)
      shape(c,'M0 -12 Q1 -1 9 0 Q1 1 0 12 Q-1 1 -9 0 Q-1 -1 0 -12','#faffff')
    })
  }
}
export function painter(canvas,image){
  const c=canvas.getContext('2d')
  const scale=image.naturalWidth/1254
  const ratio=scale<1?1:3
  canvas.width=272*ratio;canvas.height=230*ratio
  c.setTransform(ratio,0,0,ratio,128*ratio,210*ratio)
  c.lineCap=c.lineJoin='round'
  const stage=cache(-111,-50,234,68,platform),wrap=cache(-44,-95,87,39,collar)
  const puff=cache(-14,-14,28,28,pom),tail=cache(-16,-5,32,51,scarf)
  const tool=cache(-34,-8,68,55,blade),pane=glass(ratio)
  const head=cache(-70,-84,130,123,(g,rnd)=>{
    g.drawImage(image,194*scale,8*scale,862*scale,586*scale,-50,-34,100,68)
    hat(g,rnd)
  })
  const torso=cache(-48,-89,88,71,g=>g.drawImage(image,46*scale,638*scale,700*scale,566*scale,-47,-87,82,67))
  return (time,wind,gaze)=>{
    c.clearRect(-128,-210,272,230)
    const phase=(time*1.93+.52)%(PI*2)
    const x=90,y=-116-50*cos(phase)
    const hx=x-14,hy=y+28
    // Two equal links meet at the outer intersection of the shoulder and wrist arcs.
    const sx=26,sy=-64,dx=hx-sx,dy=hy-sy,d=Math.hypot(dx,dy)
    const k=Math.sqrt(Math.max(0,46**2-d*d/4))/d
    const ex=sx+dx/2-dy*k,ey=sy+dy/2+dx*k
    stage(c);torso(c)
    link(c,sx,sy,ex,ey);link(c,ex,ey,hx,hy)
    joint(c,sx,sy,11);joint(c,ex,ey,9);joint(c,hx,hy,8)
    place(c,3*(1-gaze),-117-1.2*cos(phase),.085*sin(phase)*(1-gaze)-.125*gaze,()=>{
      head(c)
      place(c,-61+sin(wind*3)*1.8,-40+cos(wind*4)*1.5,0,()=>puff(c))
    })
    place(c,-21,-73,.39+.18*sin(wind*3)+.11*sin(wind*5),()=>tail(c))
    wrap(c)
    pane(c,phase,x,y)
    place(c,x,y,0,()=>tool(c))
  }
}
