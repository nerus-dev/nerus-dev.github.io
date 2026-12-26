import { lookup, locIndex } from './words.js'
import { profile, phone, whatsapp, vCard } from './content.js'
import { icon } from './icons.js'
import { services,journalServices } from './services.js'

export const pages = [
  [
    ['Услуги','Ծառայություններ','Services'],
    ['Помогаю бизнесу по всему миру сокращать расходы и ручной труд.',
     'Աշխատում եմ ամբողջ աշխարհում։ Օգնում եմ կրճատել ծախսերն ու ավտոմատացնել աշխատանքը։',
     'I help businesses worldwide cut costs and automate repetitive work.'],
    [
      ['Бизнес-консалтинг и управление','Բիզնես խորհրդատվություն և կառավարում','Business consulting and management'],
      ['Автоматизация и снижение затрат','Ավտոմատացում և ծախսերի կրճատում','Automation and cost reduction'],
      ['Развитие продаж и B2B','Վաճառքի զարգացում և B2B','Sales development and B2B'],
      ['Внедрение и настройка CRM','CRM-ի ներդրում և կառավարում','CRM implementation and management'],
      ['Решения на базе ИИ','Արհեստական բանականության լուծումներ','AI solutions'],
      ['Сайты и цифровые продукты','Կայքեր և թվային պրոդուկտներ','Websites and digital products'],
      ['Анализ данных, KPI и отчёты','Վերլուծություն, KPI և հաշվետվություններ','Data analysis, KPIs and reporting']
    ],
    ['Задача','Խնդիր','Problem'],['План','Ծրագիր','Plan'],['Решение','Լուծում','Solution']
  ],
  [
    ['Как я работаю','Ինչպես եմ աշխատում','How I work'],
    ['Работаю с компаниями любого размера и отрасли. Беру на себя весь проект и отвечаю за результат.',
     'Աշխատում եմ բոլոր ոլորտների ու չափերի բիզնեսների հետ։ Ինքս եմ պատասխանատու արդյունքի համար։',
     'I work with businesses of all sizes, across all industries. I take personal responsibility for delivery.'],
    [
      ['Опишите задачу и поделитесь только нужными данными. Я сохраню их в тайне.',
       'Նկարագրեք խնդիրը և տրամադրեք միայն անհրաժեշտ տվյալները։ Դրանք կմնան գաղտնի։',
       'Tell me about the problem and share only the information I need. I keep it confidential.'],
      ['Изучу процессы и предложу решение для вашего бизнеса. Вместе согласуем план и результат.',
       'Կուսումնասիրեմ Ձեր բիզնեսն ու կառաջարկեմ լուծում։ Միասին կհամաձայնեցնենք քայլերն ու ակնկալվող արդյունքը։',
       'I study how your team works and propose a solution tailored to your business. We agree on the plan and the outcome.'],
      ['Сам разработаю, проверю и внедрю решение. Если нужно, подключу команду.',
       'Անձամբ կմշակեմ, կփորձարկեմ և կներդնեմ լուծումը։ Անհրաժեշտության դեպքում կներգրավեմ թիմ։',
       'I build, test and implement the solution myself, bringing in a team when needed.']
    ],
    ['Возможно официальное сотрудничество.','Հնարավոր է պաշտոնական համագործակցություն։','Formal collaboration is available.']
  ],
  [
    ['Опыт работы','Աշխատանքային փորձ','Experience'],
    ['От продаж к управлению проектами.','Վաճառքից դեպի նախագծերի կառավարում։','From sales to project management.'],
    [
      ['MekStep Academy','с 2025 года','2025 թվականից','Since 2025',
       'Совладелец и руководитель проектов. Координирую команду, веду CRM и автоматизирую работу академии.',
       'Համասեփականատեր և նախագծերի ղեկավար։ Համակարգում եմ թիմի աշխատանքը, վարում CRM-ն ու ավտոմատացնում գործընթացները։',
       'Co-owner and Project Manager. I coordinate the team, manage the CRM and automate academy operations.'],
      ['GortsUp Academy','май — сентябрь 2025','մայիս – սեպտեմբեր 2025','May – Sep 2025',
       'Менеджер B2B и тренер. Вёл переговоры, готовил предложения и обучал новых менеджеров.',
       'B2B մենեջեր և դասընթացավար։ Վարել եմ բանակցություններ և վերապատրաստել նոր մենեջերներին։',
       'B2B Sales Manager and Sales Trainer. I negotiated partnerships, prepared proposals and trained new hires.'],
      ['GortsUp Academy','январь 2024 — январь 2025','հունվար 2024 – հունվար 2025','Jan 2024 – Jan 2025',
       'Менеджер по продажам. Вёл клиентов от первого контакта до сделки.',
       'Վաճառքի մենեջեր։ Հաճախորդներին ուղեկցել եմ առաջին կապից մինչև գործարք։',
       'Sales Manager. I handled consumer sales from finding leads to closing deals.']
    ]
  ],
  [
    ['Образование','Կրթություն','Education'],
    ['Изучаю управление в Ереване. Один семестр провёл в Москве по обмену.',
     'Երևանում սովորում եմ կառավարում։ Փոխանակման ծրագրով մեկ կիսամյակ ուսանել եմ Մոսկվայում։',
     'I study management in Yerevan and spent a semester in Moscow on an exchange programme.'],
    [
      ['АГЭУ','ՀՊՏՀ','ASUE','с сентября 2023','2023 թ․ սեպտեմբերից','Since Sep 2023',
       'Армянский государственный экономический университет. Бакалавриат по управлению.',
       'Հայաստանի պետական տնտեսագիտական համալսարան։ Կառավարման բակալավրիատ։',
       'Armenian State University of Economics. Bachelor’s programme in Management.'],
      ['РУДН','ՌՈՒԴՆ','RUDN','январь — июнь 2025','հունվար – հունիս 2025','Jan – Jun 2025',
       'Российский университет дружбы народов. Изучал экономику в международной группе.',
       'Ռուսաստանի ժողովուրդների բարեկամության համալսարան։ Ուսումնասիրել եմ տնտեսագիտություն։',
       'Peoples’ Friendship University of Russia. I studied economics in an international group.']
    ],
    ['Языки','Լեզուներ','Languages'],
    [['Армянский','Հայերեն','Armenian','C2'],['Русский','Ռուսերեն','Russian','C1'],['Английский','Անգլերեն','English','B1']]
  ],
  [
    ['Мои проекты','Իմ նախագծերը','My projects'],
    ['У каждого проекта на полке есть своя кассета. Вот с каких я бы начал.',
     'Դարակում ամեն նախագծի համար առանձին տեսաերիզ կա։ Ես կսկսեի այս երեքից։',
     'Each project has a tape on the shelf. These are the three I’d play first.'],
    [
      ['01   CARBONLAB','Помог посетителю разобраться в услугах автосервиса и связаться с мастером.','Այցելուն կարող է ծանոթանալ ավտոսերվիսի ծառայություններին ու կապվել մասնագետի հետ։','I designed the site so drivers can understand the services and contact a specialist.'],
      ['03   MEKSTEP WEB','Связал выбор преподавателя и программы с заявкой на консультацию.','Դասախոսի և ծրագրի ընտրությունից ուսանողն անցնում է խորհրդատվության հայտին։','I linked course and instructor information to a consultation request.'],
      ['04   MEKSTEP LMS','Объединил материалы, домашние задания и прогресс студентов в одной платформе.','Նյութերը, տնային աշխատանքներն ու առաջադիմության տվյալները միավորել եմ մեկ հարթակում։','I brought materials, homework and student progress together on one platform.']
    ]
  ],
  [
    ['Автоматизация','Ավտոմատացում','Automation'],
    ['Начинаю с задачи, которую команда каждый день повторяет вручную.',
     'Սկսում եմ այն գործից, որը թիմն ամեն օր ձեռքով է կրկնում։',
     'I start with a task the team repeats by hand every day.'],
    [
      ['02   ARES','ИИ-помощник превращает сообщения из Telegram в задачи со сроками в Trello.','ԱԲ օգնականը Telegram-ի հաղորդագրություններից Trello-ում ստեղծում է առաջադրանքներ և նշում վերջնաժամկետները։','An AI assistant turns Telegram messages into Trello tasks with due dates.'],
      ['05   ACCOUNTING','Платежи студентов, долги и расходы в одном месте для бухгалтерии и руководства.','Ուսանողների վճարումները, պարտքերն ու ծախսերը մեկ տեղում՝ հաշվապահության և ղեկավարության համար։','One place for accounting and management to review student payments, balances and expenses.'],
      ['06   KA.MOTIV','Подготовка роликов и планирование публикаций в Instagram, TikTok и YouTube.','Տեսանյութերի պատրաստում և հրապարակումների պլանավորում Instagram-ում, TikTok-ում և YouTube-ում։','Video production and scheduling for Instagram, TikTok and YouTube.']
    ]
  ],
  [
    ['С чего начать','Առաջին քայլը','Where to start'],
    ['Заявка придёт мне в личный чат Telegram. Я свяжусь с вами по телефону.',
     'Հայտը կստանամ Telegram-ի անձնական զրույցում և կզանգահարեմ ձեզ։',
     'Your request goes to my private Telegram chat. I’ll call you back.']
  ],
  [
    ['Контакты','Կապ','Contact'],
    ['Первая консультация бесплатна.','Առաջին խորհրդատվությունն անվճար է։','Your first consultation is free.']
  ]
]
function sketch(labels){
  return '<div class="sketch"><svg viewBox="0 0 400 84" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M97 43Q121 38 144 40l-10-7m11 7-12 7m119-4q29 1 51-4l-10-6m10 6-10 9M19 23Q43 17 89 19L86 61 20 63Z M152 20Q195 23 246 18L244 62 153 60Z M310 19Q359 16 388 22L387 62 310 63Z" stroke-opacity=".85"/><path d="M58 69q0 12 63 10l205-1q21 0 22-13" stroke="#984329" stroke-dasharray="5 7"/></svg><div>'+labels.map(l=>'<span>'+l+'</span>').join('')+'</div></div>'
}
function contact(t) {
  const links=document.createElement('div')
  links.className='links'
  const row=(key,text,url,glyph='external')=>{
    const a=document.createElement('a')
    a.dataset.method=key
    a.insertAdjacentHTML('beforeend',icon(glyph))
    a.append(text)
    a.href=url
    if(url.startsWith('https://')){a.rel='noreferrer noopener';a.target='_blank'}
    links.append(a)
    return a
  }
  const draft='?text='+encodeURIComponent(t('greeting'))
  const call=row('phone',profile.phone,'tel:'+phone,'phone')
  call.setAttribute('aria-label',t('call')+' '+profile.phone)
  row('email',profile.email,'mailto:'+profile.email,'email')
  row('telegram','Telegram',profile.telegram+draft,'telegram')
  row('whatsapp','WhatsApp',whatsapp+draft,'whatsapp')
  row('linkedin','LinkedIn',profile.linkedin)
  row('github','GitHub',profile.github)
  const save=row('save',t('save'),'data:text/vcard;charset=utf-8,'+encodeURIComponent(vCard),'download')
  save.download='Suren-Shaboyan.vcf'
  const qr=document.createElement('button')
  qr.type='button'
  qr.className='qr'
  qr.setAttribute('aria-label',t('qr'))
  qr.setAttribute('aria-haspopup','dialog')
  qr.innerHTML='<img src="assets/contact.svg" alt="">'
  qr.addEventListener('click',()=>document.getElementById('qrCard').showModal())
  links.append(qr)
  return links
}

const fields=[
  ['name',['Имя','Անուն','Name']],
  ['organization',['Название компании','Ընկերության անվանումը','Company name']],
  ['tel',['Номер телефона','Հեռախոսահամար','Phone number']],
  ['task',['Описание проблемы или задачи','Խնդրի կամ առաջադրանքի նկարագրություն','Problem or task description']]
]

const deliveryURL='https://business-plus-sales-production.up.railway.app/v1/inquiries'
const liveSites=new Set(['https://nerus-dev.am','https://www.nerus-dev.am','https://nerus-dev.github.io'])
const copyIntro=['Напишите мне напрямую или скопируйте заявку в сообщение.',
  'Գրեք ինձ անմիջապես կամ պատճենեք հայտը հաղորդագրության մեջ։',
  'Message me directly or copy this request into your message.']

async function deliver(draft,i,values){
  draft.result='pending'
  draft.refresh()
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),20000)
  try{
    draft.order??={...values,lang:['ru','hy','en'][i],id:crypto.randomUUID()}
    const response=await fetch(deliveryURL,{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(draft.order),signal:controller.signal,
      credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store'
    })
    if(response.status===202&&(await response.json()).accepted===true){
      draft.result='sent'
      draft.order=null
      for(const [key] of fields)draft[key]=''
    }else{
      draft.result=({409:'wait',429:'limit',400:'invalid'})[response.status]||'error'
    }
  }catch{
    draft.result='error'
  }finally{
    clearTimeout(timer)
    draft.refresh()
  }
}

function requestForm(i,draft,online){
  const form=document.createElement('form')
  form.className='request'
  const send=document.createElement('button')
  send.type='submit'
  const copy=document.createElement('button')
  copy.type=online?'button':'submit'
  copy.textContent=['Скопировать заявку','Պատճենել հայտը','Copy request'][i]
  const status=document.createElement('span')
  status.setAttribute('role','status')
  const controls=[]
  for(const [key,titles] of fields){
    const label=document.createElement('label')
    label.append(titles[i])
    if(key==='organization'){
      const note=document.createElement('small')
      note.textContent=[' (необязательно)',' (ոչ պարտադիր)',' (optional)'][i]
      label.append(note)
    }
    const input=document.createElement(key==='task'?'textarea':'input')
    input.name=key
    input.autocomplete=key==='task'?'off':key
    if(key==='tel')input.type='tel'
    input.required=key!=='organization'
    input.maxLength=key==='task'?2000:key==='tel'?32:120
    input.value=draft[key]||''
    input.addEventListener('input',()=>{
      draft[key]=input.value
      draft.order=null
      draft.result=''
      status.textContent=''
      input.setCustomValidity('')
      if(online)draft.refresh()
    })
    controls.push(input)
    label.append(input)
    form.append(label)
  }
  if(online){
    form.classList.add('direct')
    form.append(send,status,copy)
    draft.refresh=()=>{
      const result=draft.result||''
      const pending=result==='pending',sent=result==='sent'
      for(const control of controls){
        control.readOnly=pending
        if(sent)control.value=''
      }
      send.disabled=pending||sent
      send.textContent=(pending?['Отправляю…','Ուղարկում եմ…','Sending…']:
        sent?['✓ Заявка принята','✓ Հայտն ընդունվել է','✓ Request received']:
        ['Отправить заявку','Ուղարկել հայտը','Send request'])[i]
      status.dataset.result=result
      status.textContent=({
        sent:['Спасибо! Я свяжусь с вами.','Շնորհակալություն։ Կկապվեմ ձեզ հետ։','Thank you! I’ll be in touch.'],
        error:['Доставка не подтверждена.','Առաքումը չի հաստատվել։','Delivery unconfirmed.'],
        invalid:['Проверьте данные.','Ստուգեք տվյալները։','Check your details.'],
        limit:['Повторите через минуту.','Կրկնեք մեկ րոպեից։','Retry in a minute.'],
        wait:['Проверьте через 5 минут.','Կրկնեք 5 րոպեից։','Retry in 5 minutes.']
      })[result]?.[i]||''
      copy.hidden=!status.textContent||sent
      if(status.textContent&&form.isConnected&&document.body.classList.contains('phone')){
        const leaf=form.closest('.leaf')
        leaf.scrollTop=leaf.scrollHeight
      }
    }
    draft.refresh()
  }else form.append(copy,status)
  async function submit(e){
    e.preventDefault()
    if(draft.result==='pending'||draft.result==='sent')return
    const lines=[]
    const values={}
    for(const [index,input] of controls.entries()){
      const value=input.value.trim()
      if(input.required&&!value)input.setCustomValidity(['Заполните поле','Լրացրեք դաշտը','Please fill in this field'][i])
      else if(input.type==='tel'&&(!/^\+?[\d ().-]+$/.test(value)||value.replace(/\D/g,'').length<6)){
        input.setCustomValidity(['Проверьте номер телефона','Ստուգեք հեռախոսահամարը','Check the phone number'][i])
      }
      if(!input.reportValidity())return
      values[input.name]=value
      if(value)lines.push(fields[index][1][i]+': '+value)
    }
    if(online&&e.type==='submit')return deliver(draft,i,values)
    const message=lines.join('\n')
    try{
      await navigator.clipboard.writeText(message)
      status.textContent=['Скопировано','Պատճենված է','Copied'][i]
    }catch{
      // File URLs and embedded browsers can deny clipboard access.
      const manual=document.createElement('label')
      const text=document.createElement('textarea')
      text.readOnly=true
      text.value=message
      manual.append(['Скопируйте выделенный текст вручную','Պատճենեք ընտրված տեքստը ձեռքով','Copy the selected text manually'][i],text)
      const back=document.createElement('button')
      back.type='button'
      back.textContent=['Вернуться к заявке','Վերադառնալ հայտին','Edit request'][i]
      const original=[...form.children]
      back.onclick=()=>{form.replaceChildren(...original);copy.focus()}
      form.replaceChildren(manual,back)
      text.focus()
      text.select()
    }
  }
  if(online)copy.addEventListener('click',submit)
  form.addEventListener('submit',submit)
  return form
}

export function projectDraft(draft,project,i){
  if(draft.result==='pending'||draft.order)return false
  const original=draft.task||''
  const rest=draft.prompt&&original.startsWith(draft.prompt)?original.slice(draft.prompt.length):original
  const prompt=project.service
    ? ['Меня интересует услуга «'+services[project.service][i]+'».','Ինձ հետաքրքրում է «'+services[project.service][i]+'» ծառայությունը։','I’m interested in '+services[project.service][i]+'.'][i]
    : ['Хочу обсудить проект, похожий на «'+project+'».','Ուզում եմ քննարկել «'+project+'»-ի նման նախագիծ։','I’d like to discuss a project similar to '+project+'.'][i]
  const combined=prompt+(rest&&!rest.startsWith('\n')?'\n':'')+rest
  if(combined.length>2000)return false
  draft.prompt=prompt
  draft.task=combined
  draft.result=''
  return true
}

export function createJournal(root,getLang,sound){
  const draft={}
  let subject
  let page=0,one=false,start=null,turn=null
  root.innerHTML='<div id="paper"><div class="leaves"></div></div><div class="journal-nav"><button class="round prev">'+icon('prev')+'</button><div id="bookIndex"></div><button class="round next">'+icon('next')+'</button></div>'
  const paper=root.querySelector('#paper'),sheets=paper.querySelector('.leaves'),nav=root.querySelector('#bookIndex')
  const prev=root.querySelector('.prev'),next=root.querySelector('.next')
  function leaf(n){
    const lang=getLang(),t=lookup(lang),i=locIndex(lang),entry=pages[n]
    const section=document.createElement('article')
    section.className='leaf leaf-'+n+(n%2?' recto':' verso')
    section.setAttribute('aria-label',t('page')+' '+(n+1))
    section.innerHTML='<header><small>S. SHABOYAN</small><span>0'+(n+1)+'</span></header><h2>'+entry[0][i]+'</h2><p>'+entry[1][i]+'</p>'
    if(n===last){
      section.insertAdjacentHTML('beforeend','<div class="card-sign"><img src="assets/sign.svg" alt=""><div><strong>'+t('name')+'</strong><small>'+t('location')+'</small></div></div>')
      section.append(contact(t))
    }else if(n===6){
      if(subject&&draft.prompt&&draft.task?.startsWith(draft.prompt))projectDraft(draft,subject,i)
      const online=liveSites.has(location.origin)&&window.top===window.self
      if(!online)section.querySelector('p').textContent=copyIntro[i]
      section.append(requestForm(i,draft,online))
    }else{
      const links=n===0&&location.protocol.startsWith('http')
      if(links){
        const heading=section.querySelector('h2')
        const a=document.createElement('a')
        a.href='/'+lang+'/services/'
        a.textContent=heading.textContent
        heading.replaceChildren(a)
      }
      const list=document.createElement('ol')
      for(const [k,line] of entry[2].entries()){
        const li=document.createElement('li')
        if(n===2||n===3){
          const label=n===2?line[0]:line[i]
          const offset=n===2?1:3
          const row=document.createElement('div')
          row.className='period'
          const name=document.createElement('strong')
          name.textContent=label
          const date=document.createElement('span')
          date.textContent=line[offset+i]
          row.append(name,date)
          li.append(row,line[offset+3+i])
        }else if(n===4||n===5){
          const name=document.createElement('strong')
          name.textContent=line[0]
          li.append(name,line[i+1])
        }else{
          const marker=document.createElement('em')
          marker.textContent=n===0?'✓':k+1
          const content=document.createElement(links?'a':'span')
          if(links)content.href='/'+lang+'/services/'+journalServices[k]+'/'
          content.textContent=line[i]
          li.append(marker,content)
        }
        list.append(li)
      }
      section.append(list)
      if(n===1){
        const note=document.createElement('p')
        note.className='formal'
        note.textContent=entry[3][i]
        section.append(note)
      }
      if(n===0)section.insertAdjacentHTML('beforeend',sketch(entry.slice(3).map(a=>a[i])))
      if(n===3){
        const heading=document.createElement('h3')
        heading.textContent=entry[3][i]
        const languages=document.createElement('div')
        languages.className='levels'
        for(const row of entry[4]){
          const name=document.createElement('span')
          const level=document.createElement('b')
          level.textContent=row[3]
          name.append(row[i],' ',level)
          languages.append(name)
        }
        section.append(heading,languages)
      }
    }
    return section
  }
  const last=pages.length-1
  const narrow=matchMedia('(max-aspect-ratio: 11/10)')
  const single=()=>narrow.matches||document.body.classList.contains('phone')
  const still=matchMedia('(prefers-reduced-motion:reduce)')
  nav.setAttribute('aria-live','polite')
  const number=n=>String(n).padStart(2,'0')
  function updateNav(){
    const t=lookup(getLang())
    prev.disabled=page===0
    next.disabled=page>=(one?last:last-1)
    prev.setAttribute('aria-label',t('prev'))
    next.setAttribute('aria-label',t('next'))
    nav.textContent=number(page+1)+(one?'':' – '+number(page+2))+'   /   '+number(pages.length)
    if(document.body.classList.contains('phone')){
      const picker=document.createElement('select')
      picker.setAttribute('aria-label',t('contents'))
      pages.forEach((entry,n)=>picker.add(new Option(number(n+1)+' · '+entry[0][locIndex(getLang())],n)))
      picker.value=String(page)
      picker.onchange=()=>{page=Number(picker.value);sound.play('turn');render()}
      nav.append(picker)
    }
  }
  function clearTurn(){
    if(!turn)return
    turn.motion.onfinish=null
    turn.motion.cancel()
    turn.shell.remove()
    sheets.inert=false
    turn=null
  }
  function render(){
    clearTurn()
    one=single()
    if(!one)page-=page%2
    root.classList.toggle('one-leaf',one)
    sheets.replaceChildren(leaf(page))
    if(!one)sheets.append(leaf(page+1))
    updateNav()
  }
  function step(direction){
    if(root.hidden)return
    const target=page+direction*(one?1:2)
    if(target<0||target>last)return
    // A quick second input starts from the previous turn's destination.
    if(turn)render()
    const forward=direction>0
    const outgoing=forward?sheets.lastElementChild:sheets.firstElementChild
    page=target
    sound.play('turn')
    if(still.matches||document.body.classList.contains('paused')){render();return}
    const shell=document.createElement('div')
    shell.className='turning '+(forward?'advance':'reverse')
    shell.inert=true
    shell.setAttribute('aria-hidden','true')
    sheets.inert=true
    if(one){
      // In portrait only one face is in view. Keep the spine at the left edge.
      if(forward){
        sheets.replaceChildren(leaf(target))
        shell.append(outgoing)
      }else shell.append(leaf(target))
    }else{
      // Keep the resting page until the reverse face covers it at the spine.
      outgoing.replaceWith(leaf(forward?target+1:target))
      const reverse=leaf(forward?target:target+1)
      reverse.classList.add('reverse-leaf')
      shell.append(outgoing,reverse)
    }
    paper.append(shell)
    updateNav()
    const from=one&&!forward?-89:0
    const to=one?(forward?-89:0):-180*direction
    const motion=shell.animate([{transform:'rotateY('+from+'deg)'},{transform:'rotateY('+to+'deg)'}],
      {duration:one?390:590,easing:'cubic-bezier(.38,.06,.25,1)',fill:'both'})
    turn={shell,motion}
    motion.onfinish=()=>{if(turn?.motion===motion)render()}
  }
  prev.onclick=()=>step(-1);next.onclick=()=>step(1)
  paper.addEventListener('pointerdown',e=>{
    if(e.target.closest('form,a,button')){start=null;return}
    if(e.isPrimary&&e.button===0)start={x:e.clientX,y:e.clientY,id:e.pointerId}
  })
  paper.addEventListener('pointerup',e=>{
    if(!start||start.id!==e.pointerId)return
    const dx=e.clientX-start.x,dy=e.clientY-start.y
    start=null
    if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.35)step(-Math.sign(dx))
  })
  paper.addEventListener('pointercancel',()=>{start=null})
  return {
    open(at=0,project){
      if(project){
        if(projectDraft(draft,project,locIndex(getLang())))subject=project
      }
      page=at==='contact'?last:at;root.hidden=false;render()
    },
    close(){clearTurn();start=null;root.hidden=true},step,render,
    resize(){if(one!==single())render()}
  }
}
