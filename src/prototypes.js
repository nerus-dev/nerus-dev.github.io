// These independent projects use timed screen captures. They have no voice track.
function project(id,title,color,benefits,topics,lines){
  const cues=Object.fromEntries(['ru','hy','en'].map((lang,i)=>[lang,
    lines.map((line,n)=>({at:n*4.5,text:line[i]}))]))
  return {id,title,color,benefits,topics,cues,duration:lines.length*4.5,prototype:true,custom:false}
}

export const prototypes=[
  project('luys','ԼՈՒՅՍ · LUYS','#f38f70',
    ['Сравнить вид с разных мест','Համեմատել տեսարանը տարբեր տեղերից','Compare views from different seats'],
    ['3D-кинозал','3D կինոդահլիճ','3D cinema'],[
      ['В «ԼՈՒՅՍ» можно увидеть экран с места зрителя ещё до выбора билета.','«ԼՈՒՅՍ»-ում մինչև տոմս ընտրելը կարող եք տեսնել էկրանը հանդիսատեսի աչքերով։','Luys lets you see the screen from a seat before choosing a ticket.'],
      ['Выберите кресло на схеме. К нему автоматически подберётся соседнее место.','Ընտրեք բազկաթոռը սխեմայի վրա։ Համակարգը կընտրի նաև կողքի ազատ տեղը։','Pick a seat on the map. The app finds an adjacent seat for your companion.'],
      ['Переключайтесь между креслами и сравнивайте ракурсы, сохраняя свой выбор.','Փոխեք դիտակետը և համեմատեք տեսարանները՝ պահպանելով ընտրված տեղերը։','Switch between seats to compare views without losing your selection.'],
      ['В одной группе может быть от одного до семи зрителей. Здесь весь ряд свободен.','Կարող եք ընտրել մեկից յոթ տեղ։ Այստեղ ամբողջ շարքն ազատ է։','Choose one to seven seats. Here the whole row is available.'],
      ['Это пробный билет без оплаты. Откройте зал, чтобы посмотреть трейлер «Мстителей».','Սա տոմսի նմուշ է՝ առանց վճարման։ Բացեք դահլիճը՝ «Վրիժառուները» ֆիլմի թրեյլերը դիտելու համար։','This is a sample ticket. No payment is taken. Open the cinema to watch the Avengers trailer.']
    ]),
  project('example-brand','EXAMPLE BRAND','#6cdeec',
    ['Собрать свой дизайн спортивной формы','Ստեղծել մարզահագուստի սեփական դիզայնը','Design custom sportswear'],
    ['3D-конструктор','3D կոնստրուկտոր','3D configurator'],[
      ['Example Brand — интерактивный прототип. Поверните шорты, чтобы рассмотреть крой.','Example Brand-ը ինտերակտիվ նախատիպ է։ Պտտեք շորտը՝ ձևվածքը տեսնելու համար։','Example Brand is an interactive prototype. Rotate the shorts to see the cut.'],
      ['Сравните две модели. У первой складки ткани зафиксированы.','Համեմատեք երկու մոդելները։ Առաջինի կտորի ծալքերն անշարժ են։','Compare two models. The first has a fixed drape.'],
      ['У второй модели можно менять цвет панелей и видеть, как движется атлас. За ткань отвечают C++ и WebAssembly.','Երկրորդում փոխեք հատվածների գույները։ Ատլասի շարժումը մոդելավորվում է C++-ի և WebAssembly-ի միջոցով։','Change the panel colours on the second model. C++ and WebAssembly simulate the movement of satin.'],
      ['Добавьте имя и логотип. Стоимость обновится с учётом выбранных деталей.','Ավելացրեք անուն և տարբերանշան։ Գինը կթարմացվի ըստ ընտրված մանրամասների։','Add a name and logo. The price updates as you customise the design.'],
      ['Скачайте спецификацию с четырьмя ракурсами. Оформление заказа через Shopify не подключено.','Ներբեռնեք տեխնիկական նկարագիրը՝ չորս դիտակետով։ Shopify-ով պատվեր չի ձևակերպվում։','Download the specification with four views. Shopify checkout is not connected.']
    ])
]

// Match the printed bands, bevels and film perforations on the original eight spines.
export function spine(item,index){
  const number=String(index+1).padStart(2,'0')
  return `<svg viewBox="0 0 149 796" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="shell${number}"><stop stop-color="#080606"/><stop offset=".12" stop-color="#312a26"/><stop offset=".42" stop-color="#15100e"/><stop offset=".9" stop-color="#28211d"/><stop offset="1" stop-color="#040302"/></linearGradient>
      <pattern id="holes${number}" width="17" height="86" patternUnits="userSpaceOnUse"><path stroke="#20130d" stroke-width="10" d="M9 5v13m0 50v13"/></pattern>
    </defs>
    <rect x="3" y="41" width="143" height="749" rx="7" fill="url(#shell${number})" stroke="#090606" stroke-width="4"/>
    <rect x="10" y="49" width="129" height="76" rx="2" fill="${item.color}"/>
    <path d="M13 50h123M12 126h124" stroke="#fff0cf" stroke-width="2" opacity=".6"/>
    <path d="M94 109l15-34m-4 34 15-34m-4 34 15-34" stroke="#2d1e15" stroke-width="3"/>
    <g font-family="Arial,sans-serif" font-weight="900" text-anchor="middle">
      <text x="52" y="108" font-size="54" fill="#1f120e">${number}</text>
      <text transform="translate(52 311) rotate(90)" fill="#fff0d3" font-size="61" textLength="345" lengthAdjust="spacingAndGlyphs">${item.title}</text>
      <g transform="translate(9 563) skewY(-35)"><rect width="131" height="78" fill="${item.color}"/><rect width="131" height="78" fill="url(#holes${number})"/></g>
      <g fill="none" stroke="${item.color}" stroke-width="4">
        ${item.id==='luys'?'<circle cx="80" cy="664" r="46"/><circle cx="80" cy="664" r="30"/><path d="M72 650l23 14-23 14z" fill="currentColor"/>':'<path d="M22 692l44-65 20 28 26-43 19 29-30 54H22Zm22 0 22-33 22 33m-2-37 16 26"/>'}
      </g>
      <rect x="39" y="728" width="71" height="33" rx="2" fill="#171312" stroke="#efd7b4" stroke-width="2"/>
      <text x="74" y="756" font-size="30" fill="#efd7b4">VHS</text>
    </g>
  </svg>`
}
