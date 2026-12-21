export function teaCloseup(root) {
  const surface=root.querySelector('canvas')
  const c=surface.getContext('2d')
  const disc=document.createElement('canvas')
  disc.width=disc.height=96
  const brush=disc.getContext('2d')
  const g=brush.createRadialGradient(48,48,0,48,48,48)
  g.addColorStop(0,'rgba(255,252,250,1)')
  g.addColorStop(.36,'rgba(255,247,243,.57)')
  g.addColorStop(1,'rgba(218,234,255,0)')
  brush.fillStyle=g;brush.fillRect(0,0,96,96)
  const flakes=Array.from({length:270},()=>[Math.random(),Math.random(),2+10*Math.random()**2,Math.random()*.53])
  let raf=0,clock=0,prev=0,w,h,x,y,glass
  function layout(tall){
    w=surface.width=tall?941:1672
    h=surface.height=tall?1672:941
    x=tall?441:1090;y=tall?940:386
    glass=new Path2D(tall?'M50 0H941V922H715L687 881Q434 850 201 886H50Z':'M141 0H1672V464H1464L1337 401V348Q1100 291 847 347V427H141Z')
  }
  function draw(t){
    c.clearRect(0,0,w,h)
    c.save()
    c.clip(glass)
    for(const [u,v,r,a] of flakes){
      c.globalAlpha=a*.88
      const px=(u*w+t*r*3+Math.sin(u*10+t*.7)*21)%w,py=(v*y+t*(12+r*4))%y
      c.drawImage(disc,px,py,r*1.7,r*2)
    }
    c.restore()
    c.save()
    c.translate(x,y);c.globalCompositeOperation='lighter'
    // Independent ribbons diffuse as warm air rises.
    for(let j=0;j<7;j++){
      const dx=(j-3)*37, phase=j*2.17, size=315+(j%3)*46
      for(let k=0;k<82;k++){
        const f=(k/82+t*(.105+j*.0017))%1
        const u=t*1.08-f*7.15
        const px=dx+Math.sin(phase+u*1.57)*(7+21*f)+Math.cos(.7*u-1)*42*f+f*f*32
        const py=-size*f
        const radius=13+38*f+8*Math.sin(phase+f*21-t)
        c.globalAlpha=.039*Math.sin(Math.PI*f)**.72*(.7+.29*Math.sin(phase+u*1.9))*(1-f*.66)
        c.drawImage(disc,px-radius,py-radius*1.35,radius*2,radius*2.7)
      }
    }
    c.restore()
  }
  function tick(now) {
    if(!document.hidden&&now-prev>32){
      clock+=Math.min(.06,(now-prev)/1000);prev=now;draw(clock)
    }
    raf=requestAnimationFrame(tick)
  }
  return {
    open(tall,still){
      layout(tall);draw(clock);root.classList.add('on')
      if(!still)raf=requestAnimationFrame(tick)
    },
    resize(tall){layout(tall);draw(clock)},
    close(){root.classList.remove('on');cancelAnimationFrame(raf)}
  }
}
