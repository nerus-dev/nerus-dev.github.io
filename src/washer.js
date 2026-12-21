import { locIndex } from './words.js'
import { painter } from './washer-art.js'

const lines=[
  ['Жаль, что я не послушал Сурена.','Ափսոս Սուրենին չլսեցի','I wish I’d listened to Suren.'],
  ['Эй, снег! Я же только вытер!','Ձյո՛ւն, հենց նոր մաքրեցի։','Hey, snow! I just wiped that!'],
  ['Теперь Арарат видно лучше?','Հիմա Արարատն ավելի լա՞վ է երևում։','Can you see Ararat better now?'],
  ['Я мою снаружи. А ты изнутри?','Ես դրսից եմ մաքրում։ Դու ներսի՞ց։','I’ve got the outside. You do the inside?'],
  ['Сурен, мне чай без сахара!','Սուրե՛ն, ինձ թեյ՝ առանց շաքարի։','Suren, tea for me too! No sugar.'],
  ['У меня шарф, а болты мёрзнут.','Շարֆս տաք է, բայց պտուտակներս մրսում են։','Warm scarf. Frozen bolts.'],
  ['Ереван, улыбнись!','Երևա՛ն, ժպտա։','Smile, Yerevan!'],
  ['Снежинки, по одной, пожалуйста!','Փաթիլնե՛ր, հերթով, խնդրում եմ։','One snowflake at a time, please!']
]

export function createWasher(root,getLang){
  const button=root.querySelector('button'),image=root.querySelector('img')
  const bubble=root.querySelector('#quip')
  let draw,visible=false,moving=false,covered=false,frame=0,last=0,timeout
  let index=-1,untilLine=2.6,wind=0,stroke=0,gaze=0
  let anchor=0,limit=0,scaleY=1,beside=false
  function align(){
    if(bubble.hidden)return
    const height=bubble.offsetHeight/scaleY
    if(beside){
      // A short viewport cannot always fit headline, speech and portrait together.
      const available=500-height
      const hud=document.getElementById('hud')
      const brand=document.getElementById('brand')
      brand.classList.remove('shortQuote','fullQuote')
      if(hud.getBoundingClientRect().bottom/scaleY+8>available)brand.classList.add('shortQuote')
      if(hud.getBoundingClientRect().bottom/scaleY+8>available)brand.classList.add('fullQuote')
      const above=hud.getBoundingClientRect().bottom/scaleY+8
      const top=Math.min(available,Math.max(above,440-anchor-height/2))
      bubble.style.bottom=(440-top-height)+'px'
    }else bubble.style.bottom=Math.min(anchor,limit-height)+'px'
  }
  function translate(){
    if(bubble.hidden)return
    bubble.textContent=lines[index][locIndex(getLang())]
    align()
    clearTimeout(timeout)
    timeout=setTimeout(hide,4500)
  }
  function hide(){
    clearTimeout(timeout)
    document.getElementById('brand').classList.remove('shortQuote','fullQuote')
    bubble.hidden=true;bubble.textContent=''
  }
  function speak(){
    index=(index+1)%lines.length
    bubble.hidden=false;translate()
    untilLine=19
  }
  button.addEventListener('click',speak)
  function tick(now){
    frame=requestAnimationFrame(tick)
    if(now-last<40)return
    const dt=Math.min(.1,(now-last)/1000)
    last=now
    untilLine-=dt
    if(untilLine<=0)speak()
    gaze+=((bubble.hidden?0:1)-gaze)*Math.min(1,dt*6)
    wind+=dt
    stroke+=dt*(1-gaze)
    draw(stroke,wind,gaze)
  }
  function sync(){
    root.hidden=!visible||!draw
    if(covered&&moving&&!root.hidden&&!document.hidden){
      cancelAnimationFrame(frame);frame=0
      return
    }
    if(root.hidden||document.hidden||!moving){
      cancelAnimationFrame(frame);frame=0
      hide()
      if(!root.hidden&&!document.hidden)draw(stroke,wind,gaze)
    }else if(!frame){
      last=performance.now()
      draw(stroke,wind,gaze)
      frame=requestAnimationFrame(tick)
    }
  }
  function ready(){
    draw=painter(button.querySelector('canvas'),image)
    sync()
  }
  if(image.complete&&image.naturalWidth)ready()
  else image.addEventListener('load',ready,{once:true})
  document.addEventListener('visibilitychange',sync)
  return {
    translate,
    menu(open){
      if(open)clearTimeout(timeout)
      else translate()
      const next=open&&document.body.classList.contains('phone')
      // A manually requested line stays visible in reduced-motion mode.
      if(covered!==next){covered=next;if(moving)sync()}
    },
    state(show,animate){
      if(visible===show&&moving===animate)return
      visible=show;moving=animate;sync()
    },
    layout(tall,{sx,sy,x,y},hudBottom,clockBottom){
      const mobile=document.body.classList.contains('phone')
      beside=tall&&mobile
      const end=tall?718:mobile?474:332
      const top=Math.max(tall?42:12,(Math.max(hudBottom,clockBottom)+7-y)/sy)
      // Give the small illustration a large, stable touch area in the right window pane.
      const size=beside?Math.max(1,60/(213*sy)):mobile?Math.max(1.03,60/(213*sy)):Math.max(.47,Math.min(tall?1.57:.88,(end-top)/212))
      const floor=beside?440:mobile?467:
        Math.min(end,Math.max(tall?572:298,top+205*size))
      // Keep the suspension in the *outside* pane. The right jamb is in
      // front of the cables, fog and platform, even on compressed screens.
      const pane=beside?808:tall?846:mobile?1625:1414
      const left=beside?714:tall?595:mobile?1340:1319
      root.style.left=left+'px';root.style.top=floor+'px'
      root.style.setProperty('--size',size)
      root.style.setProperty('--pane',(pane-left)/(size*(beside?.85:1))+'px')
      anchor=102*size;scaleY=sy
      limit=floor-(hudBottom+5-y)/sy
      const right=111*size
      bubble.style.right=right+'px'
      bubble.style.setProperty('--ix',1/sx)
      bubble.style.setProperty('--iy',1/sy)
      const available=beside?(left-right)*sx+x-12:
        Math.min(innerHeight<520?255:205,(left-right-(tall?104:340))*sx-8)
      bubble.style.setProperty('--available',available+'px')
      align()
    }
  }
}
