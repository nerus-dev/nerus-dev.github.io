import { library as films, paintProject, trackFor, benefitFor } from './catalog.js'
import { welcome } from './content.js'
import { icon } from './icons.js'
import { lookup } from './words.js'
import { createResults, recordingFor, frameAt } from './results.js'
import { createExcerpt } from './short.js'

// Translations differ in length. Switch within the same spoken phrase.
export function translateTime(time,from,to) {
  if(!from?.cues || !to?.cues || from.cues.length!==to.cues.length ||
    !from.duration || !to.duration) return time
  const i=from.cues.findLastIndex(c=>c.at<=time)
  if(i<0)return 0
  const start=from.cues[i].at, next=from.cues[i+1]?.at??from.duration
  const dest=to.cues[i].at, end=to.cues[i+1]?.at??to.duration
  return dest+(end-dest)*Math.min(1,(time-start)/Math.max(.001,next-start))
}

const el = id => document.getElementById(id)
const clock = seconds => Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')

// Draw only when the second changes. The adjacent text remains machine readable.
const segments=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgcde','abc','abcdefg','abcdfg']
function displayTime(svg,value){
  let x=2,d=''
  for(const char of value){
    if(char===':')d+='M'+x+' 5h2v2h-2zM'+x+' 12h2v2h-2z'
    if(char==='/')d+='M'+x+' 18l6-17h2l-6 17z'
    if(segments[char]){
      for(const part of segments[char]){
        const offset='bc'.includes(part)?9:0
        const y={a:0,b:1,c:10,d:18,e:10,f:1,g:9}[part]
        d+='M'+(x+offset)+' '+y+('agd'.includes(part)?'m1 1 1-1h7l1 1-1 1H'+(x+2)+'z':'m1 0 1 1v6l-1 1-1-1v-6z')
      }
    }
    x+=char===' '?4:char===':'?6:char==='/'?11:14
  }
  svg.setAttribute('viewBox','0 0 '+(x+3)+' 20')
  svg.firstElementChild.setAttribute('d',d)
}

// Split at actual line boundaries on compact screens. The original wording
// and audio timeline remain intact, including translation and seeking.
export function captionPages(line,rows,limit,measure){
  const lines=[]
  let run=''
  for(const word of line.match(/\S+\s*/gu)||[]){
    if(run&&measure((run+word).trimEnd())>limit){lines.push(run);run=''}
    run+=word
  }
  if(run)lines.push(run)
  const pages=[]
  for(let i=0;i<lines.length;){
    let count=Math.ceil((lines.length-i)/Math.ceil((lines.length-i)/rows))
    // A single long word can itself wrap, especially in Armenian at large
    // text sizes. Give it its own page, leaving the word and timing intact.
    for(let j=0;count>1&&j<count;j++){
      if(measure(lines[i+j].trimEnd())>limit){count=Math.max(1,j);break}
    }
    pages.push(lines.slice(i,i+count).join(''))
    i+=count
  }
  return pages
}

export function createPlayer({lang,sound,avatar,notice,toRack,toMap,discuss}) {
  const cinema=el('cinema'), film=el('film'), ctx=film.getContext('2d',{alpha:false})
  const bio=el('bio'), wave=el('wave'), pen=wave.getContext('2d')
  const caption=el('caption'), controls=el('transport'), seek=el('seek')
  const reading=el('reading'),notes=el('notes'),measure=document.createElement('canvas').getContext('2d')
  let pages=[],pageAt=-1,mobile=false
  const name=el('projectName'), label=el('elapsed'), voice=new Audio(), movie=el('movie')
  let showCC=true, active=false, playing=false, index=0, intro=false
  let duration, cues, t=0, started=0, lastPaint=-1000, lastCue=null, animation=0
  let source, hasVideo=false, hasVoice=false, raf=0, version=0, visibilityPause=false
  let reel=null,frameKey='',excerpt=null
  const reduced=matchMedia('(prefers-reduced-motion:reduce)')
  const loading=new Set()
  let meter=null,energy=0,gold=false
  const text = k=>lookup(lang())(k)
  const updateResults=createResults({lang,toMap,discuss,suspend(){
    const running=playing||document.body.classList.contains('entering')
    clearTimeout(animation)
    document.body.classList.remove('entering')
    pause()
    return ()=>{if(running)play()}
  }})
  const setLabel = (node,k) => {node.setAttribute('aria-label',text(k));node.title=text(k)}
  function setSound() {
    for(const m of [movie,voice]){
      m.muted=sound.muted || (m===movie && hasVoice)
      m.volume=sound.volume
    }
  }
  function playerIcon(){
    const k=playing?'pause':t>=duration?'restart':'play'
    controls.dataset.state=playing?'playing':k==='restart'?'ended':'paused'
    el('play').innerHTML=icon(k==='restart'?'replay':k)
    setLabel(el('play'),k)
    if(gold){
      const button=el('ecoPlay')
      button.hidden=!hasVoice
      button.innerHTML=el('play').innerHTML
      setLabel(button,k)
    }
    el('cc').setAttribute('aria-pressed',String(showCC))
  }
  function displayCaption(force){
    const cue=cues.findLast(c=>c.at<=t && (c.until==null||t<c.until))
    const line=cue?.text||''
    if(cue!==lastCue||force){
      lastCue=cue
      caption.hidden=!(showCC&&line)
      pages=[];pageAt=-1
      caption.textContent=line
      if(mobile&&!caption.hidden){
        const style=getComputedStyle(caption)
        const width=caption.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)
        const rows=parseInt(style.getPropertyValue('--rows'),10)
        if(rows>0&&width>0){
          measure.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily
          const parts=captionPages(line,rows,width-2,s=>measure.measureText(s).width)
          if(parts.length>1){
            const end=cue.until??cues[cues.indexOf(cue)+1]?.at??duration
            let start=0
            caption.replaceChildren()
            for(const text of parts){
              const part=document.createElement('span')
              part.textContent=text;part.hidden=true;caption.append(part)
              pages.push({part,at:cue.at+(end-cue.at)*start/line.length})
              start+=text.length
            }
          }
        }
      }
    }
    if(!pages.length)return
    const next=Math.max(0,pages.findLastIndex(p=>p.at<=t))
    if(next!==pageAt){
      if(pageAt>=0)pages[pageAt].part.hidden=true
      pages[next].part.hidden=false;pageAt=next
    }
  }
  function paint(force=false){
    if(!active)return
    if(gold)return
    displayCaption(force)
    seek.value=t
    const pct=(100*t/duration).toFixed(3)
    seek.style.setProperty('--filled',pct+'%')
    const info=clock(t)+' / '+clock(duration)
    if(label.textContent!==info){
      label.textContent=info
      displayTime(el('counter'),info)
    }
    if(intro){
      pen.clearRect(0,0,800,100)
      const live=playing&&hasVoice&&meter&&!sound.muted
      const measured=live?meter():null
      energy=measured==null?0:Math.max(measured,energy*.68)
      avatar.setEnergy(measured==null?null:energy)
      const amp=live?.09+energy:playing&&t%6<5.4?.86:.08
      const bars=mobile?24:107
      for(let i=0; i<bars; i++){
        const v=(.2+.8*Math.pow(Math.sin(i/(bars-1)*Math.PI),1.1)) *
          Math.abs(Math.sin(t*6.9+i*.56)+Math.cos(t*5.1+i*.36)*.5+Math.sin(i*.71+t*3)*.4)
        const h=(mobile?9:4)+amp*52*v
        pen.fillStyle=mobile?'#7d411d':'rgba(118,217,255,'+(.67+.26*Math.cos(i*.08-t))+')'
        pen.beginPath();pen.roundRect(i*800/bars,50-h/2,mobile?17:3,h,mobile?8:1.5);pen.fill()
      }
    } else if(reel){
      const crop=frameAt(films[index].id,cues,t,reduced.matches||document.body.classList.contains('paused'))
      const key=crop.join()
      if(!force&&key===frameKey)return
      frameKey=key
      ctx.fillStyle='#090d13';ctx.fillRect(0,0,1440,900)
      const w=mobile?1440:1016,h=w*600/1024
      ctx.drawImage(reel,...crop,(1440-w)/2,mobile?(900-h)/2:72,w,h)
    } else if(!hasVideo) {
      if(excerpt?.draw(ctx,t,cues,duration,lang(),mobile,reduced.matches||document.body.classList.contains('paused'),force))return
      if(playing&&!films[index].custom)sound.score.frame(index,t,hasVoice)
      ctx.save()
      paintProject(ctx,index,t,lang(),{cues,duration})
      ctx.restore()
    }
  }
  function tick(now){
    if(!active||!playing)return
    const elapsed=(now-started)/1000
    const reference=hasVideo?movie:hasVoice?voice:null
    if(reference&&(loading.has(reference)||reference.seeking)){
      // Some engines expose a new source's zero time before loadedmetadata.
      // Hold the old playhead until the selected track has accepted its seek.
      started=now-t*1000
    }else if(reference&&!reference.paused&&reference.readyState>=2&&!reference.ended){
      t=reference.currentTime
      started=now-t*1000
      if(hasVoice&&hasVideo&&!loading.has(voice)&&!voice.ended&&Math.abs(voice.currentTime-t)>.2)voice.currentTime=t
    } else t=elapsed
    if(t>=duration-.012){
      t=duration;paint(true);pause();return
    }
    if(now-lastPaint>32){paint();lastPaint=now}
    raf=requestAnimationFrame(tick)
  }
  function loadTrack(m,url,isMovie){
    loading.delete(m)
    m.onloadedmetadata=m.onerror=m.onended=null
    m.pause();m.removeAttribute('src');m.load()
    if(!url)return
    loading.add(m)
    const id=version
    m.onloadedmetadata=()=>{
      if(!active||version!==id)return
      if(isMovie && !source.duration&&Number.isFinite(m.duration)){
        duration=m.duration;seek.max=duration
      }
      if(t>0&&Math.abs(m.currentTime-t)>.03)m.currentTime=Math.min(t,m.duration)
      loading.delete(m)
    }
    m.onerror=()=>fallback(isMovie,id)
    m.onended=()=>{
      if(!active||version!==id)return
      if(isMovie||(!hasVideo&&Math.abs(duration-m.duration)<.3)){
        t=duration;paint(true);pause()
      }else if(!isMovie)started=performance.now()-t*1000
    }
    m.src=url
    m.preload='auto'
    m.load()
  }
  function fallback(isMovie,id){
    if(!active||version!==id||!(isMovie?hasVideo:hasVoice))return
    loading.delete(isMovie?movie:voice)
    if(isMovie){
      hasVideo=false;film.hidden=false;movie.hidden=true
      notice(text('videoError'))
    }else{
      hasVoice=false;showCC=true
      notice(text('voiceError'))
    }
    started=performance.now()-t*1000
    setSound();playerIcon();paint(true)
  }
  function stepMedia(){
    const id=version
    // An inbound project link may open before the browser allows audio.
    // Keep the track available for the visitor's first press of Play.
    function blocked(error,isMovie){
      if(error.name==='NotAllowedError'){
        if(active&&id===version&&playing)pause()
      }else if(error.name!=='AbortError')fallback(isMovie,id)
    }
    if(hasVoice){
      meter??=sound.meter(voice)
      voice.play().catch(e=>blocked(e,false))
    }
    if(hasVideo)movie.play().catch(e=>blocked(e,true))
  }
  function play(){
    if(!active||playing||(gold&&!hasVoice))return
    if(t>=duration-.02)seekTo(0)
    playing=true
    started=performance.now()-t*1000
    avatar.setSpeaking(intro)
    stepMedia()
    playerIcon()
    raf=requestAnimationFrame(tick)
  }
  function pause(){
    playing=false
    cancelAnimationFrame(raf)
    movie.pause();voice.pause()
    sound.score.stop()
    avatar.setSpeaking(false)
    avatar.setEnergy(null);energy=0
    playerIcon()
  }
  function seekTo(value){
    sound.score.stop()
    t=Math.min(duration,Math.max(0,value))
    if(hasVideo&&movie.readyState>=1)movie.currentTime=t
    if(hasVoice&&voice.readyState>=1)voice.currentTime=Math.min(t,voice.duration)
    started=performance.now()-t*1000
    paint(true);playerIcon()
  }
  function setLanguage(reset=false){
    if(!active)return
    const running=playing
    pause()
    version++
    const item=intro?welcome:films[index]
    const previous=source
    source=trackFor(intro?'suren':index,lang())
    cues=source.cues||item.cues[lang()]
    duration=source.duration??item.duration
    hasVideo=!!source.video && !intro
    excerpt?.close()
    excerpt=!intro&&!hasVideo&&!item.custom&&item.id==='video'?createExcerpt(()=>paint(true)):null
    reel=null;frameKey=''
    const clip=!intro&&!hasVideo&&recordingFor(item,lang())
    if(clip){
      const image=new Image(),id=version
      image.onload=()=>{
        if(!active||version!==id)return
        reel=image
        sound.score.stop()
        paint(true)
      }
      image.src=clip
    }
    hasVoice=!!source.voice
    if(reset)t=0;else t=Math.min(translateTime(t,previous,source),duration)
    loadTrack(movie,hasVideo?source.video:null,true);loadTrack(voice,source.voice,false)
    setSound()
    seek.max=duration
    movie.hidden=!hasVideo;film.hidden=hasVideo
    if(!intro&&!gold){
      name.firstElementChild.textContent=String(index+1).padStart(2,'0')+'   /   '+item.title
      el('benefit').textContent=benefitFor(item,lang())
      name.style.setProperty('--accent',item.color)
      for(const [key,delta] of [['prevProject',-1],['nextProject',1]]){
        const next=films[(index+delta+films.length)%films.length]
        el(key).title=text(key)+' · '+next.title
        el(key).setAttribute('aria-label',el(key).title)
      }
    }
    el('room').style.setProperty('--track',intro?'#9adcff':item.color)
    el('toRack').hidden=intro
    el('results').hidden=intro||gold
    if(!intro)updateResults(item)
    playerIcon();paint(true)
    if(running)play()
  }
  function layout(box,repaint=true){
    const wrap=el('room')
    mobile=document.body.classList.contains('phone')
    if(repaint&&active&&!gold)displayCaption(true)
    const m=Math.min(1,box.w/1040)
    // Keep the 1440 × 900 drawing coordinates, rasterize only the pixels
    // that a phone can show and redraw paused frames on rotation.
    if(!intro){
      const pixels=Math.max(box.w/8,box.h/5)*(window.devicePixelRatio||1)
      const unit=document.body.classList.contains('phone')?Math.min(180,Math.max(100,Math.ceil(pixels))):180
      if(film.width!==unit*8){
        film.width=unit*8;film.height=unit*5
        ctx.setTransform(unit/180,0,0,unit/180,0,0)
        if(repaint&&active)paint(true)
      }
    }
    for(const [k,v] of Object.entries({mx:box.x,my:box.y,mw:box.w,mh:box.h,cap:Math.max(13,19*m)})){
      wrap.style.setProperty('--'+k,v+'px')
    }
  }
  function showMap(){
    // The diagram and the film share a playhead, including pauses and language changes.
    if(!active||intro||films[index].id!=='ecosystem'||films[index].custom)return
    const header=el('ecosystem').querySelector('.eco-index')
    if(!el('ecoPlay')){
      const button=document.createElement('button')
      button.className='round';button.id='ecoPlay';button.onclick=toggle;header.append(button)
    }
    gold=true
    if(!el('mapDiscuss')){
      const action=document.createElement('button')
      action.id='mapDiscuss'
      el('legend').append(action)
    }
    updateResults(films[index])
    if(document.activeElement===document.body)el('ecoPlay').focus({preventScroll:true})
    name.hidden=caption.hidden=cinema.hidden=controls.hidden=true
    el('game').hidden=false
    sound.score.stop()
    playerIcon()
  }
  function open(which,box,delay){
    close();active=true;intro=which==='intro';gold=false;index=intro?0:which
    reading.scrollTop=0
    notes.setAttribute('aria-expanded','false')
    cinema.hidden=intro;el('game').hidden=!intro
    name.hidden=intro;bio.hidden=!intro;controls.hidden=false
    layout(box,false);setLanguage(true)
    document.body.classList.add('entering')
    animation=window.setTimeout(()=>{
      document.body.classList.remove('entering')
      if(active&&!document.hidden)play()
      else if(active)visibilityPause=true
    },Math.min(690,delay*.75))
  }
  function close(){
    window.clearTimeout(animation);document.body.classList.remove('entering')
    if(!active)return
    pause();active=false;version++;reel=null
    excerpt?.close();excerpt=null
    visibilityPause=false
    loadTrack(movie,null,true);loadTrack(voice,null,false)
    bio.hidden=name.hidden=caption.hidden=cinema.hidden=controls.hidden=true;el('game').hidden=false
  }
  function toggle(){playing?pause():play()}
  controls.addEventListener('click',event=>{
    const key=event.target.closest('button,a')
    if(!key||intro||!active)return
    sound.play('deckKey')
    if(reduced.matches||document.body.classList.contains('paused'))return
    key.animate([{transform:'translateY(2px)',filter:'brightness(.84)'},{transform:'none',filter:'brightness(1)'}],
      {duration:145,easing:'cubic-bezier(.3,0,.2,1)'})
  },true)
  el('play').onclick=toggle
  notes.onclick=()=>{
    notes.setAttribute('aria-expanded',String(notes.getAttribute('aria-expanded')!=='true'))
    reading.scrollTop=0
  }
  document.fonts?.addEventListener('loadingdone',()=>{if(active&&mobile&&!gold)displayCaption(true)})
  el('cc').onclick=()=>{showCC=!showCC;reading.scrollTop=0;playerIcon();paint(true)}
  el('toRack').onclick=toRack
  seek.oninput=()=>seekTo(+seek.value)
  cinema.onclick=toggle
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){visibilityPause=playing;if(playing)pause()}
    else if(active&&visibilityPause){visibilityPause=false;play()}
  })
  return {open,showMap,close,layout,toggle,setLanguage,setSound,skip:d=>seekTo(t+d),get active(){return active}}
}
