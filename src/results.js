import {locIndex} from './words.js'
import {mountShort} from './short.js'

const channels=[
  ['YouTube Shorts','https://www.youtube.com/@ka.motiv2/shorts'],
  ['Instagram Reels','https://www.instagram.com/kamotiv/reels/'],
  ['TikTok','https://www.tiktok.com/@ka.motiv1']
]

export function siteFor(item,lang){
  if(item.custom||!['hy','ru','en'].includes(lang))return ''
  if(item.id==='carbonlab')return 'https://carbonlab.am/'+lang+'/'
  if(item.id==='mekstep-web')return 'https://www.mekstep.am/'+lang
  if(item.id==='luys')return 'https://nerus-dev.github.io/luys-cinema/'
  if(item.id==='example-brand')return './assets/prototypes/example-brand.html'
  return ''
}

export function recordingFor(item,lang){
  if(item.custom||!['hy','ru','en'].includes(lang))return ''
  if(item.prototype)return './media/'+item.id+'.webp'
  const reel={carbonlab:'carbonlab',ares:'ares','mekstep-web':'mekstep'}[item.id]
  return reel?'./media/'+reel+'-'+lang+'.webp':''
}

// Full-size stops and half-size scroll frames sampled from each screen recording.
// ARES has four steps plus three brief button presses.
export function frameAt(id,cues,time,still){
  const cue=Math.max(0,cues.findLastIndex(c=>c.at<=time))
  let frame=cue
  if(id==='ares'){
    frame=Math.max(0,cue-1)
    if(!still&&cue>=1&&cue<4&&time>=cues[cue+1].at-.2)frame+=4
  }else if(id!=='luys'&&id!=='example-brand'&&!still&&cue>0&&time-cues[cue].at<.6){
    const n=(cue-1)*12+Math.floor((time-cues[cue].at)*20)
    return [n%4*512,1800+Math.floor(n/4)*300,512,300]
  }
  return [frame%2*1024,Math.floor(frame/2)*600,1024,600]
}

const $=id=>document.getElementById(id)
function node(tag,text,cls){
  const n=document.createElement(tag)
  if(cls)n.className=cls
  n.textContent=text
  return n
}

function example(id,i){
  const t=(...labels)=>labels[i]
  const person=t('Анна','Աննա','Anna')
  const call=t('Позвонить клиенту','Զանգահարել հաճախորդին','Call the customer')
  const time=t('Завтра в 11:00','Վաղը՝ 11:00-ին','Tomorrow at 11:00')
  const owner=t('Ответственный','Պատասխանատու','Owner')
  const next=t('Следующий шаг','Հաջորդ քայլը','Next step')
  const task=t('Подготовить предложение','Պատրաստել առաջարկ','Prepare a proposal')
  const course=t('Английский для бизнеса','Գործարար անգլերեն','Business English')
  const letter=t('Письмо клиенту','Նամակ հաճախորդին','Email to a customer')
  const lesson=t('Урок 04','Դաս 04','Lesson 04')
  const paid=t('Оплачено','Վճարված է','Paid')
  const due=t('К оплате','Վճարման ենթակա','Outstanding')
  const entry=t('Оплата курса','Դասընթացի վճար','Course payment')
  const expenses=t('Расходы','Ծախսեր','Expenses')
  const restart=t('Сначала','Սկսել նորից','Start over')
  const done=t('Готово','Կատարված է','Done')
  const states={
    ares:[
      ['Telegram',t('«Поручи Анне позвонить клиенту завтра в 11:00»','«Աննային հանձնարարիր վաղը ժամը 11:00-ին զանգահարել հաճախորդին»','“Ask Anna to call the customer tomorrow at 11:00.”'),[['ARES',t('Новое сообщение','Նոր հաղորդագրություն','New message')]],t('Разобрать сообщение','Վերլուծել հաղորդագրությունը','Parse message')],
      ['ARES',call,[[owner,person],[t('Срок','Ժամկետ','Due'),time]],t('Создать карточку','Ստեղծել քարտ','Create card')],
      ['Trello',call,[[owner,person],[next,time]],t('Завершить задачу','Ավարտել առաջադրանքը','Complete task')],
      ['Trello  /  '+done,call,[[owner,person],['Telegram',t('Отчёт готов','Հաշվետվությունը պատրաստ է','Report ready')]],restart]
    ],
    'mekstep-lms':[
      [t('Преподаватель','Դասախոս','Teacher'),letter,[[lesson,course],[t('Задание','Առաջադրանք','Assignment'),t('Назначить встречу','Հանդիպում նշանակել','Arrange a meeting')]],t('Выдать задание','Հանձնարարել','Assign work')],
      [t('Студент','Ուսանող','Student'),letter,[[lesson,t('Ответ','Պատասխան','Answer')],['Email','Can we meet at 11 tomorrow?']],t('Сдать работу','Հանձնել աշխատանքը','Submit work')],
      [t('Преподаватель','Դասախոս','Teacher'),letter,[[lesson,t('На проверке','Ստուգման փուլում','In review')],['Email','Can we meet at 11 tomorrow?']],t('Зачесть работу','Ընդունել աշխատանքը','Approve work')],
      [t('Студент','Ուսանող','Student'),course,[[lesson,done],[t('Прогресс','Առաջընթաց','Progress'),'4 / 6']],restart]
    ],
    accounting:[
      [t('Счёт','Հաշիվ','Invoice')+'  /  014',entry,[[paid,'40 000 ֏'],[due,'20 000 ֏']],t('Учесть платёж 20 000 ֏','Գրանցել 20 000 ֏ վճարումը','Record 20 000 ֏ payment')],
      [t('Платежи','Վճարումներ','Payments'),entry,[[paid,'60 000 ֏'],[due,'0 ֏']],t('Учесть расход 15 000 ֏','Գրանցել 15 000 ֏ ծախսը','Record 15 000 ֏ expense')],
      [t('Сводка','Ամփոփում','Summary'),t('Остаток','Մնացորդ','Balance')+'   45 000 ֏',[[paid,'60 000 ֏'],[expenses,'15 000 ֏']],restart]
    ],
    crm:[
      ['CRM  /  027',course,[[t('Источник','Աղբյուր','Source'),t('Сайт','Կայք','Website')],[next,call]],t('Назначить Анну','Նշանակել Աննային','Assign to Anna')],
      [call,course,[[owner,person],[next,time]],t('Звонок состоялся','Զանգը կայացել է','Log call')],
      [task,course,[[owner,person],[next,t('Отправить условия','Ուղարկել պայմանները','Send terms')]],t('Предложение отправлено','Առաջարկն ուղարկվել է','Mark proposal sent')],
      [t('Переговоры','Բանակցություններ','Negotiation'),course,[[owner,person],[next,t('Уточнить решение','Ճշտել որոշումը','Follow up')]],restart]
    ]
  }
  return states[id]
}

function transport(count){
  const deck=node('div','','caseDeck')
  deck.setAttribute('aria-hidden','true')
  const lights=node('div','','caseTrack'),counter=node('span','','caseCount')
  for(let n=0;n<count;n++)lights.append(node('b',''))
  deck.append(node('i','','hub leftHub'),node('i','','hub rightHub'),node('i','','meterNeedle'),lights,counter)
  return {deck,step(stage){
    deck.style.setProperty('--turn',stage*125+'deg')
    deck.style.setProperty('--level',(-48+stage*90/(count-1))+'deg')
    counter.textContent='0'+(stage+1)+' / 0'+count
    Array.from(lights.children).forEach((lamp,n)=>{
      lamp.classList.toggle('on',n<=stage)
      lamp.textContent=n<=stage?'✓':''
    })
  }}
}

function showExample(body,id,i){
  const steps=example(id,i)
  const info=node('p',['Закрытый проект · Вымышленные данные','Փակ նախագիծ · Հորինված տվյալներ','Private project · Fictional data'][i],'sample')
  const player=transport(steps.length)
  const card=node('article','','caseCard')
  card.setAttribute('aria-live','polite')
  const advance=node('button','','advance')
  body.append(player.deck,card,advance,info)
  let stage=0
  function display(){
    const [label,title,rows,action]=steps[stage]
    const head=node('div',label,'caseStage')
    head.append(node('span','0'+(stage+1)+' / 0'+steps.length))
    const list=node('dl','')
    for(const [key,value] of rows)list.append(node('dt',key),node('dd',value))
    player.step(stage)
    card.replaceChildren(head,node('h3',title),list)
    advance.textContent=action+(stage===steps.length-1?'  ↺':'  →')
  }
  advance.onclick=()=>{stage=(stage+1)%steps.length;display()}
  display()
}

export function createResults({lang,toMap,discuss,suspend}){
  const dialog=$('showcase'),visit=$('visit'),preview=$('preview'),body=$('caseBody')
  let resume,unmount
  dialog.querySelector('header button').onclick=()=>dialog.close()
  dialog.onclose=()=>{unmount?.();unmount=null;body.replaceChildren();resume?.();resume=null}
  function update(item){
    const i=locIndex(lang()),site=siteFor(item,lang())
    const title=item.id==='video'&&!item.custom?'Ka.Motiv':item.title
    const action=()=>{
      if(dialog.open){resume=null;dialog.close()}
      discuss(title)
    }
    for(const key of ['discuss','caseDiscuss','mapDiscuss']){
      if(!$(key))continue
      $(key).textContent=['Обсудить похожий проект','Քննարկել նման նախագիծ','Discuss a similar project'][i]
      $(key).onclick=action
    }
    $('results').hidden=false
    visit.hidden=!site
    visit.removeAttribute('href')
    if(site){
      visit.href=site
      visit.textContent=['Открыть сайт','Բացել կայքը','Visit website'][i]
      if(item.id==='luys')visit.textContent=['Открыть зал','Բացել դահլիճը','Open cinema'][i]
      if(item.id==='example-brand')visit.textContent=['Создать форму','Ստեղծել ձևը','Customise'][i]
      visit.onclick=()=>suspend()
    }
    preview.hidden=!!site||item.custom
    const social=item.id==='video',map=item.id==='ecosystem'
    preview.dataset.kind=map?'map':social?'channels':'example'
    preview.textContent=(social?['Смотреть ролик','Դիտել հոլովակը','Watch short']:
      map?['Открыть схему','Բացել սխեման','Explore map']:
      ['Посмотреть пример','Դիտել օրինակ','Try an example'])[i]
    preview.onclick=()=>{
      if(map)return toMap()
      resume=suspend()
      $('caseTitle').textContent=title
      body.replaceChildren()
      dialog.classList.toggle('socialCase',social)
      if(social){
        unmount=mountShort(body,i)
        const links=node('div','','socialLinks')
        for(const [label,href] of channels){
          const link=node('a',label)
          link.append(node('span','↗'))
          link.href=href;link.target='_blank';link.rel='noopener noreferrer'
          links.append(link)
        }
        body.append(links)
      }else showExample(body,item.id,i)
      dialog.showModal()
    }
  }
  return update
}
