// Original, quiet 80 BPM sketches. A 6-second caption spans two bars.
const scores = [
  [38,[0,3,5,-2],[0,7,12,15,10,7,3,7],'triangle',2],
  [45,[0,5,3,-2],[12,19,24,15,19,10,7,14],'sine',3],
  [41,[0,7,9,5],[12,16,19,24,21,16,14,19],'sine',4],
  [43,[0,5,9,7],[7,14,16,19,24,21,16,14],'sine',5],
  [36,[0,5,2,7],[12,7,16,19,12,14,7,4],'triangle',6],
  [40,[0,3,10,5],[12,19,15,24,12,10,19,7],'triangle',2],
  [42,[0,5,7,2],[12,16,19,21,28,24,19,14],'sine',3],
  [38,[0,5,7,0],[7,12,16,19,21,19,24,26],'triangle',4]
]
const pitch=step=>440*2**((step-69)/12)

export function scorePlayer(getAudio) {
  let group,beat=-1,previous=-1
  function stop(){
    if(group){
      const old=group,ctx=old.context
      old.gain.setTargetAtTime(0,ctx.currentTime,.022)
      setTimeout(()=>old.disconnect(),165)
      group=null
    }
    beat=-1;previous=-1
  }
  function frame(i,time,speech){
    const audio=getAudio()
    if(!audio.ctx||!scores[i])return
    const {ctx,out}=audio
    const n=Math.floor(time/.375)
    if(previous===i&&n===beat)return
    if(previous!==i||Math.abs(n-beat)>2)stop()
    const fresh=!group
    if(!group){
      group=ctx.createGain()
      group.gain.value=speech?.32:.83
      group.connect(out)
    }
    beat=n;previous=i
    const [key,progress,pick,timbre,stride]=scores[i]
    const root=key+progress[Math.floor(n/16)%4]
    const slot=n%16
    const now=ctx.currentTime
    function note(offset,life,gain,attack,type='sine',pan=0,delay=0){
      const g=ctx.createGain(),tone=ctx.createOscillator(),stereo=ctx.createStereoPanner()
      tone.type=type
      const start=now+delay
      tone.frequency.value=pitch(root+offset)
      g.gain.setValueAtTime(.00001,start)
      g.gain.exponentialRampToValueAtTime(gain,start+attack)
      g.gain.exponentialRampToValueAtTime(.00001,start+life)
      stereo.pan.value=pan
      tone.connect(g).connect(stereo).connect(group)
      tone.start(start);tone.stop(start+life+.02)
    }
    if(fresh||slot===0||slot===8){
      note(0,3.6,.073,.22)
      note(7,3.3,.029,.35,'sine',-.29)
      note(14,3.8,.017,.48,'sine',.24)
    }
    if(slot%stride===0||slot===11){
      const semitone=pick[(Math.floor(n/stride)+i)%pick.length]
      const pan=Math.sin(n*1.3)*.33
      note(semitone,1.6,.048,.014,timbre,pan)
      note(semitone+12,1.48,.008,.021,'sine',-pan,.015)
      note(semitone,1.23,.012,.067,'sine',-pan,.282)
    }
    if([0,5,6].includes(i)&&n%4===0)note(-5,.37,.074,.022)
  }
  return {frame,stop}
}
