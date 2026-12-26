import {locIndex} from './words.js'
import {icon} from './icons.js'

const length=27.93
const title=['Цена твоего «да»','Քո «այո»‑ի գինը','The price of saying yes']
const lines=[
  [0,'Мам, прости, я и сегодня не смогу приехать.','Մա՛մ, կներես, էսօր էլ չեմ հասցնի գալ։','Mom, I’m sorry. I can’t make it today either.'],
  [3.55,'Ничего, родной. Я ещё даже чай не поставила.','Ոչինչ, բալես։ Թեյն էլ դեռ չէի դրել։','It’s okay, sweetheart. I hadn’t even put the kettle on.'],
  [6.95,'А часом раньше на работе…','Իսկ մի ժամ առաջ աշխատավայրում…','An hour earlier at work…'],
  [9.48,'Подменишь меня? Мне нужно отлучиться.','Իմ տեղն էլ կմնա՞ս։ Մի գործ ունեմ։','Can you cover for me? Something came up.'],
  [11.86,'Да, конечно.','Հա, իհարկե։','Yes, of course.'],
  [13.79,'Говоришь, тебе трудно сказать людям «нет».','Ասում ես՝ դժվարանում ես մարդկանց «ոչ» ասել։','You say it’s hard to tell people no.'],
  [16.42,'Но ты только что сказал.','Բայց հենց նոր ասացիր։','But you just did.'],
  [18.22,'Ты знал, что мама не обидится.','Գիտեիր՝ մաման չի նեղանա։','You knew Mom wouldn’t be upset.'],
  [20.55,'Или хотя бы не покажет этого.','Կամ գոնե ցույց չի տա։','Or at least she wouldn’t show it.'],
  [22.47,'А сколько раз ты уже говорил «и сегодня»?','Իսկ էդ «էսօր էլ»-ը քանի՞ անգամ ես արդեն ասել։','How many times have you said “today either”?'],
  [25.65,...title]
]
const lineAt=(seconds,i)=>lines.findLast(row=>row[0]<=seconds)[i+1]

// Six columns of seven frames per sheet. Only keep the current and following sheet.
export function shortFrame(seconds){
  const n=Math.max(0,Math.min(418,Math.floor(seconds*15)))
  return [Math.floor(n/42),n%6*288,Math.floor(n%42/6)*512]
}

function frames(refresh){
  const cache=new Map()
  function load(n){
    if(!cache.has(n)){
      const image=new Image()
      cache.set(n,image)
      image.onload=image.onerror=()=>{if(cache.get(n)===image)refresh()}
      image.src='./media/kamotiv/yes-'+n+'.webp'
    }
    return cache.get(n)
  }
  return {get(seconds){
    const [n,x,y]=shortFrame(seconds)
    for(const key of cache.keys())if(key!==n&&key!==n+1)cache.delete(key)
    const image=load(n)
    if(n<9&&seconds-n*2.8>1.4)load(n+1)
    return {image,x,y}
  },close(){cache.clear()}}
}

function wrap(ctx,text,x,y,width,leading){
  const rows=[]
  let line=''
  for(const word of text.split(' ')){
    const next=line?line+' '+word:word
    if(line&&ctx.measureText(next).width>width){rows.push(line);line=word}
    else line=next
  }
  rows.push(line)
  rows.forEach((s,n)=>ctx.fillText(s,x,y+n*leading,width))
}

// The narrator's fourth transition introduces Ka.Motiv in every language.
export function createExcerpt(refresh){
  const reel=frames(refresh)
  let previous=-1
  return {close:reel.close,draw(ctx,t,cues,duration,lang,mobile,still,force){
    const start=cues[4].at
    if(t<start-.9){previous=-1;return false}
    const seconds=Math.min(13.42,Math.max(0,(t-start)*13.42/(duration-start)))
    const line=lines.findLast(row=>row[0]<=seconds)
    const at=still?line[0]+.3:seconds
    const {image,x,y}=reel.get(at)
    if(t<start||!image.naturalWidth){previous=-1;return false}
    const key=Math.floor(at*15)+':'+line[0]
    if(!force&&previous===key)return true
    previous=key
    const i=locIndex(lang)
    ctx.save()
    const bg=ctx.createLinearGradient(0,0,1440,900)
    bg.addColorStop(0,'#372523');bg.addColorStop(.65,'#161519');bg.addColorStop(1,'#0a0c12')
    ctx.fillStyle=bg;ctx.fillRect(0,0,1440,900)
    const h=mobile?854:616,w=h*9/16,left=mobile?58:132,top=mobile?23:64
    ctx.fillStyle='#b88550';ctx.beginPath();ctx.roundRect(left-3,top-3,w+6,h+6,22);ctx.fill()
    ctx.save();ctx.beginPath();ctx.roundRect(left,top,w,h,20);ctx.clip()
    ctx.drawImage(image,x,y,288,512,left,top,w,h);ctx.restore()
    const tx=left+w+(mobile?60:85),width=1440-tx-66
    ctx.fillStyle='#ffca80';ctx.font='750 '+(mobile?54:39)+'px Manrope, sans-serif'
    ctx.fillText('Ka.Motiv',tx,mobile?160:160)
    ctx.fillStyle='#fff1d8';ctx.font='650 '+(mobile?66:61)+'px Lora, Georgia, serif'
    wrap(ctx,title[i],tx,mobile?266:250,width,75)
    const bar=mobile?405:376
    ctx.fillStyle='#a5846166';ctx.fillRect(tx,bar,width,4)
    ctx.fillStyle='#efb468';ctx.fillRect(tx,bar,width*seconds/13.42,4)
    ctx.fillStyle='#fff9f0';ctx.font='600 '+(mobile?54:43)+'px Manrope, sans-serif'
    wrap(ctx,line[i+1],tx,bar+(mobile?95:75),width,mobile?70:55)
    ctx.restore()
    return true
  }}
}

export function mountShort(body,i){
  const region=document.createElement('section')
  region.className='shortViewer'
  region.innerHTML='<canvas width="288" height="512" aria-hidden="true"></canvas><div class="shortWords"><h3></h3><p></p></div><div class="shortControls"><button></button><input type="range" min="0" step="0.01"><span></span></div>'
  body.append(region)
  const find=s=>region.querySelector(s)
  const context=find('canvas').getContext('2d'),play=find('button'),seek=find('input')
  const caption=find('p'),clock=find('span')
  find('h3').textContent=title[i]
  seek.max=length
  seek.setAttribute('aria-label',['Позиция ролика','Հոլովակի դիրքը','Short position'][i])
  let time=0,start=0,running=false,raf=0,last=-1
  const reel=frames(()=>render(true))
  function label(){
    play.innerHTML=icon(running?'pause':time>=length?'replay':'play')
    play.setAttribute('aria-label',(running?['Пауза','Դադար','Pause']:['Смотреть','Դիտել','Play'])[i])
  }
  function render(force=false){
    const frame=Math.floor(time*15)
    if(!force&&frame===last)return
    last=frame
    const {image,x,y}=reel.get(time)
    if(image.naturalWidth)context.drawImage(image,x,y,288,512,0,0,288,512)
    else if(image.complete){stop();caption.textContent=['Ролик недоступен','Հոլովակն անհասանելի է','Short unavailable'][i];return}
    caption.textContent=lineAt(time,i)
    seek.value=time
    clock.textContent='0:'+String(time>=length?28:Math.floor(time)).padStart(2,'0')+' / 0:28'
  }
  function stop(){running=false;cancelAnimationFrame(raf);label()}
  function tick(now){
    if(!running)return
    time=Math.min(length,Math.max(0,(now-start)/1000))
    render(time>=length)
    if(time>=length)stop()
    else if(running)raf=requestAnimationFrame(tick)
  }
  play.onclick=()=>{
    if(running)return stop()
    if(time>=length)time=0
    start=performance.now()-time*1000;running=true;label();raf=requestAnimationFrame(tick)
  }
  seek.oninput=()=>{time=Number(seek.value);start=performance.now()-time*1000;render(true)}
  const hide=()=>{if(document.hidden)stop()}
  document.addEventListener('visibilitychange',hide)
  render();label()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.body.classList.contains('paused'))play.click()
  return ()=>{stop();reel.close();document.removeEventListener('visibilitychange',hide)}
}
