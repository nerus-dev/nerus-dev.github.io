import { scorePlayer } from './score.js'
import { createMusic } from './music.js'

export function createSound(initialVolume, initialMute, onChange) {
  let ctx, out, noise, room, teaBus, voice, level=initialVolume, muted=initialMute, interval
  const score=scorePlayer(()=>({ctx,out}))
  let music, scene='desk'
  function setScene(view){
    scene=view
    const airLevel=view==='tea' ? .17 : view==='desk' ? 0 : .055
    if(room)room.gain.setTargetAtTime(airLevel,ctx.currentTime,view==='tea' ? .8 : .05)
    if(music)music.select(muted?'off':view)
  }
  function unlock(changingScene=false){
    if(!window.AudioContext) return
    if(!ctx){
      ctx=new AudioContext()
      out=ctx.createGain()
      out.gain.value=muted?0:level
      out.connect(ctx.destination)
      noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
      const a=noise.getChannelData(0)
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
      const air=ctx.createBufferSource()
      air.buffer=noise;air.loop=true
      const lp=ctx.createBiquadFilter()
      lp.frequency.value=330;lp.Q.value=.44
      room=ctx.createGain()
      room.gain.value=0
      air.connect(lp).connect(room).connect(out);air.start()
      const lfo=ctx.createOscillator(), lfoLevel=ctx.createGain()
      lfo.frequency.value=.078; lfoLevel.gain.value=74
      lfo.connect(lfoLevel).connect(lp.frequency);lfo.start()
      music=createMusic(ctx,out)
      if(changingScene){
        // The tap is heading straight into narration, the game or tea.
        // Keep audio unlocked, but don't fetch the desk track on pointerdown.
        setTimeout(()=>{if(scene==='desk')setScene(scene)},350)
      }else setScene(scene)
      onChange?.(level,muted)
    }
    if((ctx.state==='suspended'||ctx.state==='interrupted')&&!document.hidden)ctx.resume().catch(()=>{})
  }
  function tone(hz,duration,volume,type='sine',delay=0,end=hz,pan=0,attack=.005,bus=out) {
    if(!ctx||muted||!level)return
    const now=ctx.currentTime+delay
    const sound=ctx.createOscillator(), g=ctx.createGain()
    sound.type=type;sound.frequency.setValueAtTime(hz,now)
    sound.frequency.exponentialRampToValueAtTime(end,now+duration)
    g.gain.setValueAtTime(.00001,now);g.gain.exponentialRampToValueAtTime(volume,now+attack)
    g.gain.exponentialRampToValueAtTime(.00001,now+duration)
    const stereo=ctx.createStereoPanner()
    stereo.pan.value=pan
    sound.connect(g).connect(stereo).connect(bus)
    sound.start(now);sound.stop(now+duration+.01)
  }
  function touchNoise(hz,duration,volume,delay=0,pan=0,end=hz){
    if(!ctx||muted||!level)return
    const now=ctx.currentTime+delay,source=ctx.createBufferSource()
    source.buffer=noise
    const filter=ctx.createBiquadFilter(),g=ctx.createGain(),stereo=ctx.createStereoPanner()
    filter.type='bandpass';filter.frequency.setValueAtTime(hz,now)
    filter.frequency.exponentialRampToValueAtTime(end,now+duration)
    stereo.pan.value=pan;filter.Q.value=1.15
    g.gain.setValueAtTime(.00001,now)
    g.gain.exponentialRampToValueAtTime(volume,now+Math.min(.01,duration*.2))
    g.gain.exponentialRampToValueAtTime(.00001,now+duration)
    source.connect(filter).connect(g).connect(stereo).connect(out)
    source.start(now,Math.random());source.stop(now+duration+.015)
  }
  function play(name){
    if(!ctx||muted||!level)return
    switch(name){
      case 'deckKey':
        // The latch seats, then a spring returns against a felt stop.
        touchNoise(3400,.019,.25,0,0,1850)
        tone(270,.056,.105,'triangle',.003,112,0,.001)
        touchNoise(890,.045,.24,.006,0,530)
        touchNoise(2850,.022,.13,.066,0,1440)
        tone(202,.036,.045,'sine',.068,116,0,.001)
        break
      case 'tape':
        touchNoise(4100,.075,.49,0,.3)
        tone(320,.115,.22,'triangle',.01,84,.3)
        touchNoise(750,.18,.52,.067,.38)
        touchNoise(3200,.11,.4,.142,.21)
        tone(118,.21,.27,'sine',.126,59,.16)
        touchNoise(480,.67,.13,.185,.14,1850)
        break
      case 'eject':
        touchNoise(920,.14,.44,.03,.23);touchNoise(3250,.13,.33,.09,.23)
        tone(195,.24,.14,'sine',.08,90,.14);break
      case 'turn':
        touchNoise(5980,.13,.12,.01,-.2,1800)
        touchNoise(1200,.45,.28,.084,.06,4100)
        touchNoise(830,.19,.19,.26,.24,290)
        break
      case 'drawer':
        touchNoise(1450,.12,.24,0,-.31)
        touchNoise(344,.8,.34,.08,-.24,970)
        tone(127,.2,.18,'sine',.59,69,-.32)
        break
      case 'wave':
        tone(590,.18,.12,'sine',0,950,-.2)
        tone(775,.29,.11,'sine',.125,1320,-.1)
        tone(1075,.26,.055,'sine',.29,880,-.1)
        break
      case 'jump':tone(351,.17,.145,'triangle',0,796);tone(699,.16,.042,'triangle',.058,1070);break
      case 'hit':touchNoise(230,.25,.55);tone(280,.42,.2,'triangle',0,57);break
      case 'record':[523,659,784,1046].forEach((n,i)=>tone(n,.26,.114,'triangle',i*.075));break
      case 'lamp':touchNoise(3600,.063,.34,0,-.54);tone(435,.1,.12,'triangle',.014,137,-.55);break
      case 'gold':play('tape');[330,493.9,659,987.8].forEach((n,i)=>tone(n,1.82,.078,'sine',.14+i*.097,n-.9,i*.23-.35,.045));break
      case 'tea':tone(1275,.9,.065,'sine',0,1275,.28);tone(2440,.7,.035,'sine',.015,2440,.4);break
      case 'holo':tone(186,.74,.14,'sine',0,495,-.35,.04);tone(700,.66,.045,'sine',.11,879,-.29,.12);break
      case 'tick':touchNoise(6250,.025,.088);break
      case 'node':tone(530,.38,.079,'sine',0,522);tone(787,.5,.052,'sine',.035,787);break
      default:touchNoise(3200,.05,.32);tone(257,.092,.15,'triangle',.016,136);touchNoise(930,.07,.17,.053)
    }
  }
  function quiet(enabled){
    clearInterval(interval)
    if(!ctx)return
    if(!enabled){
      if(teaBus){
        teaBus.gain.setTargetAtTime(0,ctx.currentTime,.018)
        voice.forEach(n=>n.stop(ctx.currentTime+.12))
        voice=null
        teaBus=null
      }
      return
    }
    // Fade the tea chords and their delayed notes together on return to the desk.
    teaBus=ctx.createGain()
    teaBus.connect(out)
    const melody=ctx.createGain()
    voice=[]; melody.gain.value=.0001
    melody.gain.setTargetAtTime(.013,ctx.currentTime,1.1);melody.connect(teaBus)
    for(const f of [98,146.83,195.86,220.02,293.64]){
      const o=ctx.createOscillator();o.frequency.value=f;o.connect(melody);o.start();voice.push(o)
    }
    let beat=0
    const phrase=[392,587.33,0,440,493.88,329.63,0,293.66,392,0,493.88,783.99,0,659.25,587.33,0]
    interval=setInterval(()=>{
      if(document.hidden)return
      const p=phrase[beat++%phrase.length]
      if(!p)return
      tone(p,3,.075,'sine',0,p-.7,Math.sin(beat)*.33,.022,teaBus)
      tone(p*2,1.3,.008,'sine',.005,p*2,.22,.005,teaBus)
      tone(p,2.1,.019,'sine',.37,p,.48,.08,teaBus)
    },850)
  }
  function update(value,flag){
    level=Math.max(0,Math.min(1,value))
    muted=Boolean(flag)||level===0
    if(ctx)out.gain.setTargetAtTime(muted?0:level,ctx.currentTime,.022)
    setScene(scene)
    onChange?.(level,muted)
  }
  function meter(element){
    if(!ctx)return null
    try{
      const input=ctx.createMediaElementSource(element)
      const analyser=ctx.createAnalyser()
      analyser.fftSize=1024
      input.connect(analyser).connect(ctx.destination)
      const samples=new Float32Array(analyser.fftSize)
      return ()=>{
        analyser.getFloatTimeDomainData(samples)
        let sum=0
        for(let i=0;i<samples.length;i++)sum+=samples[i]*samples[i]
        return Math.min(1,Math.sqrt(sum/samples.length)*6.4/Math.max(.08,level))
      }
    }catch{return null}
  }
  document.addEventListener('visibilitychange',()=>{
    if(ctx) (document.hidden?ctx.suspend():ctx.resume()).catch(()=>{})
  })
  function toggle(){
    const audible=Boolean(ctx)&&!muted
    unlock()
    update(level||.45,audible)
    if(!muted)play('button')
  }
  return {play,unlock,quiet,meter,score,setScene,toggle,get started(){return Boolean(ctx)},
    get volume(){return level},get muted(){return muted},set:v=>update(v,false)}
}
