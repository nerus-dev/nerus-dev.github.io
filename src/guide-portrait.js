import { createHologram } from './hologram.js'
import { portraitSource } from '../assets/avatar/studio.js'

const stand=document.getElementById('projection')
if(stand && !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData){
  portraitSource.url='/assets/avatar/portrait-v16.json'
  const portrait=createHologram(stand,true)
  document.addEventListener('visibilitychange',()=>portrait.setPaused(document.hidden))
}
