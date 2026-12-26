import { createHologram } from './hologram.js'
import { portraitSource } from '../assets/avatar/studio.js'

const stand=document.getElementById('projection')
if(stand && !navigator.connection?.saveData){
  portraitSource.url='/assets/avatar/portrait-v16.json'
  const portrait=createHologram(stand,true)
  const quiet=matchMedia('(prefers-reduced-motion: reduce)')
  const sync=()=>portrait.setPaused(document.hidden||quiet.matches)
  sync()
  document.addEventListener('visibilitychange',sync)
  quiet.addEventListener('change',sync)
}
