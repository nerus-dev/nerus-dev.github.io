import { films,drawFilm } from './films.js'
import { mediaIds,media,replacements } from './content.js'
import { locIndex } from './words.js'
import { prototypes } from './prototypes.js'

const outcomes={
  carbonlab:['Выбрать услугу и связаться с мастером','Ընտրել ծառայությունն ու կապվել վարպետի հետ','Find a service and reach a mechanic'],
  ares:['Из сообщений Telegram в задачи Trello','Telegram-ի հաղորդագրությունից մինչև Trello-ի առաջադրանք','From Telegram messages to Trello tasks'],
  'mekstep-web':['От выбора курса до заявки','Դասընթացի ընտրությունից մինչև հայտ','From course search to enquiry'],
  'mekstep-lms':['Задания и прогресс в одном месте','Առաջադրանքներն ու առաջընթացը մեկ տեղում','Track assignments and progress in one place'],
  accounting:['Платежи и расходы в одной системе','Վճարներն ու ծախսերը մեկ համակարգում','Review payments and expenses together'],
  video:['Ka.Motiv · Меньше ручного монтажа','Ka.Motiv · Ավտոմատացված մոնտաժ','Ka.Motiv · Automate repeated editing tasks'],
  crm:['У каждой заявки есть ответственный','Յուրաքանչյուր հայտ ունի պատասխանատու','Give every lead an owner'],
  ecosystem:['От публикации до оплаты','Հրապարակումից մինչև վճարում','From a post to a payment']
}
export const benefitFor=(item,lang)=>item.custom?'':(item.benefits||outcomes[item.id])[locIndex(lang)]

// A changed slot must never present the former project's demonstration or narration.
export function catalogItem(index,overrides=replacements){
  const key=mediaIds[index], replacement=overrides[key]
  if(!replacement)return {...films[index],id:key,custom:false}
  const cues={}
  for(const lang of ['hy','ru','en']){
    const text=replacement[lang]?.description || replacement.title
    cues[lang]=replacement[lang]?.cues||[{at:0,text}]
  }
  return {id:key,custom:true,title:replacement.title,color:replacement.color||films[index].color,
    duration:replacement.duration||24,cues}
}
export const library=[...films.map((_,i)=>catalogItem(i)),...prototypes]
export function trackFor(index,lang){
  const item=library[index]
  if(item?.prototype)return {duration:item.duration,cues:item.cues[lang]}
  const key=index==='suren'?'suren':item?.id
  return replacements[key]?.[lang] || (replacements[key]?{}:media[key]?.[lang]) || {}
}
export function paintProject(ctx,index,time,lang,track) {
  const item=library[index]
  if(!item.custom&&!item.prototype){drawFilm(ctx,index,time,lang,track);return}
  const {color,title}=item
  ctx.save()
  ctx.fillStyle='#090d15';ctx.fillRect(0,0,1440,900)
  const light=ctx.createRadialGradient(1050,200,8,1050,200,800)
  light.addColorStop(0,color+'47');light.addColorStop(1,color+'00')
  ctx.fillStyle=light;ctx.fillRect(0,0,1440,900)
  ctx.translate(1064,350);ctx.rotate(time*.073)
  for(let i=0;i<60;i++){
    ctx.rotate(Math.PI/30)
    ctx.beginPath();ctx.moveTo(64,136);ctx.quadraticCurveTo(250,70,283,Math.sin(time*.38)*162)
    ctx.strokeStyle=color+'a7';ctx.lineWidth=1.85;ctx.stroke()
  }
  ctx.restore()
  ctx.save()
  ctx.fillStyle=color;ctx.font='bold 38px monospace';ctx.fillText(String(index+1).padStart(2,'0')+'  /  '+library.length,82,268)
  ctx.fillStyle='#fff8e9';ctx.font='bold 104px "Segoe UI",sans-serif';ctx.fillText(title,76,415,925)
  ctx.fillStyle=color;ctx.fillRect(82,478,320,4)
  ctx.restore()
}
