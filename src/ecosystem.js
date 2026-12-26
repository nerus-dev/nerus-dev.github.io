import { lookup,locIndex } from './words.js'
import { icon } from './icons.js'

export const nodes = [
  {
    title:['Цифровые продукты','Թվային պրոդուկտներ','Digital products'],
    label:['Продукты','Պրոդուկտներ','Products'],
    icon:'<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M3 9h18M6 6.75h.25M9 6.75h.25M6 13h4m-4 3h6m3-3h3v3"/>',
    body:['Посетитель выбирает курс на сайте академии и оставляет заявку. С его согласия команда передаёт в CRM название курса и контактные данные.',
          'Այցելուն ակադեմիայի կայքում ընտրում է դասընթացն ու հայտ է թողնում։ Նրա համաձայնությամբ թիմը CRM է փոխանցում դասընթացի անվանումն ու կապի տվյալները։',
          'Visitors choose a course and apply on the academy website. With their consent, the team adds the course and contact details to the CRM.']
  },
  {
    title:['CRM','CRM','CRM'],
    label:['CRM','CRM','CRM'],
    icon:'<ellipse cx="12" cy="6" rx="8" ry="3.5"/><path d="M4 6v12c0 4 16 4 16 0V6m-16 6c0 4 16 4 16 0"/>',
    body:['В CRM менеджер проверяет, обращался ли студент раньше. В карточке видны выбранный курс, история общения и ответственный за заявку.',
          'Մենեջերը CRM-ում ստուգում է՝ ուսանողը նախկինում դիմե՞լ է։ Քարտում երևում են ընտրված դասընթացը, շփման պատմությունն ու հայտի պատասխանատուն։',
          'In the CRM, the manager checks for earlier enquiries. The record shows the chosen course, past conversations and the person handling the request.']
  },
  {
    title:['Продажи','Վաճառք','Sales'],
    label:['Продажи','Վաճառք','Sales'],
    icon:'<path d="m3 17 6-6 4 4 8-10M14 5h7v7M3 21h18"/>',
    body:['Менеджер уточняет цель обучения и согласует условия со студентом. Затем передаёт бухгалтеру данные для выставления счёта.',
          'Մենեջերը ճշտում է ուսման նպատակը, ուսանողի հետ համաձայնեցնում պայմաններն ու հաշվապահին փոխանցում հաշիվ դուրս գրելու համար անհրաժեշտ տվյալները։',
          'The manager asks about the student’s goals, agrees on terms and gives the accountant the details needed to issue an invoice.']
  },
  {
    title:['Бухгалтерия','Հաշվապահություն','Accounting'],
    label:['Учёт','Հաշվառում','Accounts'],
    icon:'<path d="M5 21V3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2zM8 9h8m-8 3h8m-8 3h4"/>',
    body:['Бухгалтер сверяет платёж со счётом. В учебную систему передают номер заказа и статус оплаты без банковских реквизитов.',
          'Հաշվապահը համադրում է վճարումն ու հաշիվը։ Ուսումնական համակարգ են փոխանցում պատվերի համարն ու վճարման կարգավիճակը՝ առանց բանկային տվյալների։',
          'The accountant matches the payment to the invoice. The learning platform receives the order number and payment status. Bank details stay with accounting.']
  },
  {
    title:['Образование','Կրթություն','Education'],
    label:['Обучение','Կրթություն','Learning'],
    icon:'<path d="m2 9 10-5 10 5-10 5L2 9Zm4 2v6q6 5 12 0v-6m4-2v7"/>',
    body:['После оплаты студент получает доступ к курсу. В личном кабинете он видит материалы и дату первого занятия.',
          'Վճարումից հետո ուսանողը մուտք է ստանում դասընթաց։ Անձնական էջում տեսնում է նյութերն ու առաջին դասի ամսաթիվը։',
          'After payment, the student gets access to the course. The student dashboard shows the materials and the date of the first lesson.']
  },
  {
    title:['Автоматизация','Ավտոմատացում','Automation'],
    label:['Автоматизация','Ավտոմատացում','Automation'],
    icon:'<path d="M4 8a9 9 0 0 1 15-2l2 3m0-6v6h-6M20 16a9 9 0 0 1-15 2l-2-3m0 6v-6h6"/><circle cx="12" cy="12" r="2.5"/>',
    body:['С согласия студента бот напоминает о занятии и просит поделиться впечатлениями. Частые вопросы помогают команде уточнить описание курса на сайте.',
          'Ուսանողի համաձայնությամբ բոտը հիշեցնում է դասի մասին և խնդրում կիսվել տպավորություններով։ Կրկնվող հարցերի հիման վրա թիմը լրացնում է դասընթացի նկարագրությունը կայքում։',
          'With the student’s permission, the bot sends a class reminder and asks for feedback. The team uses recurring questions to improve the course description.']
  }
]
const tau=Math.PI*2
const pos=i=>[.5+Math.sin(tau*i/6)*.363,.476-Math.cos(tau*i/6)*.356]
export function createEcosystem(root,getLang,sound){
  let current=0,raf,last=0,buttons=[],time=0
  root.innerHTML='<div class="eco-stage"><div id="orbit"><canvas id="network" width="1140" height="1140" aria-hidden="true"></canvas></div><div id="legend"><div class="eco-index">THE ECOSYSTEM <span></span></div><div class="eco-note"></div><article aria-live="polite"><h2></h2><p></p></article><div id="sequence"><button class="round previous">'+icon('prev')+'</button><button class="forward"><span></span>'+icon('back')+'</button></div></div></div>'
  const chart=root.querySelector('#orbit'),canvas=root.querySelector('canvas'),c=canvas.getContext('2d')
  const currentLabel=root.querySelector('.eco-index span'), next=root.querySelector('.forward'), prev=root.querySelector('.previous')
  const part=root.querySelector('article'), title=part.querySelector('h2'), body=part.querySelector('p')
  const points=Array.from({length:970},(_,i)=>{
    const y=1-i/969*2, r=Math.sqrt(1-y*y), a=i*Math.PI*(3-Math.sqrt(5))
    return [r*Math.cos(a),y,r*Math.sin(a)]
  })
  for(let i=0;i<nodes.length;i++){
    const b=document.createElement('button'),[x,y]=pos(i)
    b.style.left=(100*x)+'%';b.style.top=(100*y)+'%'
    b.className='node'
    b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+nodes[i].icon+'</svg><span></span>'
    b.onclick=()=>select(i);buttons.push(b);chart.append(b)
  }
  function circle(x,y,r,color,fill=false,width=1){
    c.beginPath();c.arc(x,y,r,0,tau)
    if(fill){c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  }
  function paint(){
    c.clearRect(0,0,1140,1140)
    c.save();c.scale(1.14,1.14);c.translate(500,476)
    const aureole=c.createRadialGradient(0,0,50,0,0,440)
    aureole.addColorStop(0,'#feab3630');aureole.addColorStop(.43,'#d98d4913');aureole.addColorStop(1,'#db8d2f00')
    circle(0,0,440,aureole,true)
    circle(0,0,431,'#c69c5a24');circle(0,0,420,'#ebbb6926')
    c.save();c.rotate(time*.022)
    for(let i=0;i<144;i++){
      c.rotate(tau/144)
      c.fillStyle=i%12===0?'#eebf749c':'#d1b06d57'
      c.fillRect(-.6,400,i%12===0?2:1.5,i%12===0?14:6)
    }
    c.restore()
    for(let k=0;k<6;k++){
      const a=k*tau/6-Math.PI/2, active=k===current
      c.beginPath();c.arc(0,0,358,a+.07,a+tau/6-.07)
      c.lineWidth=active?3:1.5;c.strokeStyle=active?'#f6c779':'#c3945188';c.stroke()
      if(active){
        for(let j=0;j<12;j++){
          const b=a+.08+((time*.47-j*.015+1)%1)*(.88)
          circle(Math.cos(b)*358,Math.sin(b)*358,5.5-j*.35,'rgba(255,225,157,'+(1-j/12)+')',true)
        }
      }
      c.save();c.rotate(a)
      c.beginPath();c.moveTo(154,-10)
      c.bezierCurveTo(184,-46,240,-7,320,0)
      c.strokeStyle=active?'#ffe4a1bc':'#ddbb745c';c.lineWidth=active?2.4:1.2;c.stroke()
      for(let j=0;j<3;j++){
        const u=(time*.19+j/3+k*.17)%1
        const x=154+90*u+78*u*u-2*u*u*u
        const y=-10*(1-u)**3-138*(1-u)**2*u-21*(1-u)*u*u
        circle(x,y,active?4:2.3,active?'#fff3ce':'#e3ab61a0',true)
      }
      c.restore()
    }
    c.save();c.rotate(-.4)
    for(let i=0;i<3;i++){
      c.beginPath()
      c.ellipse(0,0,223+i*10,110+i*45,time*.068+i*1.04,0,tau)
      c.strokeStyle='#ffd89335';c.lineWidth=1.3;c.stroke()
    }
    const sn=Math.sin(time*.27),cs=Math.cos(time*.27)
    for(const [x,y,z] of points){
      const d=z*cs-x*sn,p=150/(1.06-d*.134),X=(x*cs+z*sn)*p,Y=y*p
      const light=.48+.44*d
      c.fillStyle='rgba(255,'+Math.floor(182+d*34)+','+Math.floor(103+d*27)+','+light+')'
      const r=1.9+d*.82
      c.fillRect(X-r,Y-r,r*2,r*2)
    }
    circle(0,0,144,'#ffdb8a6a',false,1.3)
    c.restore();c.restore()
  }
  function anim(now){
    const stopped=matchMedia('(prefers-reduced-motion:reduce)').matches||document.body.classList.contains('paused')
    if(!document.hidden&&!stopped&&now-last>32){
      time+=Math.min(.085,(now-last)/1000);paint();last=now
    }
    raf=requestAnimationFrame(anim)
  }
  function render(){
    const t=lookup(getLang()),l=locIndex(getLang()),data=nodes[current]
    buttons.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(i===current))
      b.setAttribute('aria-label',nodes[i].title[l])
      b.lastElementChild.textContent=nodes[i].label[l]
    })
    chart.setAttribute('aria-label',t('inspect'));chart.setAttribute('role','group')
    currentLabel.parentNode.firstChild.textContent=t('gold')+' '
    currentLabel.textContent='0'+(current+1)+' / 06'
    root.querySelector('.eco-note').textContent=t('journey')
    title.textContent=data.title[l];body.textContent=data.body[l]
    next.firstElementChild.textContent=nodes[(current+1)%nodes.length].title[l]
    prev.setAttribute('aria-label',t('prev'))
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!document.body.classList.contains('paused'))
      part.animate([{opacity:.35,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,easing:'ease-out'})
    paint()
  }
  function select(i){current=(i+nodes.length)%nodes.length;sound.play('node');render()}
  const step=dir=>select(current+dir)
  prev.onclick=()=>step(-1);next.onclick=()=>step(1)
  return {open(){root.hidden=false;current=0;render();raf=requestAnimationFrame(anim)},step,render,close(){cancelAnimationFrame(raf);root.hidden=true}}
}
