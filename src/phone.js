import { createSill } from './sill.js'
import { languages } from './words.js'
import { benefitFor } from './catalog.js'

// Match handsets in both orientations. Narrow mouse-only windows retain desktop controls.
export const handset=matchMedia('(pointer:coarse) and (max-width:700px), (pointer:coarse) and (max-height:560px) and (max-width:1040px)')
const $=id=>document.getElementById(id)
export function createPhone({store,sound,films,tapes,getLang,t,resize}){
  const sheet=$('phoneSheet'),items=$('sheetItems'),volume=$('phoneVolume')
  const switches=[...$('console').querySelectorAll('[data-lang]')],dial=$('dial')
  const size=$('largeText')
  let big=store.get('largeText',false)===true,sill
  function scale(){
    document.body.classList.toggle('phone',handset.matches)
    document.body.classList.toggle('largeText',handset.matches&&big)
    size.hidden=!handset.matches
    size.setAttribute('aria-pressed',String(big))
    $('languages').firstElementChild.hidden=!handset.matches
    for(const flag of $('languages').querySelectorAll('.flag'))flag.hidden=!handset.matches
    $('langShield').hidden=!handset.matches||$('languages').hidden
  }
  scale()
  size.onclick=()=>{
    big=!big;store.set('largeText',big)
    scale();resize()
  }
  function level(v){
    $('level').value=Math.round(v*100)
    volume.querySelector('output').value=Math.round(v*100)+'%'
    $('level').style.setProperty('--level',v*100+'%')
  }
  $('level').oninput=()=>sound.set(Number($('level').value)/100)
  function labels(){
    const mobile=handset.matches
    const compact=document.body.classList.contains('portrait')
      ?innerHeight<(big?920:746)||innerWidth<355
      :innerHeight<(big?472:385)||innerWidth<760
    $('reading').classList.toggle('compact',mobile&&compact)
    $('brand').querySelector('small').textContent=t(mobile?'savings':'motto')
    $('reach').lastElementChild.textContent=t(mobile&&document.body.dataset.view==='desk'?'messageMe':'reachShort')
    $('mute').dataset.caption=t('audioName')
    $('langMenu').dataset.caption=t('language')
    $('sheetTitle').textContent=t(document.body.dataset.view==='rack'?'rack':'audio')
    if($('tapes').parentElement===items){
      tapes.forEach((tape,i)=>{
        const label=tape.querySelector('.spine-copy')
        label.lastElementChild.textContent=benefitFor(films[i],getLang())
      })
    }
  }
  function show(view){
    labels()
    const on=handset.matches,desk=on&&view==='desk'
    $('phoneScore').hidden=$('phoneJump').hidden=!on||view!=='game'
    $('reading').scrollTop=0
    if(desk&&$('reach').parentElement!==$('guide')){
      $('guide').append($('mute'),$('reach'))
    }else if(!desk&&$('reach').parentElement===$('guide')){
      $('right').insertBefore($('reach'),size)
      $('right').insertBefore($('mute'),$('fullscreen'))
    }
    if(items.contains($('tapes'))&&(!on||view!=='rack')){
      $('library').insertBefore($('tapes'),$('plaque'))
      for(const tape of tapes)tape.querySelector('.spine-copy').remove()
    }
    if(volume.contains(dial)&&(!on||view!=='audio')){
      for(const b of switches){
        b.querySelector('span').remove()
        $('console').insertBefore(b,$('openConsole'))
      }
      $('console').insertBefore(dial,$('openConsole'))
    }
    sheet.hidden=!on||!['rack','audio'].includes(view)
    if(sheet.hidden)return
    volume.hidden=view!=='audio'
    if(view==='rack'&&!items.contains($('tapes'))){
      items.append($('tapes'))
      tapes.forEach((tape,i)=>{
        const label=document.createElement('span')
        label.className='spine-copy'
        label.innerHTML='<b></b><span></span>'
        label.firstElementChild.textContent=films[i].title
        tape.style.setProperty('--stripe',films[i].color)
        if(!films[i].custom){
          const print=$('cassette').querySelectorAll('.jacket i')[i]
          tape.style.setProperty('--print-pos',print.style.backgroundPosition)
          tape.dataset.cover=print.className
        }
        tape.dataset.number=String(i+1).padStart(2,'0')
        tape.append(label)
      })
      sheet.scrollTop=0
    }
    if(view==='audio'&&!volume.contains(dial)){
      for(const b of switches){
        const name=document.createElement('span')
        name.textContent=languages[b.dataset.lang]
        b.append(name);items.append(b)
      }
      volume.prepend(dial);level(sound.volume)
      sheet.scrollTop=0
    }
    labels()
  }
  function menu(spots,close){
    const list=$('pointers')
    const actions=new Map(spots.map(([id,,action])=>[id,action]))
    function target(id,key,parent){
      const button=document.createElement('button')
      button.type='button'
      button.dataset.target=id
      button.setAttribute('aria-label',t(key))
      button.onclick=()=>{close();actions.get(id)()}
      parent.append(button)
      return button
    }
    const scene=document.createElement('div')
    scene.className='sill'
    list.append(scene)
    sill=createSill(scene)
    for(const [id,label] of [['lamp','lamp'],['tea','tea'],['drawer','friend']]){
      const button=target(id,label,scene)
      if(id==='lamp')button.setAttribute('aria-pressed',$('lamp').getAttribute('aria-pressed'))
    }
    for(const [id,label] of [['projector','about'],['journal','services'],['library','rack'],['monitor','gameName']]){
      const button=target(id,label,list)
      button.innerHTML='<i aria-hidden="true"></i><span></span><svg viewBox="0 0 42 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1 8h38M31 1l8 7-8 7"/></svg>'
      button.querySelector('span').textContent=t(label)
    }
    list.scrollTop=0
  }
  function clearMenu(){sill?.destroy();sill=null}
  return {scale,show,labels,level,menu,clearMenu,pauseMenu:paused=>sill?.pause(paused)}
}
