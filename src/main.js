import { createCamera, clamp } from './camera.js'
import { createWeather } from './weather.js'
import { createWasher } from './washer.js'
import { createRunner } from './runner.js'
import { createHologram } from './hologram.js'
import { createSound } from './sound.js'
import { createPlayer } from './playback.js'
import { icon } from './icons.js'
import { languages, lookup, locIndex } from './words.js'
import { services,studioTitle,studioDescription } from './services.js'
import { profile } from './content.js'
import { library as films, benefitFor } from './catalog.js'
import { teaCloseup } from './tea.js'
import { createPhone,handset } from './phone.js'
import { createDrum } from './drum.js'
import { spine } from './prototypes.js'

const $=id=>document.getElementById(id)
const all=selector=>[...document.querySelectorAll(selector)]
const store={
  get(k,other){try{const v=localStorage.getItem('winter.'+k);return v===null?other:JSON.parse(v)}catch{return other}},
  set(k,v){try{localStorage.setItem('winter.'+k,JSON.stringify(v))}catch{}}
}
const entryParams=new URLSearchParams(location.search)
const entryLang=entryParams.get('lang')
let lang=Object.hasOwn(languages,entryLang)?entryLang:store.get('lang','ru')
if(!Object.hasOwn(languages,lang))lang='ru'
let tr=lookup(lang), active='desk', selected=-1, motion=store.get('motion',true)
let noteTimer, closeTimer, waveTimer, lastObject, book, ecosystem, focusTimer
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const world=$('world'), drawer=$('drawer'), pointers=$('pointers')
// The camera needs the handset photograph's dimensions on its first frame.
document.body.classList.toggle('portrait',innerWidth<1.09*innerHeight)
document.body.classList.toggle('phone',handset.matches)
const weather=createWeather($('weather'))
const quiet=teaCloseup($('quiet'))
const camera=createCamera(world,resize)
const washer=createWasher($('windowCrew'),()=>lang)
weather.layout(camera.portrait)
const saved=store.get('level',.46)
const sound=createSound(Number.isFinite(saved)?clamp(saved,0,1):.46,store.get('muted',false),updateSound)
const runner=createRunner($('runner'),{lang,sound:sound.play,describeGame(mode,points){
  $('phoneJump').textContent=tr(mode==='hit'?'restart':mode==='ready'?'games':'jump')
  $('phoneScore').textContent=points
}})
if(profile.avatar)$('avatar').dataset.avatarSrc=profile.avatar
const avatar=createHologram($('avatar'),handset.matches)
const player=createPlayer({lang:()=>lang,sound,avatar,notice,toRack:()=>enter('rack'),
  toMap:()=>enter('eco'),discuss:title=>enter('book',6,title)})
const tapeEdges=[174,327,481,630,779,931,1081,1231,1380]
for(let i=0;i<films.length;i++){
  const tape=document.createElement('button')
  const base=tapeEdges.length-1,scale=base/films.length
  const width=(tapeEdges[base]-tapeEdges[0])/films.length
  const left=tapeEdges[i],w=tapeEdges[i+1]-left
  tape.className='tape'
  tape.dataset.index=i
  if(films[i].prototype){
    tape.style.left=(tapeEdges[0]+i*width)/15.36+'%'
    tape.style.width=width/15.36+'%'
    tape.classList.add('specialEdition')
    tape.innerHTML=spine(films[i],i)
  }else{
    tape.style.left=(tapeEdges[0]+(left-tapeEdges[0])*scale)/15.36+'%'
    tape.style.width=w*scale/15.36+'%'
    tape.style.setProperty('--bgW',153600/w+'%')
    tape.style.setProperty('--bgX',left/(1536-w)*100+'%')
  }
  if(films[i].id==='ecosystem'&&!films[i].custom){
    tape.classList.add('gilded')
  }else if(!films[i].prototype&&(films[i].custom || i>=5)){
    const label=document.createElement('span')
    label.className='printed-title'
    const ns='http://www.w3.org/2000/svg'
    const paper=document.createElementNS(ns,'svg'),ink=document.createElementNS(ns,'text')
    paper.setAttribute('viewBox','0 0 130 362')
    paper.setAttribute('preserveAspectRatio','none')
    paper.style.cssText='width:100%;height:100%;writing-mode:horizontal-tb'
    ink.setAttribute('transform','translate(65 181) rotate(90)')
    ink.setAttribute('text-anchor','middle')
    ink.setAttribute('y','20')
    ink.setAttribute('textLength','326')
    ink.setAttribute('lengthAdjust','spacingAndGlyphs')
    ink.style.cssText='font:900 58px Arial,sans-serif;fill:#eadcc5'
    ink.textContent=films[i].title
    paper.append(ink);label.append(paper)
    tape.style.setProperty('--ink',films[i].color)
    tape.append(label)
  }
  tape.addEventListener('click',()=>enter('film',i))
  $('tapes').append(tape)
}
const tapes=all('.tape')
for(const [id,delta] of [['prevProject',-1],['nextProject',1]]){
  $(id).onclick=()=>{
    if(active!=='film')return
    enter('film',(selected+delta+films.length)%films.length)
    $(id).focus({preventScroll:true})
  }
}
const drum=createDrum($('drum'),films,()=>lang,key=>tr(key),()=>sound.play('tick'),index=>enter('film',index))
$('deckProjects').onclick=()=>enter('rack')
$('deckServices').onclick=()=>enter('book')
const phone=createPhone({store,sound,films,tapes,getLang:()=>lang,t:key=>tr(key),resize:()=>camera.resize()})
phone.show(active)
handset.addEventListener('change',()=>{
  phone.scale();phone.show(active)
  showHints(!pointers.hidden)
  targets();camera.resize()
})
all('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon))
function notice(msg,duration=2050){
  clearTimeout(noteTimer)
  $('notice').classList.add('show');$('notice').textContent=msg
  noteTimer=setTimeout(()=>$('notice').classList.remove('show'),duration)
}
function aria(id,key){
  $(id).setAttribute('aria-label',tr(key))
  if(!$(id).closest('#world'))$(id).title=tr(key)
}
function updateClock(){
  $('time').querySelector('time').textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Yerevan',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format()
}
function updateSound(v,mute){
  phone.level(v)
  store.set('level',v);store.set('muted',mute)
  $('dial').style.setProperty('--angle',(v*276-138)+'deg')
  $('dial').setAttribute('aria-valuenow',Math.round(v*100))
  $('dial').setAttribute('aria-valuetext',Math.round(v*100)+'%')
  const audible=sound.started&&!mute
  $('mute').innerHTML=icon(audible?'sound':'mute')
  $('mute').setAttribute('aria-pressed',String(audible))
  aria('mute',audible?'silent':'sound')
  updateDetails()
  player.setSound()
}
function lampStatus(){
  const on=!document.body.classList.contains('night')
  $('lamp').setAttribute('aria-pressed',String(on))
  aria('lamp',on?'lightOff':'lightOn')
}
function toggleLight(){
  document.body.classList.add('has-night')
  document.body.classList.toggle('night')
  sound.play('lamp')
  lampStatus()
}
function updateDetails(){
  let output=''
  if(active==='rack')output=tr('choose')
  if(active==='audio')output=languages[lang]+'     ·     '+tr('volume')+'   '+Math.round(100*sound.volume)+' %'
  $('details').textContent=output;$('details').hidden=!output
}
function updateLocale(){
  document.documentElement.lang=lang
  tapes.forEach((tape,index)=>{
    const item=films[index]
    tape.setAttribute('aria-label',[String(index+1).padStart(2,'0'),item.title,benefitFor(item,lang)].filter(Boolean).join(' · '))
  })
  document.title=studioTitle[locIndex(lang)]
  if(location.protocol.startsWith('http'))$('aboutLink').href='/'+lang+'/about/'
  else $('aboutLink').removeAttribute('href')
  all('[data-text]').forEach(n=>n.textContent=tr(n.dataset.text))
  document.querySelector('meta[name=description]').content=studioDescription[locIndex(lang)]
  all('[data-label]').forEach(n=>n.setAttribute('aria-label',tr(n.dataset.label)))
  all('[data-lang]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.lang===lang)))
  $('langMenu').querySelector('span').textContent=lang.toUpperCase()
  washer.translate()
  phone.labels()
  drum.labels()
  if(handset.matches&&pointers.hidden)$('explore').querySelector('span').textContent=tr('menu')
  $('tea').setAttribute('aria-label',tr('break'))
  player.setLanguage();runner.setLang(lang)
  updateSound(sound.volume,sound.muted);lampStatus();updateMotion();updateFull();updateDetails()
  if(!pointers.hidden)showHints(true)
  if(active==='book')book?.render()
  if(active==='eco')ecosystem?.render()
}
function toggleMenu(on=$('languages').hidden){
  if(on!==$('languages').hidden)return
  $('languages').hidden=!on;$('langMenu').setAttribute('aria-expanded',String(on))
  $('langShield').hidden=!on||!handset.matches
  washer.menu(on||!pointers.hidden)
  if(handset.matches)syncScene()
}
function switchLanguage(next){
  if(!(next in languages))return
  sound.play('button')
  lang=next;store.set('lang',lang);tr=lookup(lang)
  toggleMenu(false);updateLocale()
  if(active==='audio'&&!handset.matches)notice(languages[lang],920)
}
function updateFull(){
  const ok=!!document.fullscreenEnabled
  $('fullscreen').hidden=!ok
  if(!ok)return
  const full=!!document.fullscreenElement
  $('fullscreen').innerHTML=icon(full?'small':'full')
  aria('fullscreen',full?'exitFull':'full')
}
function syncScene(){
  const covered=handset.matches&&(!pointers.hidden||!$('languages').hidden)
  const still=!motion||covered
  phone.pauseMenu(!motion||reduced.matches||!$('languages').hidden)
  runner.setPaused(active!=='game'&&(still||active!=='desk'))
  weather.pause(still||reduced.matches||!(handset.matches?['desk','profile','game','film','arad']:['desk','tea','profile','rack','arad','audio']).includes(active))
  avatar.setPaused(covered||(still&&active!=='profile')||!['desk','profile'].includes(active))
}
function updateMotion(){
  document.body.classList.toggle('paused',!motion)
  syncScene()
  camera.pause(!motion)
  updateWasher()
  $('motion').innerHTML=icon(motion?'pause':'play')
  aria('motion',motion?'autoMotion':'resumeMotion')
}
function updateWasher(){
  washer.layout(camera.portrait,camera.deskFrame,$('hud').getBoundingClientRect().bottom,handset.matches?0:$('time').getBoundingClientRect().bottom)
  const menu=handset.matches
  washer.menu(!$('languages').hidden||(menu&&!pointers.hidden))
  washer.state(active==='desk'&&(menu||pointers.hidden),motion&&!reduced.matches)
}
function resize(portrait,view,box){
  weather.layout(portrait)
  phone.labels()
  updateWasher()
  if(player.active)player.layout(box)
  if(!pointers.hidden)showHints(true)
  hideTip()
  if(view==='book')book?.resize()
  if(view==='eco')ecosystem?.render()
  if(view==='tea')quiet.resize(portrait)
}
function targets(){
  const map={desk:null,rack:'library',game:'monitor',film:'monitor',profile:'projector',audio:'console',arad:'drawer'}
  const coarse=getComputedStyle($('enlarge')).display!=='none'
  for(const node of all('#world > .object'))node.inert=active!=='desk'&&node.id!==map[active]
  $('tapes').inert=active==='desk' && coarse
  $('plaque').disabled=active==='rack'||(coarse&&active==='desk')
  for(const node of all('#console [data-lang],#sheetItems [data-lang],#dial'))node.inert=active==='desk'&&coarse
  $('projector').disabled=active==='profile'
  $('game').setAttribute('aria-label',tr(active==='game'?'jump':'games'))
}
function enter(view,index=-1,project){
  const prev=active
  const switching=prev==='film'&&view==='film'
  if(prev==='desk'&&view!=='desk')lastObject=document.activeElement
  clearTimeout(focusTimer);clearTimeout(closeTimer);clearTimeout(waveTimer)
  if(prev==='arad')drawer.classList.remove('awake')
  if(prev==='tea'){sound.quiet(false);quiet.close()}
  if(prev==='film')tapes[selected]?.classList.remove('active')
  if(prev==='profile')avatar.setFocused(false)
  if(prev==='game')runner.setFocused(false)
  if(prev==='book'){book?.close();$('notebook').hidden=true}
  if(prev==='eco'){player.close();ecosystem?.close();$('ecosystem').hidden=true}
  if((prev==='film'&&view!=='eco'&&!switching)||prev==='profile'){player.close();sound.play('eject')}
  active=view;selected=index
  if(view==='film'&&handset.matches)drum.select(index)
  sound.setScene(view)
  const base=view==='desk'
  hideTip();toggleMenu(false);showHints(false)
  $('notice').classList.remove('show')
  document.body.dataset.view=view
  if(handset.matches)weather.layout(camera.portrait)
  if(view==='arad'||view==='tea')document.body.classList.add('has-'+view)
  phone.show(view)
  $('brand').hidden=$('time').hidden=$('guide').hidden=!base
  $('back').hidden=base
  targets()
  const useKeyboard=document.activeElement?.matches(':focus-visible')
  if(!base&&useKeyboard&&!switching)$(view==='game'?'game':'back').focus({preventScroll:true})
  if(base&&useKeyboard&&lastObject instanceof HTMLElement)lastObject.focus({preventScroll:true})
  const transition=camera.go(view,switching?0:view==='arad'?790:view==='desk'?810:1030)
  switch(view){
    case 'game': sound.play('button');runner.setFocused(true);break
    case 'film':
      tapes[index].classList.add('active')
      if(!switching)sound.play('tape')
      player.open(index,transition.rect,transition.duration);break
    case 'profile':
      avatar.setFocused(true);sound.play('holo')
      player.open('intro',transition.rect,transition.duration);break
    case 'audio': case 'rack':
      sound.play('button')
      if(useKeyboard)focusTimer=setTimeout(()=>$(handset.matches?'sheetItems':view==='rack'?'tapes':'console').querySelector('button')?.focus({preventScroll:true}),transition.duration)
      break
    case 'tea':quiet.open(camera.portrait,!motion||reduced.matches);sound.play('tea');sound.quiet(true);break
    case 'arad':
      sound.play('drawer')
      drawer.classList.add('awake')
      waveTimer=setTimeout(()=>sound.play('wave'),1450)
      closeTimer=setTimeout(()=>{
        drawer.classList.remove('awake');sound.play('drawer')
        closeTimer=setTimeout(()=>enter('desk'),775)
      },5240)
      break
    case 'book':openJournal(index===-1?0:index,project);sound.play('turn');break
    case 'eco':openSystem();sound.play('gold');break
    case 'desk':if(!['profile','film','arad'].includes(prev))sound.play('button');break
  }
  updateMotion();updateDetails()
}
async function openJournal(page,project){
  const mod=await import('./journal.js')
  if(active!=='book')return
  book??=mod.createJournal($('notebook'),()=>lang,sound)
  book.open(page,project)
}
async function openSystem(){
  const mod=await import('./ecosystem.js')
  if(active!=='eco')return
  ecosystem??=mod.createEcosystem($('ecosystem'),()=>lang,sound)
  ecosystem.open()
  player.showMap()
}
function showHints(on){
  phone.clearMenu()
  pointers.replaceChildren()
  pointers.hidden=!on
  world.inert=on&&handset.matches
  $('deck').inert=on
  syncScene()
  updateWasher()
  $('explore').setAttribute('aria-expanded',String(on))
  $('explore').querySelector('span').textContent=tr(handset.matches?(on?'close':'menu'):(on?'hideHelp':'help'))
  $('explore').querySelector('i').innerHTML=icon(on?'close':handset.matches?'menu':'hint')
  $('motion').hidden=!on||reduced.matches
  $('gain').hidden=!on||!handset.matches
  if(!on)return
  hideTip()
  const spots=[
    ['lamp','lamp',toggleLight,.12,.35],
    ['projector','profile',()=>enter('profile'),.30,.276],
    ['monitor','games',()=>enter('game'),.50,.42],
    ['library','rack',()=>enter('rack'),.72,.34],
    ['tea','tea',()=>enter('tea'),.89,.49],
    ['console','audio',()=>enter('audio'),.2,.66],
    ['journal','notebook',()=>enter('book'),.50,.73],
    ['deskCard','contacts',()=>enter('book','contact'),.80,.66],
    ['drawer','drawer',()=>enter('arad'),.15,.8],
    ['chair','card',()=>enter('book','contact'),.87,.79]
  ]
  if(handset.matches){
    phone.menu(spots,()=>showHints(false))
    syncScene()
    return
  }
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('aria-hidden','true');pointers.append(svg)
  const used=[]
  for(const [id,key,action,px,py] of spots){
    const node=document.createElement('button')
    node.type='button';node.textContent=tr(key)
    node.onclick=()=>{showHints(false);action()}
    let {x,y,w,h}=camera.rect(id)
    let xc=x+w/2,yc=y-45
    const compact=innerWidth<800||innerHeight<510
    if(camera.portrait){xc=innerWidth*px;yc=innerHeight*py}
    else if(compact){
      const pos={lamp:[.112,.285],projector:[.306,.195],monitor:[.5,.307],library:[.755,.245],tea:[.89,.49],console:[.205,.662],journal:[.503,.692],deskCard:[.795,.693],drawer:[.125,.881],chair:[.91,.847]}[id]
      xc=innerWidth*pos[0];yc=innerHeight*pos[1]
    }
    else if(['journal','console','deskCard'].includes(id))yc=y+h*.39
    else if(id==='drawer')yc=y+h*.23
    else if(id==='chair')yc=y+h*.1
    else if(id==='tea')yc=y-24
    else if(id==='lamp')yc+=10
    pointers.append(node)
    const hw=node.offsetWidth/2,hh=node.offsetHeight/2
    xc=clamp(xc,hw+6,innerWidth-hw-6);yc=clamp(yc,54,innerHeight-25)
    const conflicts=cy=>used.some(p=>Math.abs(xc-p.x)<p.hw+hw+5 && Math.abs(cy-p.y)<p.hh+hh+5)
    if(conflicts(yc)){
      const candidate=[1,-1,2,-2,3,-3,4,-4].map(d=>yc+d*(2*hh+6)).find(v=>v>52&&v<innerHeight-22&&!conflicts(v))
      if(candidate)yc=candidate
    }
    used.push({x:xc,y:yc,hw,hh});node.style.left=xc+'px';node.style.top=yc+'px'
    const endX=x+w*.5,endY=yc<y?y+6:yc>y+h?y+h-8:y+h*.5
    if(Math.hypot(xc-endX,yc-endY)>hh+9){
      const line=document.createElementNS(svg.namespaceURI,'path')
      line.setAttribute('d','M'+xc+' '+yc+' L'+endX+' '+endY)
      line.setAttribute('stroke','#fff2d080')
      line.setAttribute('fill','none');line.setAttribute('stroke-width','.9')
      const pin=document.createElementNS(svg.namespaceURI,'circle')
      pin.setAttribute('cx',endX);pin.setAttribute('cy',endY);pin.setAttribute('r',2.5)
      pin.setAttribute('fill','#ffe3ac');svg.append(line,pin)
    }
  }
}
function hideTip(){$('tip').hidden=true}
function tipFor(n){
  if(!pointers.hidden||!['desk','audio','rack'].includes(active)||!n)return
  const tip=$('tip'),rect=n.getBoundingClientRect()
  const tape=n.dataset.index!==undefined
  tip.textContent=tape?n.getAttribute('aria-label'):n.dataset.lang?languages[n.dataset.lang]:
    n.id==='dial'?tr('volume')+'  '+Math.round(sound.volume*100)+'%':
    n.id==='lamp'?tr(n.getAttribute('aria-pressed')==='true'?'lightOff':'lightOn'):
    n.id==='tea'?tr('break'):tr(n.dataset.hint)
  tip.style.setProperty('--tint',tape?films[n.dataset.index].color:'#ffe0a3')
  tip.hidden=false
  const w=tip.offsetWidth
  tip.style.left=clamp(rect.left+rect.width/2,w/2+12,innerWidth-w/2-12)+'px'
  tip.style.top=clamp(rect.top-(tape?25:14),tip.offsetHeight+9,innerHeight-14)+'px'
}
all('#world [data-hint],#world [data-lang],.tape').forEach(node=>{
  node.addEventListener('pointerenter',ev=>{if(ev.pointerType==='mouse')tipFor(node)})
  node.addEventListener('pointerleave',hideTip)
  node.addEventListener('focus',()=>{if(node.matches(':focus-visible'))tipFor(node)})
  node.addEventListener('blur',hideTip)
})
function setupKnob(){
  const dial=$('dial')
  let start=0,value=0,moved=false
  function change(v){
    sound.set(clamp(v,0,1));sound.play('tick')
    if(active==='desk')tipFor(dial)
  }
  dial.addEventListener('pointerdown',e=>{
    e.preventDefault();dial.setPointerCapture(e.pointerId)
    start=e.clientY-e.clientX;value=sound.volume;moved=false
  })
  dial.addEventListener('pointermove',e=>{
    if(!dial.hasPointerCapture(e.pointerId))return
    const d=start-e.clientY+e.clientX
    if(!moved&&Math.abs(d)<2)return
    moved=true;change(value+d/190)
  })
  dial.addEventListener('pointerup',e=>{
    if(!dial.hasPointerCapture(e.pointerId))return
    dial.releasePointerCapture(e.pointerId)
    if(!moved){
      const b=dial.getBoundingClientRect(),dx=e.clientX-b.left-b.width*.5,dy=e.clientY-b.top-b.height*.5
      if(Math.hypot(dx,dy)<b.width*.21)sound.toggle()
      else change(.5+Math.atan2(dx,-dy)*180/Math.PI/276)
    }
  })
  dial.addEventListener('wheel',e=>{e.preventDefault();sound.unlock();change(sound.volume-Math.sign(e.deltaY)*.04)},{passive:false})
  dial.addEventListener('keydown',e=>{
    const values={Home:0,End:1,ArrowLeft:sound.volume-.05,ArrowDown:sound.volume-.05,ArrowUp:sound.volume+.05,ArrowRight:sound.volume+.05}
    if(e.key in values){e.preventDefault();e.stopPropagation();change(values[e.key])}
    if(e.key==='Enter'||e.key===' '){e.preventDefault();sound.toggle()}
  })
}
function keys(e){
  if($('qrCard').open||$('showcase').open)return
  if(e.ctrlKey||e.metaKey||e.altKey)return
  if(e.target.closest('.request')){
    if(e.key==='Escape')e.target.blur()
    return
  }
  if(e.code==='KeyM'&&!e.target.matches('input,select,[role=slider]')){
    if(!e.repeat)sound.toggle()
    return
  }
  if(e.target===$('mute')&&(e.key===' '||e.key==='Enter'))return
  sound.unlock()
  if(e.key==='Escape'){
    if(!$('languages').hidden)toggleMenu(false)
    else if(!pointers.hidden)showHints(false)
    else if(active!=='desk')enter('desk')
    return
  }
  if(e.target.matches('input,select,[role=slider]'))return
  if(e.code==='KeyH'&&active==='desk')showHints(pointers.hidden)
  if(e.key===' '){
    if(active==='game' && (e.target===$('game')||!e.target.matches('button:focus-visible'))){
      e.preventDefault()
      if(!e.repeat)runner.jump()
    }
    else if(e.repeat)return
    else if(player.active&&!e.target.matches('button:focus-visible')){e.preventDefault();player.toggle()}
    else if(active==='desk'&&!e.target.matches('button')){e.preventDefault();enter('game')}
  }
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    const dir=e.key==='ArrowRight'?1:-1
    if(active==='book')book?.step(dir)
    else if(active==='eco')ecosystem?.step(dir)
    else if(player.active)player.skip(dir*5)
    else if(active==='rack'){
      const pos=tapes.indexOf(document.activeElement)
      tapes[(pos+dir+tapes.length)%tapes.length].focus({preventScroll:true})
    }
  }
}
document.addEventListener('keydown',keys)
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#mute'))sound.unlock(handset.matches&&!!e.target.closest('#projector,#game,#tea'))
  if(!e.target.closest('#locale'))toggleMenu(false)
  if(!pointers.hidden&&!e.target.closest('button,#pointers')&&!handset.matches)showHints(false)
},true)
// Some mobile browsers only allow the audio context to resume on touch release.
document.addEventListener('touchend',()=>{if(sound.started)sound.unlock()},{passive:true})
document.addEventListener('fullscreenchange',updateFull)
reduced.addEventListener('change',updateMotion)
$('fullscreen').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{$('fullscreen').hidden=true}
}
$('lamp').onclick=toggleLight
$('explore').onclick=()=>{sound.play('button');showHints(pointers.hidden)}
$('motion').onclick=()=>{motion=!motion;store.set('motion',motion);updateMotion()}
$('back').onclick=()=>enter('desk')
$('projector').onclick=()=>enter('profile')
$('game').onclick=()=>active==='game'?runner.jump():enter('game')
$('phoneJump').onclick=()=>{if(active==='game')runner.jump()}
$('drawer').onclick=()=>enter(active==='arad'?'desk':'arad')
$('tea').onclick=()=>enter('tea')
$('deskCard').onclick=$('reach').onclick=()=>{
  if(active==='book'&&book){
    toggleMenu(false)
    book.open('contact')
  }else enter('book','contact')
}
$('qrCard').onclick=e=>{
  if(e.target===$('qrCard')||e.target.closest('button'))$('qrCard').close()
}
$('journal').onclick=()=>enter('book')
$('chair').onclick=()=>enter('book','contact')
$('plaque').onclick=$('enlarge').onclick=()=>enter('rack')
$('openConsole').onclick=()=>enter('audio')
$('gain').onclick=()=>enter('audio')
$('console').addEventListener('click',e=>{if(e.target===$('console')&&active==='desk')enter('audio')})
$('mute').onclick=()=>sound.toggle()
$('langMenu').onclick=()=>toggleMenu()
$('langShield').onclick=$('closeLang').onclick=()=>{toggleMenu(false);$('langMenu').focus({preventScroll:true})}
all('[data-lang]').forEach(b=>b.onclick=()=>switchLanguage(b.dataset.lang))
setupKnob();updateClock();setInterval(updateClock,10000)
updateLocale();targets();showHints(false);window.addEventListener('resize',targets)
document.body.classList.add('ready')
const notebookPage=entryParams.get('notebook')
const service=entryParams.get('service')
const tapeIndex=films.findIndex(item=>item.id===entryParams.get('project'))
if(/^[1-8]$/.test(notebookPage)){
  const subject=notebookPage==='7'&&Object.hasOwn(services,service)?{service}:undefined
  enter('book',Number(notebookPage)-1,subject)
}else if(tapeIndex>=0)enter('film',tapeIndex)
else if(entryParams.get('view')==='profile')enter('profile')
else if(entryParams.get('view')==='rack')enter('rack')
