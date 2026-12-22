import {captions,media} from './narration.js'

const film=(id,title,color)=>({id,title,color,duration:media[id].ru.duration,cues:captions(id)})
export const films=[
  film('carbonlab','CARBONLAB','#ff5738'),
  film('ares','ARES CHATBOT','#af91ff'),
  film('mekstep-web','MEKSTEP WEB','#558cff'),
  film('mekstep-lms','MEKSTEP LMS','#4fdcc5'),
  film('accounting','ACCOUNTING','#b8dcbc'),
  film('video','VIDEO & SOCIAL','#ff9d43'),
  film('crm','CRM & SALES','#c7ec60'),
  film('ecosystem','ECOSYSTEM','#ffcf78')
]

const TAU = 2 * Math.PI
const sans = 'Arial, "Segoe UI", sans-serif'
const bold = '"Arial Black", Arial, "Segoe UI", sans-serif'
const serif = 'Georgia, "Times New Roman", Sylfaen, serif'
const mono = 'Consolas, "Courier New", "Segoe UI", monospace'
const cap = v => Math.max(0, Math.min(1, v))
const mix = (a, b, fraction) => a + (b - a) * fraction
const ease = t => t * t * (3 - 2 * t)
const slide = (time, start, length = .75) => ease(cap((time - start) / length))
const span = (t, a, b, speed = .65) => slide(t, a, speed) - slide(t, b, speed)
const pick = (lang, ru, hy, en) => lang === 'ru' ? ru : lang === 'hy' ? hy : en

function layer(c, alpha, paint) {
  if (alpha < .001) return
  c.save()
  c.globalAlpha *= cap(alpha)
  paint()
  c.restore()
}
function place(c, x, y, scale, radians, paint) {
  c.save()
  c.translate(x, y)
  c.rotate(radians)
  c.scale(scale, scale)
  paint()
  c.restore()
}
function stops(g, colors) {
  colors.forEach((color, i) => {
    if (Array.isArray(color)) g.addColorStop(...color)
    else g.addColorStop(i / (colors.length - 1), color)
  })
  return g
}
const grad = (c, x, y, x2, y2, ...colors) => stops(c.createLinearGradient(x, y, x2, y2), colors)
const radial = (c, x, y, size, ...colors) => stops(c.createRadialGradient(x, y, 0, x, y, size), colors)
function ink(c, fill, stroke, width = 1, p) {
  if (fill) {
    c.fillStyle = fill
    if (p) c.fill(p)
    else c.fill()
  }
  if (stroke) {
    c.lineWidth = width
    c.strokeStyle = stroke
    if (p) c.stroke(p)
    else c.stroke()
  }
}
function box(c, x, y, w, h, color, radius = 0, outline, width = 1) {
  if (!radius && !outline) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
    return
  }
  c.beginPath()
  if (radius) c.roundRect(x, y, w, h, radius)
  else c.rect(x, y, w, h)
  ink(c, color, outline, width)
}
function oval(c, x, y, rx, ry, fill, line, width) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, TAU)
  ink(c, fill, line, width)
}
const circle = (c, x, y, r, fill, line, width) => oval(c, x, y, r, r, fill, line, width)
const pathCache = new Map()
function shape(c, d, fill, line, width = 1) {
  if (!pathCache.has(d)) pathCache.set(d, new Path2D(d))
  ink(c, fill, line, width, pathCache.get(d))
}
function line(c, color, width, ...points) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  ink(c, null, color, width)
}
function type(c, text, x, y, size, color, maxWidth, weight = 600, font = sans, align = 'left', tracking = 0) {
  c.font = weight + ' ' + size + 'px ' + font
  c.fillStyle = color
  c.textAlign = align
  c.textBaseline = 'middle'
  if ('letterSpacing' in c) c.letterSpacing = tracking + 'px'
  c.fillText(text, x, y, maxWidth)
  if (tracking) c.letterSpacing = '0px'
}
function check(c, x, y, size, color, amount = 1) {
  place(c, x, y, size / 40, 0, () => {
    c.lineCap = c.lineJoin = 'round'
    c.setLineDash([amount * 52, 55])
    line(c, color, 5, -17, -1, -6, 11, 17, -13)
  })
}
function dial(c, x, y, radius, portion, color, width, offset = -Math.PI / 2) {
  c.beginPath()
  c.arc(x, y, radius, offset, offset + TAU * cap(portion))
  ink(c, null, color, width)
}
function glow(c, x, y, size, color) {
  box(c, x - size, y - size, 2 * size, 2 * size, radial(c, x, y, size, color, color.slice(0,7) + '00'))
}
function iconArrow(c, x, y, scale, angle, color) {
  place(c, x, y, scale, angle, () => {
    c.lineCap = c.lineJoin = 'round'
    line(c, color, 4, -21, 0, 19, 0)
    line(c, color, 4, 3, -16, 19, 0, 3, 16)
  })
}

// The shot is selected by the active phrase. Only the motion inside a shot
// uses the artist's local keyframes. Seeking never depends on a prior frame.
const marks = [
  [0, 5, 10, 14, 18, 24],
  [0, 4.42, 7.9, 12.8, 17.5, 24],
  [0, 4.5, 6.25, 12.2, 15.2, 24],
  [0, 4.6, 10, 17, 24],
  [0, 4.4, 8, 12, 16, 19, 24],
  [0, 3, 5.6, 10, 14, 17, 20, 22, 24],
  [0, 4.85, 9.6, 12.5, 15, 17.1, 24],
  [0, 4, 8, 11, 14, 17, 20, 24]
]

export function filmPosition(index,seconds,track) {
  const {cues,duration}=track
  const at=Math.min(duration,Math.max(0,seconds))
  const keys=marks[index]
  // A local media override may supply a different number of captions.
  let pos=cap(at/duration)*(keys.length-1)
  if(keys.length===cues.length+1){
    const cue=Math.max(0,cues.findLastIndex(c=>c.at<=at))
    const start=cues[cue].at, end=cues[cue+1]?.at??duration
    pos=cue+cap((at-start)/Math.max(.001,end-start))
  }
  const shot=Math.min(keys.length-2,Math.floor(pos))
  return {shot,progress:pos-shot,time:mix(keys[shot],keys[shot+1],pos-shot)}
}

const painters = [carbon, ares, academy, lesson, ledger, videoSocial, sales, ecosystemFilm]

// All paint functions work in logical 1440 x 900 pixels. Safe zones for the
// player are the top 80 and bottom 215 pixels. No timer or network is used.
export function drawFilm(ctx, index, seconds, lang = 'ru', track) {
  const paint = painters[index]
  if (!paint) throw new RangeError('Project index must be between 0 and 7')
  const {shot,progress,time}=filmPosition(index,seconds,track||media[films[index].id][lang])
  ctx.save()
  try {
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.setLineDash([])
    const tr = (ru, hy, en) => pick(lang, ru, hy, en)
    paint(ctx,time,tr,shot,progress,lang)
    box(ctx, 0, 0, 1440, 85, grad(ctx, 0, 0, 0, 85, '#06070b86', '#06070b00'))
    box(ctx, 0, 681, 1440, 219, grad(ctx, 0, 681, 0, 900, '#04050900', '#040509a0', '#040509f9'))
  } finally {
    ctx.restore()
  }
}


// 01 • A low-slung GT, drawn as layers of clear coat, reflected horizon,
// glass, rubber and cast aluminium.
const finishes = [
  ['#faf8f3', '#d6d9d9', '#758798', '#27313e', '#929da3', '#161d27', '#0a0f17'],
  ['#fff3db', '#ffb586', '#f54c19', '#a2260d', '#fc410a', '#690e04', '#270a0e'],
  ['#ecfbff', '#97c4fc', '#266ddb', '#153781', '#418bf6', '#0d214b', '#060f2b']
]
function wheel(c, x, angle) {
  place(c, x, 233, 1, 0, () => {
    circle(c, 0, 0, 103, '#030308')
    circle(c, 0, 0, 96, grad(c, 0, -95, 0, 90, '#1a1a1d', '#39393e', '#171721', '#0b0d13', '#030408'))
    circle(c, 0, 0, 89, null, '#0d0d0f', 2)
    circle(c, 0, 0, 83, '#0e1014', '#0d0e11', 5)
    circle(c, 0, 0, 79, '#05050a', grad(c, 0, -75, 0, 70, '#acb4bc', '#626775', '#dad9d6', '#272a32'), 4)
    circle(c, 0, 0, 65, grad(c, 0, -50, 0, 60, '#1e2123', '#747478', '#29282d', '#474650'))
    circle(c, 0, 0, 61, null, '#141416', 1)
    circle(c, 0, 0, 38, '#14161b', '#666970', 2)
    place(c, 0, 0, 1, angle, () => {
      for (let i = 0; i < 7; i++) {
        circle(c, 0, -55, 2.4, '#101016')
        circle(c, -8, -50, 1.8, '#101016')
        circle(c, -16, -44, 1.75, '#101016')
        circle(c, -23, -39, 1.7, '#101016')
        c.rotate(TAU / 7)
      }
    })
    shape(c, 'M-62 -32Q-88 0 -63 34L-43 25Q-32 0 -44 -28Z', '#ef410e', '#ff7622', 2)
    line(c, '#670f0c', 4, -54, -11, -54, 12)
    place(c, 0, 0, 1, angle, () => {
      for (let i = 0; i < 10; i++) {
        shape(c, 'M-12 -7L-19 -75L-7 -77L1 -29L19 -74L23 -73L8 -12Z',
          grad(c, -18, 0, 16, 0, '#1a1b1e', '#60636d', '#151517', '#232631'), '#0b0b0b', 1.4)
        line(c, '#a5aaaf', 1.5, -5, -23, -10, -72)
        line(c, '#646875', 1, 1, -22, 20, -73)
        c.rotate(TAU / 10)
      }
      circle(c, 0, 0, 21, '#1e2125', '#6c7176', 2)
      for (let i = 0; i < 5; i++) {
        circle(c, 0, -16, 2.4, '#030406', '#83868c', 1)
        c.rotate(TAU / 5)
      }
    })
    circle(c, 0, 0, 9, '#0c0f17', '#999899', 1.5)
    shape(c, 'M-4 -2H4L-1 2H-5Z', '#d5d9db')
    dial(c, 0, 0, 94, .18, '#a3a5a65c', 1.5, -1.15)
  })
}
function coachwork(c, paint, time) {
  const [shine, top, mid, edge, reflection, dark, black] = paint
  const silhouette = 'M31 128L18 112Q22 104 94 106L192 95C284 84 349 6 484 3C594 0 628 35 764 99C864 107 1034 124 1087 159Q1124 180 1121 210L1134 221L1121 259L1138 273Q1067 289 998 291L992 233C981 96 793 98 778 233L777 286L344 286L331 233C316 90 126 99 112 233L110 279L26 259L15 204L23 177L13 149Z'
  const shell = grad(c, 0, 8, 0, 288,
    [0, shine], [.07, top], [.26, mid], [.32, top], [.39, shine],
    [.42, top], [.51, mid], [.59, edge], [.64, reflection], [.85, dark], [1, black])
  shape(c, silhouette, shell, '#00000080', 1.5)
  c.save()
  c.clip(pathCache.get(silhouette))
  // Fast studio reflections split the side into curved planes.
  shape(c, 'M-4 134Q192 87 348 144C451 181 688 141 794 123Q885 108 1067 137L1011 151L466 188L36 203Z',
    grad(c, 0, 115, 0, 189, top, mid, '#06071380', black))
  shape(c, 'M290 127Q430 180 781 130Q691 161 601 166L407 176Z',
    grad(c, 296, 0, 740, 0, '#ffffff00', '#ffffff66', '#ffffff24'))
  shape(c, 'M354 156C515 166 708 138 797 123Q782 129 771 148C709 175 612 215 369 251Z',
    grad(c, 710, 133, 731, 236, '#08091390', '#07091585', mid, reflection))
  shape(c, 'M343 244C473 226 623 225 762 154Q711 213 509 252L333 277Z',
    grad(c, 350, 208, 765, 205, '#06080c70', reflection, top, '#08091155'))
  shape(c, 'M351 263L697 222Q746 214 794 151L772 246L353 277Z',
    grad(c, 486, 228, 500, 274, black, dark, '#08090e'))
  shape(c, 'M592 246L715 232L779 172L742 241L509 273Z', '#080911')
  line(c, top, 1.4, 596, 245, 715, 231, 768, 183)
  shape(c, 'M322 277L569 265L785 236L777 280L309 298Z', '#101219')
  shape(c, 'M321 283L573 273L792 249L755 260L585 280L330 290Z', grad(c, 315, 0, 784, 0, dark, top, black))
  // Rear haunch and engine intake.
  shape(c, 'M20 124Q299 52 454 164Q327 134 278 124Q186 93 79 163Z',
    grad(c, 0, 97, 0, 171, top, mid, dark, edge))
  shape(c, 'M253 99C351 95 394 139 514 149Q433 155 387 143C336 110 285 111 253 99Z',
    grad(c, 270, 105, 465, 160, shine, '#ffffff20'))
  shape(c, 'M329 154Q374 175 506 172L397 204L365 252C364 200 346 175 329 154Z',
    grad(c, 336, 179, 478, 197, edge, '#080a10', black))
  shape(c, 'M349 172L419 180L397 198L372 218Z', '#090b0e')
  shape(c, 'M340 155Q385 173 500 172Q395 181 349 173Z', mid)
  // Rim around each wheel well.
  for (const x of [222, 886]) {
    circle(c, x, 233, 115, null, grad(c, 0, 119, 0, 246, shine, mid, dark, black), 6)
    circle(c, x, 233, 110, '#07080b', '#0c0d10', 3)
  }
  shape(c, 'M737 108Q887 117 935 112L1078 156L985 144Q939 117 835 118Z',
    grad(c, 849, 102, 883, 126, dark, shine, top))
  line(c, '#ffffff8a', 1.7, 763, 103, 910, 118, 977, 135, 1033, 145)
  shape(c, 'M983 145L1063 154Q1113 167 1118 192L1085 191Z', '#06070a')
  shape(c, 'M993 149L1060 158L1097 177L1079 176Z', '#a6b3bc')
  line(c, '#eeffff', 4, 1009, 154, 1066, 164, 1093, 178)
  shape(c, 'M1014 196L1135 207L1146 260L1025 274Q1048 232 1014 196Z', '#080a10', '#18181c', 2)
  shape(c, 'M1026 207L1105 216L1088 254L1057 266L1047 247Z', '#010206')
  line(c, reflection, 2.5, 1029, 209, 1096, 225, 1085, 246)
  shape(c, 'M990 275L1151 257L1154 285L999 298Z', '#111219')
  line(c, mid, 2, 998, 277, 1121, 261)
  shape(c, 'M2 128L163 117L122 149L11 170Z', '#101114')
  line(c, '#ff1e00', 10, 16, 137, 119, 128)
  line(c, '#fff3a5', 3, 15, 135, 120, 126)
  shape(c, 'M3 177L98 167L62 212L15 208Z', '#0a0b0e')
  shape(c, 'M5 229L121 249L113 285L-4 262Z', '#0d0f16')
  line(c, mid, 3, 5, 239, 107, 263)
  // Canopy, glass, seals, rear pillar and mirror.
  shape(c, 'M277 94C370 50 411 7 493 8C582 8 629 45 749 102L426 120L348 105Z',
    grad(c, 0, 0, 0, 116, '#1c2026', '#10131a', '#05080e', '#171d24'), '#07090d', 3)
  shape(c, 'M390 95C397 60 452 7 538 18Q594 24 706 93L671 96L474 109Z',
    grad(c, 511, 0, 474, 135, '#52606a', '#0b1017', '#19232e', '#08090e'), '#535c65', 1.4)
  shape(c, 'M507 17L615 46L690 91L593 100Z', '#ffffff0d')
  shape(c, 'M423 85L448 44L473 33Q480 54 452 89Z', '#111219')
  shape(c, 'M304 90Q368 61 420 33L373 91Z', '#151c25', '#656464', 1)
  shape(c, 'M496 4C578 3 647 46 780 102L735 103C637 54 587 16 496 4Z', '#0c131d')
  line(c, shine, 2, 594, 25, 704, 80, 747, 107)
  shape(c, 'M417 120L435 133L417 182L398 221L423 251Q586 243 699 209L715 173L716 105',
    null, '#0b0b0ea6', 1.7)
  line(c, dark, 5, 453, 132, 489, 131)
  line(c, top, 1, 453, 131, 484, 130)
  shape(c, 'M705 122L669 108L644 101Q637 78 676 82L689 91L683 105L712 115Z', '#151821', '#06070b', 2)
  shape(c, 'M646 92Q657 76 676 85L686 92L651 96Z', grad(c, 646, 83, 673, 98, shine, mid, edge))
  // Soft-box highlights move across the glass and polished paint.
  const sweep = (time % 8) / 8 * 1980 - 300
  const band = grad(c, sweep - 200, 0, sweep + 155, 115,
    [0, '#fff5df00'], [.18, '#ffefd305'], [.62, '#f2f9ff1d'],
    [.69, '#fcfcff0f'], [.73, '#ffffff1e'], [.76, '#fff5df07'], [1, '#fff5df00'])
  box(c, sweep - 315, 0, 630, 284, band)
  c.restore()
  line(c, '#f7f2eaba', 2, 30, 115, 149, 105)
  line(c, '#0c0e13', 5, 13, 252, 54, 270, 113, 285)
  line(c, '#0a0b10', 5, 997, 290, 1073, 286, 1143, 275)
}
function carbon(c, t, tr, shot, p) {
  const zoom = .66*slide(t,10,.7)
  const accent = '#ff5738'
  box(c, 0, 0, 1440, 900, grad(c, 0, 0, 0, 910, [0, '#090808'], [.2, '#290b06'], [.45, '#bb2811'], [.51, '#ff5523'], [.55, '#300c08'], [.7, '#0d0a0b'], [1, '#090811']))
  glow(c, 890 + Math.sin(t * .9) * 160, 427, 612, '#ff6a2f9e')
  for (let i = 0; i < 48; i++) {
    const y = 302 + i * 6.8
    const x = 1500 - ((t * (42 + i * 3) + i * 291.4) % 2110)
    box(c, x, y, 665, i % 3 ? 1.5 : 4, grad(c, x, 0, x + 665, 0, '#ff8a3d00', '#ffe3c737', '#ff8a3d00'))
  }
  const label = tr('АВТОСЕРВИС', 'ԱՎՏՈՍԵՐՎԻՍ', 'CAR SERVICE')
  const titleScale = 1 + zoom * .13
  layer(c, 1 - slide(zoom, 0, .115), () => place(c, 720, 206 - 109 * zoom, titleScale, 0, () => {
    c.transform(1, 0, -.19, 1, 0, 0)
    const title = 'CARBONLAB'
    const titleWidth = 1180 + 36 * Math.sin(.82 * t)
    type(c, title, 0, 0, 190, grad(c, 0, -75, 0, 99, '#fff7ef', '#fff5ec', '#fdb79d'), titleWidth, 900, bold, 'center', -9)
    shape(c, 'M-602 2L-528 14L-600 15Z', '#520d05')
  }))
  layer(c, 1 - zoom, () => {
    for (let i = 0; i < 12; i++) {
      const x = 126 + 108 * i
      line(c, '#ffc9ab52', 1.25, x, 306, x + 31, 306)
    }
  })
  const speed = 6 * (1 - (1 - cap(t / 6)) ** 2)
  const baseScale = .92 + .022 * Math.sin(t * .8) + .08 * slide(t, 0, 3)
  const sc = mix(baseScale, 2.28, zoom)
  const cx = mix(715 - 40 * Math.cos(speed * .8), 984, zoom)
  const cy = mix(610, 632, zoom)
  const offset = mix(569, 881, zoom)
  place(c, cx - sc * offset, cy - 322 * sc, sc, 0, () => {
    oval(c, 590, 318, 640, 22, '#06070b95')
    oval(c, 581, 315, 515, 38, '#060609b0')
    // Floor reflection catches both tyres.
    for (const x of [222, 886]) oval(c, x, 328, 107, 14, '#020205')
    wheel(c, 222, speed * 1.3 + Math.min(1.5, t * .3))
    wheel(c, 886, speed * 1.3 + Math.min(1.5, t * .3))
    coachwork(c, finishes[0], t)
    glow(c, 61, 130, 90, '#ff220066')
    glow(c, 1099, 178, 72, '#dcf7ff5a')
    const gleam = slide(t, .5, 1.4) - slide(t, 4.5, 1.3)
    layer(c, gleam, () => {
      oval(c, 1091, 177, 168, 2, grad(c, 920, 0, 1260, 0, '#daedff00', '#edf8ffcf', '#daedff00'))
      glow(c, 1091, 177, 44, '#ecfdffea')
    })
  })
  layer(c, 1 - zoom, () => {
    type(c, label, 104, 653, 25, '#f5e5de', 435, 600, mono, 'left', 3)
    if (t < 5.8) {
      for (let i = 0; i < 8; i++) {
        const x = 1163 + i * 20
        line(c, i < 4 ? '#f4e6e0' : '#fc572c', 10, x, 663, x + 15, 641)
      }
    }
  })
  const engine=tr('Очистка двигателя','Շարժիչի մաքրում','Engine cleaning')
  const suspension=tr('Обслуживание ходовой','Ընթացամասի սպասարկում','Suspension service')
  if(shot===1){
    const focus=p<.56?0:1
    const x=focus?886:837, y=focus?228:146
    const dx=cx+sc*(x-offset), dy=cy+sc*(y-322)
    circle(c,dx,dy,(focus?82:61)*sc,null,'#fff5e7',3)
    circle(c,dx,dy,(focus?70:49)*sc,null,'#ffd9b699',2)
    line(c,'#fff5e7',3,dx,dy,dx-99,dy-120,657,dy-120)
    circle(c,dx,dy,8,accent,'#fff',3)
    box(c,135,dy-163,534,87,'#121014f7',8,'#ffd9bc80',2)
    type(c,focus?suspension:engine,163,dy-119,36,'#fff6ef',480)
  }
  if(shot>=2){
    const panel=slide(t,10,.68)
    layer(c,panel,()=>place(c,74-30*(1-panel),117,1,0,()=>{
      const dark='#141317',white='#fff8f0'
      box(c,0,0,553,504,dark,15,'#f7cfb76b',2)
      type(c,'CARBONLAB',35,49,30,white,324,900,bold,'left',-1)
      for(let i=0;i<3;i++) line(c,accent,4,473,38+10*i,513,38+10*i)
      line(c,'#594544',2,1,92,552,92)
      type(c,tr('Услуги сервиса','Ծառայություններ','Services'),34,153,45,white,480,700)
      const focus=shot===2?-1:shot===3&&p<.47?0:1
      ;[engine,suspension].forEach((label,i)=>{
        const y=202+i*92, on=i===focus
        box(c,32,y,489,78,on?'#ffe9d6':'#2c292d',9)
        type(c,'0'+(i+1),54,y+40,24.5,on?dark:accent,53,600,mono)
        type(c,label,120,y+40,30,on?dark:white,339)
        iconArrow(c,484,y+40,.58,-.6,on?dark:white)
      })
      const call=shot===4&&p>=tr(.54,.55,.51)
      box(c,32,406,489,68,call?accent:'#332627',8)
      type(c,call?tr('Связаться с мастером','Կապվել մասնագետի հետ','Contact a specialist'):
        tr('Подобрать услугу','Ընտրել ծառայություն','Choose a service'),54,440,29,white,392)
      iconArrow(c,482,440,.57,0,white)
      browserPointer(c,402,shot===2?220+49*p:shot===3?247+92*slide(p,.37,.2):339+104*slide(p,.37,.24),call?slide(p,.62,.21):0)
    }))
  }
}


// 02 • A flowing voiceprint becomes the sender of a short conversation.
function waveform(c, x, y, w, height, t, color, bars = 41) {
  for (let j = 0; j < bars; j++) {
    const a = j / bars
    const k = .15 + .85 * Math.sin(Math.PI * a)
    const h = 3 + height * k * (.19 + .48 * Math.cos(t * 3.2 - 26 * a) ** 2 + .33 * Math.sin(51 * a + t * 4.3) ** 4)
    line(c, color, Math.min(w / bars * .48, 6), x + a * w, y - h, x + a * w, y + h)
  }
}
function aresOrb(c, t) {
  glow(c, 0, 0, 390, '#8c4dff68')
  const glass = radial(c, 90, -128, 363, '#7e4fec86','#1b114f94','#121336a8','#432fa090','#c1b7ffad')
  circle(c, 0, 0, 217, glass, '#d7c5ff80', 1.9)
  for (let i = 0; i < 3; i++) {
    place(c, 0, 0, 1, i * .81 + .28 * t, () => {
      const d = 212 + 8 * Math.sin(.9 * t + i)
      oval(c, 0, 0, d, 272, null, '#d4c4ff3c', 1)
      circle(c, Math.cos(t) * d, Math.sin(t) * 272, 4.5, '#ece7ff')
      glow(c, Math.cos(t) * d, Math.sin(t) * 272, 25, '#ac8fff87')
    })
  }
  c.save()
  c.globalCompositeOperation = 'lighter'
  const edge = grad(c, -256, -80, 209, 183, '#5887fe22', '#aa86ff9e', '#684ada26', '#fba5fd9f', '#4478ff12')
  // A continuously deformed torus. Adjacent ribbons create an interference pattern.
  for (let i = 0; i < 49; i++) {
    const u = i / 48
    c.beginPath()
    for (let j = 0; j <= 108; j++) {
      const v = j / 108 * TAU
      const wave = Math.sin(v * 3 + t * .74 + u * 5.2)
      const d = 143 + 65 * Math.sin(v * 2 + t * .61 - u * 3.4) + 36 * Math.cos(4 * v - u * 3.2 - t)
      const x = (d + 30 * wave) * Math.cos(v + t * .23)
      const y = (d - 24 * wave) * Math.sin(v + t * .23)
      if (!j) c.moveTo(x, y)
      else c.lineTo(x, y)
    }
    c.closePath()
    ink(c, null, edge, i % 8 === 0 ? 2.5 : .82)
  }
  c.restore()
  circle(c, 0, 0, 97, radial(c, 0, 0, 97, '#160d31f7', '#130f33e8', '#1c174f00'))
  glow(c, 0, 1, 104, '#bcc7ff59')
  place(c, 0, 0, 1 + .056 * Math.cos(t * 2.4), 0, () => {
    // A compact sound-wave emblem.
    for (const [i, h] of [12, 28, 49, 32, 40, 21, 10].entries()) {
      const dx = (i - 3) * 17
      const value = h * (.84 + .16 * Math.cos(t * 5 + i * .83))
      line(c, '#f6fbff', 11, dx, -value, dx, value)
    }
  })
}
function ares(c, t, tr, shot, p) {
  const chat = slide(t, 4.36, .69)
  const routing = slide(t, 17.3, 1.2)
  const shift = routing * 113
  const text = '#faf7ff'
  const purple = '#c6afff'
  box(c, 0, 0, 1440, 900, grad(c, 0, 0, 1440, 904, '#100827', '#100f20', '#1b1144'))
  glow(c, 1033 - chat * 577, 333, 766, '#5331ada3')
  for (let i = 0; i < 165; i++) {
    const x = (i * 123.7 + t * (2 + i % 5)) % 1440
    const y = (i * i * 53.45 + 3.4 * Math.cos(t + i)) % 742
    circle(c, x, y, 1.28 + (i % 4) * .26, i % 5 ? '#cea6ff51' : '#ece8ff98')
  }
  // The floor grid echoes the wireframe on the physical cassette.
  layer(c, 1 - chat, () => {
    const laser = grad(c, 0, 538, 0, 713, '#ab75ff00', '#d7bbff54', '#9773fc00')
    for (let j = -7; j <= 7; j++) {
      line(c, laser, 1.1, 1020 + 29 * j, 543, 1020 + 89 * j, 713)
    }
    for (let j = 0; j < 10; j++) {
      const p = ((j + t * .84) % 10 / 10) ** 1.52
      const y = 543 + p * 170
      const dx = 203 + 420 * p
      line(c, laser, 1.1, 1020 - dx, y, 1020 + dx, y)
    }
    oval(c, 1020, 632, 193, 33, grad(c, 830, 0, 1210, 0, '#bc95ff00', '#251c6375', '#bc95ff00'))
    oval(c, 1020, 631, 143, 7, grad(c, 877, 0, 1163, 0, '#f4ccff00', '#c69cffa1', '#f4ccff00'))
  })
  place(c, mix(1020, 311, chat), mix(366 + 10 * Math.sin(t * 1.22), 405, chat) - shift * .1, mix(1, .69, chat), 0, () => aresOrb(c, t))
  layer(c, 1 - slide(t, 4.19, .34), () => {
    place(c, 94, 365, .985 + .015 * Math.sin(t) - .1 * chat, 0, () => {
      type(c, 'ARES', 0, -55, 219, grad(c, 0, -134, 0, 32, '#ffffff', '#e6ddff', '#9782da'), 619, 900, sans, 'left', -9)
      type(c, 'CHATBOT', 9, 86, 65, '#d5cafa', 570, 400, sans, 'left', 25)
      waveform(c, 13, 199, 185, 37, t, purple, 27)
      type(c, tr('ИИ-ассистент','ԱԲ օգնական','AI assistant'), 235, 199, 31, '#dedafa', 416, 400)
    })
  })
  layer(c, slide(t, 4.65, .36), () => {
    const who = tr('Вы','Դուք','You')
    type(c, 'ARES  /  CHATBOT', 310, 145, 35, text, 490, 700, sans, 'center', 3)
    const messages = [
      [520, 157, 792, 119, tr('Команде нужен отчёт.','Թիմին հաշվետվություն է պետք։','The team needs a report.'), who, 4.78],
      [530, 306, 724, 119, tr('Кому поручить отчёт?','Ո՞ւմ հանձնարարել։','Who should prepare it?'), 'ARES', 8.13]

    ]
    for (let i = 0; i < messages.length; i++) {
      const [x, y, w, h, msg, speaker, when] = messages[i]
      const p = slide(t, when, .64)
      const aresSpeaks = i === 1
      const xpos = x + (aresSpeaks ? -1 : 1) * (1 - p) * 50
      const ypos = y + (1 - p) * 39 - (i === 0 ? 46 : i === 1 ? 68 : 92) * routing
      layer(c, p * (1 - .33 * routing), () => {
        box(c, xpos + 8, ypos + 14, w, h, '#08051661', 27)
        box(c, xpos, ypos, w, h, aresSpeaks ?
          grad(c, xpos, ypos, xpos + w, ypos + h, '#6941c9', '#463588') :
          grad(c, xpos, ypos, xpos + w, ypos + h, '#322d4e', '#252040'),
        27, aresSpeaks ? '#b49eff' : '#685f90', 1.6)
        type(c, speaker, xpos + 31, ypos + 33, 23, aresSpeaks ? '#ede2ff' : '#c8b1fd', 190, 600, sans, 'left', 1)
        type(c, msg, xpos + 31, ypos + 76, 36, text, w - 60, 500)
        if (aresSpeaks) waveform(c, xpos + w - 108, ypos + 33, 78, 18, t, '#baa1ff', 15)
        else check(c, xpos + w - 38, ypos + 33, 21, '#cfbcfc', slide(t, when + .6, .55))
      })
    }
    layer(c, span(t, 6.3, 8.13, .31), () => {
      for (let j = 0; j < 3; j++) circle(c, 592 + 25 * j, 365 + 6 * Math.sin(t * 8 + j), 8.5, purple)
    })
    if(shot===2){
      waveform(c,545,609,260,41,t,purple,39)
      type(c,tr('Голосовое сообщение','Ձայնային հաղորդագրություն','Voice message'),854,610,32,text,461)
    }
    if(shot===3){
      box(c,524,436,815,218,'#241946',24,'#bfabff80',2)
      type(c,tr('Отчёт команды','Թիմի հաշվետվություն','Team report'),566,492,39,text,660,700)
      type(c,tr('Срок','Ժամկետ','Deadline'),566,570,30,purple,237)
      type(c,tr('Пт · 15:00','Ուրբաթ · 15:00','Fri · 15:00'),799,570,35,text,325)
      circle(c,1249,549,48,null,'#584789',8)
      dial(c,1249,549,48,.12+.88*slide(p,0,.65),purple,8)
      check(c,1249,549,43,text,slide(p,.51,.29))
    }
    if(shot===4){
      const nodes=['Telegram','ARES','Trello']
      for(let i=0;i<2;i++){
        const x=625+289*i
        line(c,'#9676eb',4,x,600,x+289,600)
        const dx=x+289*((p*2.2+i*.5)%1)
        circle(c,dx,600,8,'#ffdbad')
      }
      nodes.forEach((label,i)=>{
        const x=625+289*i
        box(c,x-113,553,226,94,i===1?'#d0b6ff':'#231940',21,purple,2)
        type(c,label,x,601,34,i===1?'#1c1435':text,193,700,sans,'center')
      })
    }
  })
}


// 03 • A folded paper staircase unfolds into a course selector.
function star(c, x, y, outer, inner, count, phase, color) {
  c.beginPath()
  for (let i = 0; i <= count * 2; i++) {
    const a = phase + i * Math.PI / count
    const r = i % 2 ? inner : outer
    const px = x + Math.cos(a) * r
    const py = y + Math.sin(a) * r
    if (!i) c.moveTo(px, py)
    else c.lineTo(px, py)
  }
  c.closePath()
  ink(c, color)
}
function paper(c, t) {
  const cream = '#fffbe8'
  star(c, 101, -141, 142, 94, 19, t * .081, '#ffde4a')
  // Side faces and treads of a folded paper staircase.
  for (let i = 4; i >= 0; i--) {
    const wave = 9 * Math.sin(t * 1.7 + i * .77)
    const x = -214 + 65 * i
    const y = 188 - 80 * i + wave
    place(c, x, y, 1, 0, () => {
      shape(c, 'M-50 0L129 53L253 5L70 -42Z', grad(c, -50, 0, 177, 53, '#fffef7', '#e3ecff'))
      shape(c, 'M-50 0L129 53L129 106L-49 48Z', grad(c, 0, 0, 0, 100, '#9fcbff', '#6992ff'))
      shape(c, 'M129 53L253 5L253 55L129 106Z', grad(c, 129, 53, 253, 6, '#3765d6','#112f9f'))
      for (let k = 0; k <= 2; k++) line(c, '#7497c771', 1.9, -39, 14 + k * 12, 114, 62 + k * 12)
      line(c, cream, 3, -49, 0, 129, 53, 253, 5)
      line(c, '#dce6ffbd', 1.5, 129, 53, 129, 103)
    })
  }
  // Origami bird.
  place(c, -116 + 12 * Math.cos(t * .9), -110 + 21 * Math.sin(t * 1.2), .89, -.33 + .15 * Math.sin(t * .71), () => {
    shape(c, 'M-106 6L98 -32L-18 44Z', '#9db5fb')
    shape(c, 'M-111 -31L98 -32L-50 10Z', cream)
    shape(c, 'M-50 10L98 -32L-66 29Z', '#476be1')
    shape(c, 'M-66 29L98 -32L-38 67Z', '#ecf7ff')
    shape(c, 'M-63 31L-50 14L-43 40Z', '#3057c4')
    for (let i = 0; i < 3; i++) line(c, '#fffaf1a6', 2, -146 - i * 9, -6 + i * 23, -124 + i * 12, -9 + i * 22)
  })
}
function browserPointer(c, x, y, progress, size = 1) {
  place(c, x, y, size * (1 - Math.sin(progress * Math.PI) * .12), -.13, () => {
    if (progress > 0 && progress < 1) layer(c, 1 - progress, () => {
      circle(c, 0, 0, 65 * progress, null, '#e9e5ff', 7)
    })
    shape(c, 'M0 0L47 33L25 36L16 58Z', '#11142a', '#fffef3', 4)
  })
}
function academy(c, t, tr, shot, p, lang) {
  const app = slide(t, 4.41, .42)
  const details = slide(t, 11.52, .49)
  const form = slide(t, 17.54, .5)
  const selected = slide(t, 8.2, .45)
  const yellow = '#ffde4a'
  const white = '#f9f6e9'
  const blue = '#163ccc'
  const navy = '#081655'
  const task = tr('Для работы','Աշխատանքի համար','For work')
  const course = tr('Деловой английский','Գործնական անգլերեն','Business English')
  box(c, 0, 0, 1440, 900, grad(c, 0, 0, 1133, 904, '#071452', '#1745d0', '#1231ab', '#061753'))
  glow(c, 1044 - 690 * app, 350, 690, '#3a77ffee')
  const hyper = .2 * Math.sin(t * .8)
  place(c, 983 - app * 660, 373, 1.06 - .36 * app, -.25 + hyper, () => {
    for (let i = 0; i < 5; i++) {
      oval(c, 0, 0, 281 + i * 37, 281 + i * 33, null, '#d3e8ff29', 1.35)
      if (i % 2 === 0) circle(c, (281 + i * 37) * Math.cos(i + t * .28), (281 + i * 33) * Math.sin(i + t * .28), 4.7, '#fff1aa')
    }
  })
  place(c, mix(996, 299, app), mix(374, 400, app), mix(1.08, .742, app), -.057 + .027 * Math.sin(.7 * t), () => paper(c, t))
  layer(c, 1 - slide(t, 4.32, .24), () => {
    place(c, 86, 355, 1 - .34 * app, 0, () => {
      type(c, 'MEKSTEP', -1, -81, 140, white, 612, 900, bold, 'left', -7)
      type(c, 'WEB', 0, 72, 161, yellow, 467, 900, bold, 'left', -6)
      place(c, 542, 65, 1, -.1 * t, () => {
        circle(c, 0, 0, 64, null, '#f6fbe5', 3)
        iconArrow(c, 0, 0, 1.87, -.75 + .1 * t, '#f6fbe5')
      })
      type(c, 'Հայ · Рус · EN', 9, 225, 39, white, 560, 500)
      line(c, yellow, 3, 10, 260, 200 + 35 * Math.sin(t), 260)
    })
  })
  layer(c, slide(t, 4.5, .25), () => {
    type(c, 'MEKSTEP WEB', 302, 141, 48, white, 466, 800, bold, 'center', -2)
    place(c, 558 + 45 * (1 - app), 106, 1, 0, () => {
      box(c, 15, 19, 789, 531, '#06145461', 21)
      box(c, 0, 0, 789, 531, '#f8f7ef', 21, '#ffffff', 2)
      line(c, '#06145424', 2, 0, 70, 788, 70)
      for (let i = 0; i < 3; i++) circle(c, 35 + i * 25, 35, 7, ['#3c5abb','#acbada','#d5d8dc'][i])
      type(c, 'MekStep', 746, 36, 30, blue, 171, 900, sans, 'right', -.6)
      if(shot===1){
        type(c,tr('Преподаватели','Դասախոսներ','Meet the instructors'),46,139,47,navy,693,700)
        const courses=[tr('Деловой английский','Գործարար անգլերեն','Business English'),tr('Подготовка к экзаменам','Քննությունների պատրաստում','Exam preparation')]
        courses.forEach((label,i)=>{
          const y=192+i*148
          box(c,45,y,697,129,i?'#e4e9fa':blue,17)
          place(c,116,y+65,1,0,()=>avatarIcon(c,i?blue:yellow,i?white:navy,i))
          type(c,label,200,y+65,33,i?navy:white,441,700)
          iconArrow(c,680,y+65,.86,-.72,i?blue:yellow)
        })
        browserPointer(c,617-55*p,402-135*slide(p,.08,.55),slide(p,.68,.19))
        return
      }
      layer(c, 1 - slide(t, 11.1, .38), () => {
        type(c, tr('Ваша цель?','Ո՞րն է ձեր նպատակը։','What’s your goal?'), 49, 143, 51, navy, 674, 700)
        const goals = [tr('Для поездок','Ճամփորդության համար','For travel'), task, tr('Для экзамена','Քննության համար','For an exam')]
        goals.forEach((msg, i) => {
          const y = 208 + 99 * i
          const active = i === 1 && selected > .2
          box(c, 49, y, 691, 83, active ? blue : '#e9ecf7', 13)
          type(c, msg, 80, y + 43, 33, active ? white : navy, 532, 600)
          if (active) check(c, 682, y + 43, 35, yellow, selected)
          else iconArrow(c, 682, y + 43, .8, -.75, blue)
        })
        const d = slide(t, 6.2, 2.05)
        browserPointer(c, 590 - 164 * d, 422 - 59 * d + 20 * Math.sin(d * Math.PI), slide(t, 8.08, .52))
      })
      layer(c, details, () => {
        type(c, course, 49, 142, 50, navy, 695, 700)
        layer(c, 1 - slide(t, 17.14, .38), () => {
          const labels = [
            [tr('Темы','Թեմաներ','Topics'), tr('Встречи и письма','Հանդիպումներ և նամակներ','Meetings and email')],
            [tr('Занятия','Դասեր','Classes'), tr('В группе','Խմբային','In a group')]]
          labels.forEach(([name,value], i) => {
            const y = 238 + 91 * i
            line(c, '#171e5328', 1.6, 51, y - 42, 739, y - 42)
            type(c, name, 52, y, 29, '#56659c', 194, 500)
            type(c, value, 736, y, 31, navy, 450, 600, sans, 'right')
          })
          box(c, 49, 398, 691, 86, yellow, 13)
          type(c, tr('Вводная встреча','Ծանոթության հանդիպում','Introductory call'), 80, 443, 32, navy, 515, 700)
          iconArrow(c, 676, 441, .86, -.74, navy)
          const d = slide(t, 14.4, 2.15)
          browserPointer(c, 606 - 87 * d, 247 + 187 * d, slide(t, 16.68, .56))
        })
        layer(c, form, () => {
          const entries = [[tr('Программа','Ծրագիր','Programme'),course],[tr('Формат','Ձևաչափ','Format'),tr('В группе','Խմբային','In a group')]]
          const seo=lang==='hy' && p>.71
          type(c,seo?'SEO  /  Որոնման օպտիմալացում':tr('Заявка на консультацию','Խորհրդատվության հայտ','Consultation request'),49,224,30,blue,648,700)
          entries.forEach(([name, value], i) => {
            const y = 270 + i * 101
            box(c, 49, y, 691, 87, '#e8ebf6', 13)
            type(c, name, 72, y + 44, 26, '#586395', 181, 500)
            layer(c, slide(t, 18.6 + .85 * i), () => {
              type(c, value, 278, y + 45, 30, navy, 371, 700)
              check(c, 693, y + 44, 30, blue, slide(t, 19 + .85 * i))
            })
          })
        })
      })
    })
  })
}


// 04 • A course map made of three floating, extruded lesson markers.
function lessonMarker(c, x, y, i, t, done, active) {
  place(c, x, y + Math.sin(t * 1.7 + i * 1.3) * 7, 1 + active * .11, 0, () => {
    oval(c, 0, 60, 138, 42, '#130a2678')
    const aqua = '#6af4ca'
    const primary = done > .5 ? aqua : active > .4 ? '#f4e4ff' : '#a88ee8'
    const shade = done > .5 ? '#25b897' : active > .4 ? '#af80ef' : '#614c95'
    if (done > .5 || active > .25) glow(c, 0, 15, 208, done > .5 ? '#26ffb754' : '#c971ff59')
    if (active > .4) oval(c, 0, 0, 142 + 7 * Math.sin(t * 3), 95 + 5 * Math.sin(t * 3), null, '#fee8ff8c', 2)
    shape(c, 'M-117 -16L-117 15C-117 117 117 117 117 15L117 -16Z',
      grad(c, -117, 0, 117, 0, shade, '#35255a', shade, primary, shade), '#c6adf18c', 1)
    oval(c, 0, 13, 117, 76, null, '#dbcfff65', 1.9)
    oval(c, 0, -16, 117, 76, grad(c, -30, -90, 46, 59, primary, shade), '#f7efff', 2.7)
    oval(c, 0, -16, 99, 62, null, '#3c26596b', 2.8)
    const inkColor = '#251341'
    if (done > .3) check(c, 0, -16, 71, inkColor, done)
    else if (i === 1) {
      shape(c, 'M-31 -42H29Q45 -42 45 -26V-5Q45 9 29 9H-6L-29 23L-28 9Q-44 9 -44 -5V-26Q-44 -42 -31 -42Z', inkColor)
      for (let j = 0; j < 3; j++) circle(c, (j-1) * 19, -16, 4.8, primary)
    } else {
      shape(c, 'M-36 -44L0 -30L36 -44V3L0 18L-36 3Z', inkColor)
      line(c, shade, 3.5, 0, -30, 0, 18)
    }
  })
}
function courseMap(c, t) {
  const active = slide(t, 17.3, 1.2)
  const route = 'M173 -163C179 -56 -172 -117 -172 4C-172 132 182 43 173 195'
  shape(c, route, null, '#3b235c', 24)
  layer(c, 1, () => {
    c.setLineDash([3, 20])
    c.lineDashOffset = -t * 21
    shape(c, route, null, '#eedbff', 7)
  })
  for (let i = 0; i < 3; i++) {
    lessonMarker(c, i === 1 ? -172 : 173, -163 + 177 * i, i, t, [1, active, 0][i], [0, 1 - active, active][i])
  }
}
function lesson(c, t, tr, shot, p) {
  const concept = slide(t,4.45,.69)

  const violet = '#c8a1ff'
  const mint = '#67facf'
  const dark = '#1c1031'
  const ivory = '#fbf4ff'
  box(c, 0, 0, 1440, 900, grad(c, 0, 0, 1200, 900, '#140b27','#2a1445','#170e27'))
  glow(c, 983 - concept * 704, 386, 690, '#9551ed9b')
  for (let row = 0; row < 18; row++) {
    const y = row * 37 + 59
    for (let col = 0; col < 19; col++) {
      const x = 77 * col + (row % 2) * 38
      circle(c, x, y + 9 * Math.sin(t * 1.24 + x * .007), 1.9, '#ddbaff32')
    }
  }
  place(c, mix(1017, 292, concept), 358, 1 - concept * .34, .031 * Math.cos(t * .58), () => courseMap(c,t))
  layer(c, 1 - slide(concept, 0, .16), () => {
    type(c, 'MEKSTEP', 90, 212, 99, ivory, 557, 800, bold, 'left', -4)
    type(c, 'LMS', 73, 387, 249, grad(c, 154, 248, 258, 505, '#d9ffeb', mint, '#2ec4af'), 568, 900, bold, 'left', -13)
    const tag = tr('Карта курса','Դասընթացի քարտեզ','Course map')
    type(c, tag, 92, 560, 41, ivory, 430, 500)
    iconArrow(c, 572, 560, .96, -.45, mint)
    for (let i = 0; i < 3; i++) {
      box(c, 92 + i * 169, 624, 150, 9, '#785891', 5)
      if (i === 0) box(c, 92, 624, 150, 9, mint, 5)
    }
  })
  layer(c, slide(concept, .72, .28), () => {
    type(c, 'MEKSTEP LMS', 296, 138, 42, ivory, 413, 800, sans, 'center')
    place(c, 558 + 39 * (1 - concept), 106, 1, 0, () => {
      box(c, 0, 0, 789, 546, '#21143bf4', 40, '#d1a6ff65', 3)
      const group=shot===1
      const title=group?tr('Участники','Մասնակիցներ','People'):
        tr('Мой курс','Իմ դասընթացը','My course')
      type(c,title,51,72,50,ivory,674,700)
      const roles=[tr('Студенты','Ուսանողներ','Students'),tr('Преподаватели','Դասախոսներ','Instructors'),tr('Администрация','Ադմինիստրացիա','Administration')]
      const modules=[tr('Учебные материалы','Ուսումնական նյութեր','Course materials'),tr('Домашние задания','Տնային աշխատանքներ','Homework'),tr('Посещаемость','Հաճախումներ','Attendance'),tr('Прогресс','Առաջադիմություն','Progress')]
      const focus=group?(p<.34?0:p<.64?1:2):p<.28?0:p<.51?1:p<.72?2:3
      const rows=group?roles:modules
      rows.forEach((text,i)=>{
        const on=shot===3||i===focus
        const y=group?187+i*128:174+i*98
        box(c,45,y-(group?55:43),697,group?110:86,on?'#46306b':'#302046',15,on?violet:'#573b76',2)
        if(group)place(c,113,y,.79,0,()=>avatarIcon(c,[mint,violet,'#ffd18f'][i],dark,i))
        else type(c,'0'+(i+1),80,y,30,on?mint:violet,72,600,mono)
        type(c,text,178,y,35,on?ivory:'#c7b5df',467,600)
        if(group)circle(c,680,y,12,on?mint:'#785891')
        else if(i===3){
          circle(c,678,y,26,null,'#796792',5)
          dial(c,678,y,26,shot===3 ? .65+.35*slide(p,.05,.75) : .65,mint,5)
        }else if(on||i<focus)check(c,678,y,33,mint)
        else iconArrow(c,678,y,.66,-.6,violet)
      })
    })
  })
}

function avatarIcon(c,background,ink,variant){
  circle(c,0,0,47,background)
  circle(c,0,-12,15,ink)
  shape(c,'M-30 23Q-26 6 0 6Q26 6 30 23Q0 47 -30 23Z',ink)
  if(variant===1)shape(c,'M-21 4Q-25 -34 0 -34Q25 -34 21 4L14 -2H-14Z',ink)
  if(variant===2)line(c,background,4,-8,11,0,20,8,11)
}


// 05 • Cut paper, banknote-style engraved lines and an approval stamp.
function rosette(c, x, y, size, angle, color) {
  place(c, x, y, size / 110, angle, () => {
    for (let i = 0; i < 32; i++) {
      oval(c, 0, -39, 33, 69, null, color, 1.33)
      c.rotate(TAU / 32)
    }
    circle(c, 0, 0, 111, null, color, 2)
    circle(c, 0, 0, 73, null, color, 1.44)
  })
}
function receipt(c, t, tr, mode) {
  const cream = '#f8f3dc'
  const ink = '#063325'
  const green = '#145847'
  const stamp = slide(t, 15.1, .67)
  const phase = slide(t, 7, .73)
  const heading = [tr('Счёт', 'Հաշիվ', 'Invoice'), tr('Оплата', 'Վճարում', 'Payment')][mode]
  box(c, -236 + 19, -268 + 24, 472, 529, '#020d0967', 7)
  box(c, -236, -268, 472, 529, grad(c, -228, -242, 254, 252, '#fffeee', cream, '#d5d6ae'), 8)
  for (let j = 0; j < 28; j++) circle(c, -225 + j * 16.65, 261, 7.56, '#123f30')
  box(c, -215, -246, 430, 383, null, 2, '#235d4260', 1.3)
  box(c, -211, -242, 422, 375, null, 2, '#235d4238', .91)
  type(c, heading, -186, -190, 55, ink, 267, 400, serif)
  rosette(c, 139, -185, 39, .1, '#38553ee6')
  line(c, green, 2, -184, -129, 184, -129)
  const titles = [
    [tr('Реквизиты', 'Տվյալներ', 'Details'), tr('Основание', 'Հիմք', 'Reference'), tr('Документ', 'Փաստաթուղթ', 'Document')],
    [tr('Получатель', 'Ստացող', 'Recipient'), tr('Назначение', 'Նպատակ', 'Purpose'), tr('Выписка', 'Քաղվածք', 'Statement')]
  ]
  for (let j = 0; j < 3; j++) {
    const y = -88 + j * 70
    const p = slide(t, mode ? 12 + j * .7 : 5.62 + j * 1.12, .71)
    type(c, titles[mode][j], -183, y, 27, ink, 214, 500)
    line(c, '#06412930', 1.3, -185, y + 35, 182, y + 35)
    line(c, '#1235275c', 3.1, 51, y - 3, 116, y - 3)
    line(c, '#1235273d', 2.1, 51, y + 7, 101, y + 7)
    circle(c, 164, y, 16, p > .4 ? green : '#f4edde', green, 1.3)
    check(c, 164, y, 21, cream, p)
  }
  for (let j = 0; j < 48; j++) {
    const x = -193 + j * 4
    box(c, x, 165, (j * 23 % 7) * .48 + .65, 53 + (j % 3) * 4, '#133b2bdb')
  }
  // Slanted perforation and paper texture stay fixed to the receipt.
  for (let j = 0; j < 19; j++) line(c, '#4a66374a', 1, -209 + j * 22.8, 149, -195 + j * 22.8, 149)
  for (let j = 0; j < 10; j++) line(c, '#43644409', .85, -209, -227 + j * 36, 201, -222 + j * 36)
  layer(c, phase * (1 - stamp), () => {
    place(c, 114, 194, .84 + .17 * phase, -.15, () => {
      shape(c, 'M-22 -20V23Q-22 45 0 45Q23 45 23 23V-29Q23 -48 8 -48Q-9 -48 -9 -29V22Q-9 32 0 32Q9 32 9 22V-20', null, green, 5)
    })
  })
  layer(c, stamp, () => {
    place(c, 112, 182, 1 + (1 - stamp) * .86, -.2, () => {
      const seal = '#136049'
      circle(c, 0, 0, 57, '#f6f1db9e', seal, 4)
      circle(c, 0, 0, 48, null, seal, 1.6)
      check(c, 0, 0, 56, seal)
    })
  })
}
function ledger(c, t, tr, shot, p) {
  const mint = '#bfdfb9'
  const ivory = '#fff5db'
  const history = slide(t, 18.05, .74)
  const list = slide(t, 5, 1.09)
  const active = Math.min(3, Math.floor(t / 6))
  box(c, 0, 0, 1440, 900, grad(c, 0, 0, 1320, 965, '#072d22', '#103d2f', '#071e18'))
  glow(c, 1007, 381, 682, '#44825193')
  for (let j = 0; j < 36; j++) {
    c.beginPath()
    for (let k = 0; k <= 65; k++) {
      const x = 24 * k
      const y = 509 + j * 4.6 + 53 * Math.sin(.012 * x + j * .094 + t * .28) + 42 * Math.cos(.008 * x + j * .09 - t * .32)
      if (!k) c.moveTo(x, y)
      else c.lineTo(x, y)
    }
    ink(c, null, list ? '#92c69329' : '#92c6934d', 1.29)
  }
  rosette(c, 1079, 378, 494, -.054 * t, '#7ba79b26')
  if(shot>=1 && shot<=4){
    const payments=tr('Платежи студентов','Ուսանողների վճարումներ','Student payments')
    const costs=tr('Расходы','Ծախսեր','Expenses')
    const overview=tr('Финансовый обзор','Ֆինանսական ամփոփում','Financial overview')
    const heading=[null,tr('Система учёта','Հաշվառման համակարգ','Accounting system'),payments,costs,overview][shot]
    type(c,heading,89,164,65,ivory,1145,500,serif)
    line(c,mint,2,92,227,1342,227)
    const labels=[null,
      [tr('Бухгалтерский учёт','Հաշվապահական հաշվառում','Bookkeeping'),tr('Управленческий учёт','Կառավարչական հաշվառում','Management accounting')],
      [tr('Оплачено','Վճարված է','Paid'),tr('Задолженность','Պարտքեր','Outstanding balance')],
      [costs,tr('Заработная плата','Աշխատավարձ','Salaries'),tr('Премии','Պարգևավճարներ','Bonuses')],
      [tr('Поступления','Մուտքեր','Income'),costs,tr('Остаток','Մնացորդ','Balance')]
    ][shot]
    let focus=Math.min(labels.length-1,Math.floor(p*labels.length))
    if(shot===2)focus=p<tr(.64,.68,.5)?0:1
    if(shot===3)focus=p<.28?0:p<.69?1:2
    const colors=[mint,'#ffd194','#edeeaa']
    labels.forEach((label,i)=>{
      const y=(labels.length===2?349:306)+i*125, on=i===focus
      circle(c,119,y,22,on?colors[i]:'#103429',colors[i],2)
      if(on)check(c,119,y,25,'#103429')
      type(c,label,170,y,39,on?ivory:mint,533,on?600:400)
    })
    if(shot===1){
      place(c,1086,446,.72,.03*Math.sin(t),()=>receipt(c,t,tr,0))
    }else if(shot===4){
      const values=[[.61,.88,.68,1,.81],[.32,.53,.46,.42,.54],[.29,.35,.22,.58,.27]]
      for(let i=0;i<5;i++){
        const x=770+i*118
        for(let j=0;j<3;j++){
          const h=values[j][i]*285*(.25+.75*slide(p,i*.05,.38))
          box(c,x+31*j,580-h,24,h,colors[j]+(focus===j?'ff':'88'),4)
        }
      }
      line(c,mint,2,753,582,1337,582)
      type(c,labels[focus],1340,628,25,mint,515,400,sans,'right')
    }else{
      const ratios=shot===2?[.72,.28]:[.3,.52,.18]
      let angle=-Math.PI/2
      ratios.forEach((part,i)=>{
        const arc=TAU*(part-.013)
        c.beginPath();c.arc(1054,440,149,angle,angle+arc)
        c.lineCap='butt';c.lineWidth=i===focus?61:40;c.strokeStyle=colors[i];c.stroke()
        angle+=part*TAU
      })
      rosette(c,1054,440,97,t*.14,'#b5d99380')
      type(c,labels[focus],1054,440,29,ivory,199,600,sans,'center')
    }
    return
  }
  {
    const y = mix(294, 185, list)
    type(c, 'ACCOUNTING', 88, y, 102 - list * 24, ivory, 681, 400, serif, 'left', -4)
    line(c, mint, 1.7, 94, y + 70, 735, y + 70)
    layer(c, 1 - slide(list, 0, .55), () => {
      type(c, tr('Бухгалтерский учёт','Հաշվապահական հաշվառում','Company bookkeeping'), 93, 421, 36, mint, 651, 400, sans, 'left', 1)
    })
    layer(c, slide(list, .56, .44), () => {
      const steps = [tr('Проверка реквизитов','Տվյալների ստուգում','Check the details'),tr('Сверка оплаты','Վճարման ստուգում','Match the payment'),tr('Запись в журнале','Գրառում մատյանում','Journal entry')]
      for (const [i, text] of steps.entries()) {
        const y = 335 + i * 99
        const done = slide(t, [8.3, 15.34, 19.56][i], .71)
        const current = active === i + 1
        circle(c, 125, y, 29, done > .2 ? mint : '#0d3224', current ? ivory : '#729875', 1.76)
        if (done < .2) type(c, String(i + 1), 125, y + 1, 27, mint, 37, 400, mono, 'center')
        else check(c, 125, y, 33, '#123426', done)
        type(c, text, 184, y, 37, current || done ? ivory : '#8ab8a0', 559, current ? 600 : 400)
      }
    })
  }
  const theta = (.049 + Math.sin(t * .65) * .022) * (1 - history)
  const x = 1074
  const y = 375 + Math.cos(t) * 7
  const sc = 1
  layer(c, 1, () => {
    place(c, x - 21, y + 9, sc, -.09, () => box(c, -235, -267, 465, 522, '#b1bc8d', 7))
    place(c, x - 11, y + 7, sc, -.044, () => box(c, -235, -267, 465, 522, '#d2d8b2', 7))
  })
  place(c, x, y, sc, theta, () => receipt(c, t, tr, history>.5?1:0))
  layer(c, history, () => {
    const tag = tr('Журнал операций','Գործարքների մատյան','Journal')
    box(c, 812, 553, 527, 93, '#b9d9ac', 13, '#edf2c0', 1.7)
    type(c, tag, 850, 599, 33, '#113c2f', 375)
    check(c, 1276, 599, 45, '#113c2f', slide(t, 19.7))
  })
}


// 06 • Three colour grades of a miniature, parallax mountain film are
// spliced in sync with the visible edit points. Both final crops are live.
const grades = [
  ['#442460','#ff8156','#ffcf70','#f9ded3','#aa5169','#563758','#321d38','#140f23'],
  ['#091b52','#4969b7','#e4a1cd','#f3fde7','#6263ad','#403777','#282859','#101634'],
  ['#305d8d','#83c5d9','#ffdbaf','#fff7de','#8299ab','#42617b','#21384c','#0f2029']
]
function summit(c, t, grade, detail = true) {
  const [top, mid, horizon, sun, far, ridge, near, trees] = grades[grade]
  box(c, 0, 0, 800, 450, grad(c, 0, 0, 0, 433, [0, top], [.37, mid], [.64, horizon], [1, far]))
  const x = 416 + Math.sin(t * .65) * 18
  const y = 152 + Math.sin(t * .39) * 7
  glow(c, x, y, 204, sun + '6d')
  circle(c, x, y, 78, sun)
  if (detail && grade === 0) {
    c.save()
    c.clip()
    for (let j = 0; j < 8; j++) {
      const dy = y + 7 + j * 9
      line(c, mid + 'b0', 1 + .6 * j, x - 83, dy, x + 83, dy)
    }
    c.restore()
  }
  if (detail) {
    for (let j = 0; j < 12; j++) {
      const dx = (j * 235 + 19 * t) % 1000 - 150
      const dy = 42 + (j * 93) % 145
      oval(c, dx, dy, 70 + j % 4 * 22, 1 + j % 3, '#ffeed834')
    }
    for (let i = 0; i < 4; i++) {
      const dx = 342 + Math.sin(t * .5) * 124 + i * 30
      const dy = 107 + Math.cos(i * 8) * 14 - 8 * i
      const wings = 5 * Math.sin(t * 5 + i)
      line(c, trees, 1.9, dx - 10, dy - wings, dx, dy + 2, dx + 9, dy - wings)
    }
  }
  place(c, -7 * t, 0, 1, 0, () => {
    shape(c, 'M-60 307L63 205L155 229L227 175L289 205L347 180L420 240L528 165L578 182L653 120L679 127L710 102L742 147L779 162L852 101L899 167L940 199L1028 179L1190 271V450H-60Z', far)
    shape(c, 'M645 126L653 120L677 130L711 103L741 147L704 127L701 139L674 134L648 143L659 129Z', sun + '8b')
    shape(c, 'M167 221L227 175L284 204L225 188L213 197L208 189Z', sun + '8a')
  })
  place(c, -10.5 * t, 0, 1, 0, () => {
    shape(c, 'M-59 254L33 207L98 213L150 168L189 202L212 192L301 251L390 228L537 293L593 268L640 276L743 227L795 241L883 175L979 254L1024 218L1079 256L1150 233V450H-59Z', ridge)
    shape(c, 'M144 172L150 168L188 202L213 193L302 251L234 224L205 209L196 218L165 189Z', far)
  })
  place(c, -14 * t, 0, 1, 0, () => {
    shape(c, 'M-38 273Q73 298 204 317Q301 327 410 303L540 320L811 229L909 284L1051 258L1281 333V458H-38Z', near)
  })
  box(c, 0, 334, 800, 142, grad(c, 0, 334, 0, 455, ridge, near, trees))
  if (detail) {
    for (let j = 0; j < 22; j++) {
      const dx = x + (j * 271) % 129 - 72
      const dy = 337 + j * 4
      line(c, sun + (j > 12 ? '47' : '8c'), 1.8, dx, dy, dx + 15 + (j * 11) % 72, dy)
    }
  }
  shape(c, 'M-10 211L97 288L242 333L356 423L441 453H-10ZM590 414L684 356L821 289V459H408Z', trees)
  if (!detail) return
  for (let j = 0; j < 74; j++) {
    const dx = (j * 57 - t * 40 + 1800) % 920 - 60
    if (dx > 328 && dx < 563) continue
    const dy = dx <= 328 ? 249 + dx * .53 : 427 - (dx - 563) * .45
    const s = (.6 + Math.cos(dx + j * .98) * .21) * Math.abs(423 - dx) / 260
    place(c, dx, dy, s, 0, () => {
      shape(c, 'M0 -119L-14 -73L-6 -80L-25 -40L-16 -47L-31 -15L-4 -19L-3 14H3L5 -19L32 -13L18 -51L24 -43L5 -80L14 -76Z', trees)
    })
  }
}
function editorialFrame(c, x, y, w, h, t, grade, title, reveal, guide = false) {
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  const scale = Math.max(w / 800, h / 450)
  place(c, x + w / 2 - scale * 400, y + h / 2 - scale * 225, scale, 0, () => summit(c,t,grade))
  layer(c, reveal, () => {
    type(c, title, x + w / 2, y + h * .687 + 12 * (1 - reveal), Math.min(h * .127, w * .12), '#fff7e5', w * .79, 700, sans, 'center', w < h ? 2 : 10)
  })
  c.restore()
  if (guide) {
    const inset = 13
    const d = 21
    for (const sx of [0,1]) for (const sy of [0,1]) {
      const px = x + (sx ? w - inset : inset)
      const py = y + (sy ? h - inset : inset)
      line(c, '#fff1d6c2', 1.8, px, py + (sy ? -d : d), px, py, px + (sx ? -d : d), py)
    }
  }
}
function editTimeline(c, t) {
  const orange = '#ff984f'
  const cutting = slide(t, 5.5, 3.5)
  const duration = 24
  const cursor = t / duration * 1258
  const labels = [
    ['00', 0], ['04', 207], ['08', 415], ['12', 622], ['16', 830], ['20', 1039], ['24', 1239]
  ]
  labels.forEach(([v, x]) => type(c, v, x, 3, 19, '#e0d3c8', 46, 500, mono))
  for (let i = 0; i <= 84; i++) {
    const x = i * 15
    line(c, '#786d6a', 1.1, x, 23, x, i % 7 ? 27 : 32)
  }
  const cuts = [0, 378, 743, 1003, 1260]
  const colors = ['#ff8d48','#aca4ff','#84c8de','#ff8d48']
  for (let i = 0; i < 4; i++) {
    const cut = i > 0 ? slide(t, 5.8 + i * .98, .69) : 1
    const x = cuts[i]
    const width = cuts[i + 1] - x - 5
    const shade = cut < .47 ? colors[0] : colors[i]
    box(c, x, 40, width + 5 * (1 - cutting), 60, shade + '35', 4)
    box(c, x, 40, width + 5 * (1 - cutting), 4, shade)
    c.save()
    c.beginPath()
    c.rect(x + 3, 47, width - 6, 49)
    c.clip()
    for (let j = 0; j < 5; j++) {
      place(c, x + 3 + j * 90, 47, .111, 0, () => summit(c, i * 5 + j * 2.25, cut > .47 ? i % 3 : 0, false))
    }
    c.restore()
    if (i > 0) layer(c, cut, () => {
      place(c, x, 35, .8, 0, () => shape(c, 'M-8 -15H8V-6L0 4L-8 -6Z', '#ffb954'))
    })
  }
  box(c, 0, 109, 1256, 43, '#192e32', 4)
  for (let j = 0; j < 306; j++) {
    const x = 5 + j * 4.08
    const h = 2 + (7 * Math.sin(j * 3.7) ** 2 + 8 * Math.cos(.1 * j) ** 2 + 3 * Math.sin(.97 * j) ** 2)
    line(c, x < cursor ? '#67f2c4' : '#54a599', 2.2, x, 130 - h, x, 130 + h)
  }
  line(c, '#ffefcb', 2.8, cursor, 17, cursor, 159)
  place(c, cursor, 14, 1, 0, () => shape(c, 'M-10 -9H10V0L0 9L-10 0Z', orange))
}
function editing(c, t, tr, label) {
  const orange = '#ff9d43'
  const cream = '#fff2dc'
  const title = 'Ka.Motiv'
  const used = slide(t, 12, 1.2)
  const frame = slide(t, 17, 1.05)
  const grading = t >= 7.2 && t < 14.15 ? 1 : t >= 14.15 && t < 19.1 ? 2 : 0
  box(c, 0, 0, 1440, 900, grad(c, 0, 0, 1360, 710, '#161318', '#171319', '#100e11', '#0a0a0d'))
  glow(c, 852, 250, 752, '#ff682124')
  for (let j = 0; j < 4; j++) {
    const x = 88 + j * 27
    line(c, orange, 10, x, 151, x + 16, 120)
  }
  type(c, 'VIDEO', 82, 240, 144, cream, 530, 900, bold, 'left', -8)
  type(c, 'AUTOMATION', 87, 344, 71, orange, 527, 800, sans, 'left', -3)
  type(c,label,89,431,31,'#f9e2cb',536,600)
  const tc = '00:00:' + String(Math.floor(t)).padStart(2, '0') + ':' + String(Math.floor(t % 1 * 24)).padStart(2, '0')
  type(c, tc, 609, 137, 29, '#d29e74', 315, 500, mono, 'right', 1)
  const mainWidth = 676 - frame * 214
  const mainHeight = mainWidth * 9 / 16
  const y = 284 - mainHeight / 2
  editorialFrame(c, 667, y, mainWidth, mainHeight, t, grading, title, used, true)
  layer(c, slide(frame, .83, .17), () => {
    const shortW = 177
    const shortH = shortW * 16 / 9
    editorialFrame(c, 1161, 104, shortW, shortH, t, grading, title, used)
    type(c, '16:9', 900, 451, 26, cream, 158, 400, mono, 'center')
    type(c, '9:16', 1250, 451, 26, cream, 158, 400, mono, 'center')
  })
  place(c, 90, 508, 1, 0, () => editTimeline(c,t))
}


// 07 • One moving print, reframed for a feed, a short clip and a story.
function coverArt(c, w, h, t, tr, withTitle) {
  c.save()
  c.beginPath()
  c.rect(0, 0, w, h)
  c.clip()
  box(c, 0, 0, w, h, grad(c, 0, 0, w, h, '#ee4853','#ff765f','#fa328e','#4b0b9a'))
  const size = Math.min(w * 1.39, h) / 2
  place(c, w / 2, h * .51, size / 156, t * .18, () => {
    for (let j = 0; j < 6; j++) {
      const r = 178 + j * 16 + 17 * Math.sin(t * 2)
      circle(c, 0, 0, r, null, '#ffc8b67d', 1.9)
    }
    const colours = ['#331866','#481276','#671982','#841991','#a31489','#d61a87','#ff4661','#ff913f','#ffc249','#ffdc66','#fff2b3']
    for (let j = 0; j < 43; j++) {
      const k = 1 - j / 44
      const a = .86 * Math.cos(t * .53) + .018 * j
      const radius = (114 + 62 * Math.cos(j * .12 + t * .46) ** 2) * k
      c.beginPath()
      for (let i = 0; i <= 80; i++) {
        const phase = i * TAU / 80 + a
        const r = radius * (1 + .207 * Math.sin(phase * 5 + t * .4 + j * .172) + .078 * Math.cos(phase * 7 - t * .7 + j * .13))
        const dx = r * Math.cos(phase)
        const dy = r * Math.sin(phase)
        if (i === 0) c.moveTo(dx, dy)
        else c.lineTo(dx, dy)
      }
      c.closePath()
      ink(c, colours[Math.floor(j / 4)], '#ffe5c493', 1.5)
    }
    star(c, 0, 0, 31 + 6 * Math.cos(t), 11, 7, -.58 * t, '#fff6c8')
  })
  if (withTitle) {
    const local = 'Ka.Motiv'
    type(c, local, w * .5, h * .836, Math.min(54, w * .18), '#fff5d6', w * .8, 800, bold, 'center', -1.5)
  }
  c.restore()
}
function phone(c, t, tr, titled) {
  const bevel = grad(c, -159, -287, 143, 235, '#ffc3d1', '#684364', '#edccc2', '#673355', '#e7acb6', '#693465')
  box(c, -145, -279, 297, 564, '#130c1d', 48, bevel, 6)
  box(c, -149, -282, 297, 564, '#110916', 48, '#fffffd77', 1.6)
  box(c, -155, -153, 6, 55, '#f7d1dd', 3)
  box(c, -155, -90, 6, 55, '#f7d1dd', 3)
  box(c, 150, -105, 5, 95, '#ce929c', 3)
  c.save()
  c.beginPath()
  c.roundRect(-138, -271, 275, 541, 38)
  c.clip()
  place(c, -138, -271, 1, 0, () => coverArt(c, 275, 541, t, tr, titled))
  shape(c, 'M-153 -290H156L-145 141Z', grad(c, -123, -260, 93, -46, '#ffffff27','#ffffff04'))
  c.restore()
  box(c, -42, -259, 84, 24, '#0a0811', 14)
  circle(c, 26, -247, 5.5, '#292139')
  circle(c, 24, -249, 1.8, '#7571a3')
  box(c, -47, 244, 94, 6, '#fff4e7', 4)
}
function publishing(c, t, tr) {
  const preview = slide(t, 11.08, 1.04)
  const spread = slide(t, 4.91, 1.07)
  const formats = spread - preview
  const queue = slide(t, 17.26, .82)
  const tx = '#ffe8d6'
  const pink = '#ff83ae'
  const yellow = '#ffe584'
  box(c, 0, 0, 1440, 900, grad(c, 0, 0, 1440, 870, '#230828', '#5c1545', '#371037', '#200c28'))
  glow(c, 1059 - 739 * preview, 347, 680, '#e53367bd')
  const cx = 1044 - 322 * spread - 401 * preview
  for (let i = 0; i < 7; i++) {
    const r = 250 + (i + t * .53) % 7 * 56
    circle(c, cx, 367, r, null, '#ffb7ce2c', 1.8)
  }
  layer(c, 1 - slide(t, 4.76, .45), () => {
    type(c, 'Ka.Motiv', 83, 276, 144, tx, 650, 900, bold, 'left', -7)
    type(c, 'AUTOMATION', 87, 392, 83, '#ff9fc5', 634, 900, sans, 'left', -4)
    type(c, tr('Публикация видео','Տեսանյութերի հրապարակում','Publishing video'), 91, 550, 39, tx, 530, 500)
    place(c, 659, 553, 1, -.3 + .1 * Math.sin(t), () => {
      circle(c, 0, 0, 52, yellow)
      iconArrow(c, 0, 0, 1, -.48, '#420930')
    })
    star(c, 848, 145, 57, 29, 11, t * .38, yellow)
    star(c, 1259, 582, 60, 21, 5, -.61 * t, pink)
  })
  const names = ['Instagram','TikTok','YouTube']
  layer(c, slide(formats, .6, .4), () => {
    type(c, 'SOCIAL AUTOMATION', 721, 126, 47, tx, 1170, 900, bold, 'center', -1.1)
    for (let i = 0; i < 2; i++) {
      const x = 722 + formats * (i ? 432 : -432)
      const w = i ? 220 : 353
      const h = i ? 392 : 353
      place(c, x, 384, .84 + .045 * Math.sin(t + i), .14 * (i ? 1 : -1) * (1 - formats), () => {
        box(c, -w / 2 - 6, -h / 2 - 6, w + 12, h + 12, '#ffdace', 7)
        place(c, -w / 2, -h / 2, 1, 0, () => coverArt(c, w, h, t, tr, false))
      })
    }
    names.forEach((name, i) => type(c, name, 290 + i * 432, 643, 34, tx, 382, 600, sans, 'center'))
  })
  place(c, cx, 377 + 8 * Math.cos(t * 1.47), .952 - .226 * formats + .006 * Math.cos(t),
    (.123 + .032 * Math.cos(t)) * (1 - formats - preview * 1.35), () => phone(c, t, tr, t >= 12.5))
  layer(c, slide(preview, .69, .31), () => {
    type(c, 'Ka.Motiv', 631, 158, 51, tx, 702, 900, bold, 'left', -1.2)
    layer(c, 1 - slide(queue, 0, .47), () => {
      type(c, tr('Подпись к ролику','Տեսանյութի նկարագրություն','Video caption'), 633, 275, 31, pink, 687, 500)
      const caption = tr('План публикаций','Հրապարակումների պլան','Publishing schedule')
      const progress = slide(t, 12.45, 1.58)
      type(c, caption.slice(0, Math.floor(caption.length * progress)), 632, 364, 55, tx, 679, 700, sans, 'left', -1.5)
      line(c, '#ffa9c085', 2, 634, 429, 1330, 429)
      const checks = [tr('Обложка','Շապիկ','Cover'), tr('Подпись','Նկարագրություն','Caption')]
      checks.forEach((item, i) => {
        const p = slide(t, 14.44 + i * 1.15, .72)
        const dx = 652 + 333 * i
        circle(c, dx, 538, 27, p ? yellow : null, yellow, 2)
        check(c, dx, 538, 29, '#4e1642', p)
        type(c, item, dx + 47, 538, 31, tx, 266, 500)
      })
    })
    layer(c, slide(queue, .47, .53), () => {
      type(c, tr('Очередь публикаций','Հրապարակման հերթ','Publishing queue'), 631, 252, 43, yellow, 683, 600)
      const times = ['09:00','13:00','18:00']
      names.forEach((name, i) => {
        const p = slide(t, 18.11 + i * 1.13, .46)
        const dx = 632 + (1 - p) * 86
        const y = 311 + i * 113
        layer(c, p, () => {
          box(c, dx, y, 680, 91, '#340b31db', 23, '#ffadd689', 1.8)
          circle(c, dx + 50, y + 45, 22, null, yellow, 3)
          line(c, yellow, 3, dx + 50, y + 31, dx + 50, y + 45, dx + 61, y + 50)
          type(c, name, dx + 104, y + 46, 32, tx, 381, 500)
          type(c, times[i], dx + 631, y + 47, 39, yellow, 160, 500, mono, 'right')
        })
      })
    })
  })
}


// 08 • A contact travels along a three-stop sales workflow.
function salesIcon(c, id, stroke) {
  if (id === 0) {
    shape(c, 'M-42 -29L42 -29L42 28H-42Z M-40 -26L0 4L40 -26M-41 27L-10 -3M41 27L10 -3', null, stroke, 6)
  } else if (id === 1) {
    circle(c, 0, -21, 19, null, stroke, 6)
    shape(c, 'M-36 34V27Q-36 8 -14 8H14Q36 8 36 27V34Z', null, stroke, 6)
  } else {
    box(c, -38, -31, 76, 66, null, 8, stroke, 5)
    line(c, stroke, 5, -38, -10, 38, -10)
    line(c, stroke, 5, -19, -39, -19, -24)
    line(c, stroke, 5, 19, -39, 19, -24)
    check(c, 0, 13, 28, stroke)
  }
}
function sales(c, t, tr, shot, p) {
  const lime = '#c7ef63'
  const white = '#eeefe9'
  const dark = '#111710'
  const board = slide(t,5.13,.7)
  const detail = slide(t,17.1,.62)
  const assign = shot===1?slide(p,.27,.25):shot===2?1:shot===4?slide(p,0,.35):shot===5?1:0
  const schedule = shot===1?slide(p,.64,.26):shot===2?slide(p,0,.5):shot===5?1:0
  const tag = tr('Управление продажами','Վաճառքի կառավարում','Sales management')
  box(c, 0, 0, 1440, 900, grad(c, 0, 0, 1353, 900, '#14191b','#161b16','#050a0b'))
  glow(c, 1072, 396, 711, '#9aae3d41')
  for (let i = 0; i < 16; i++) {
    const x = 68 + i * 87
    line(c, '#caf98917', 1.25, x, 80, x, 705)
  }
  for (let i = 0; i < 8; i++) line(c, '#caf98917', 1.25, 68, 87 * i + 86, 1373, 87 * i + 86)
  layer(c, 1 - slide(t, 4.88, .58), () => {
    place(c, 1079, 377, .91 + .035 * Math.sin(t * .85), -.43 + .08 * Math.sin(t), () => {
      for (let j = 0; j < 39; j++) {
        const d = (j + (t * 3.8) % 1) / 39
        const r = 53 + d * d * 299
        const x = Math.cos(d * 6 - .32 * t) * 44
        const y = Math.sin(d * 5 - .54 * t) * 49
        const color = grad(c, x - r, y - r, x + r, y + r, '#edff9d', '#79ad20', '#2e572f', '#cff780')
        place(c, x, y, 1, d * 1.25 + t * .37, () => {
          oval(c, 0, 0, r * .79, r, null, color, 1.37 + d)
        })
      }
      circle(c, 0, 0, 91, dark, lime, 3.5)
      circle(c, 0, 0, 78, lime)
      iconArrow(c, 0, 0, 2.05, -.31, dark)
    })
    type(c, 'CRM', 83, 213, 222, white, 618, 900, bold, 'left', -9)
    type(c, '& SALES', 87, 406, 143, lime, 673, 900, bold, 'left', -6)
    line(c, '#dbf5ac6b', 2, 93, 526, 687, 526)
    type(c, tag, 93, 588, 42, white, 493, 500)
    for (let i = 0; i < 3; i++) {
      const opacity = .33 + .66 * Math.sin(2.6 * t - i * .84) ** 2
      layer(c, opacity, () => {
        place(c, 624 + i * 24, 587, 1, 0, () => shape(c, 'M-8 -17L10 0L-8 17Z', lime))
      })
    }
  })
  layer(c, board, () => {
    type(c, 'CRM & SALES', 92, 137, 61, white, 552, 900, bold, 'left', -3)
    const overview=shot===5
    const stages=overview?
      [tr('Заявки','Հայտեր','Enquiries'),tr('В работе','Ընթացքում','In progress'),tr('Сделки','Գործարքներ','Deals')]:
      shot===2?[tr('Сайт','Կայք','Website'),'CRM',tr('Календарь','Օրացույց','Calendar')]:
      [tr('Заявка','Հայտ','Enquiry'),tr('Менеджер','Մենեջեր','Owner'),tr('Встреча','Հանդիպում','Meeting')]
    const headings=[tag,tr('Воронка продаж','Վաճառքի ձագար','Sales funnel'),
      tr('Автоматизация задач','Առաջադրանքների ավտոմատացում','Task automation'),
      tr('Учёт заявок','Հայտերի գրանցում','Enquiry tracking'),
      tr('Ответственный за сделку','Գործարքի պատասխանատուն','Deal owner'),
      tr('Обзор продаж','Վաճառքի ամփոփում','Sales overview')]
    type(c,headings[shot],1337,138,36,lime,673,500,sans,'right')
    const x = [248,720,1192]
    const y = 311 - detail * 33
    line(c, '#475047', 5, x[0], y, x[2], y)
    const pos = mix(x[0],x[2],(assign + schedule) / 2)
    line(c, lime, 5, x[0], y, pos, y)
    for (let j = 0; j < 2; j++) {
      for (let k = 0; k < 4; k++) {
        const px = x[j] + 104 + ((t * 37 + k * 66) % 264)
        iconArrow(c, px, y, .31, 0, px < pos ? '#f9ffe3' : '#818875')
      }
    }
    for (let i = 0; i < 3; i++) {
      const filled = [1, assign, schedule][i]
      const active = cap(1 - Math.abs(x[i] - pos) / 350)
      if (active > .02) glow(c, x[i], y, 172, '#9de94759')
      place(c, x[i], y, (1 - .18 * detail) * (1 + .13 * active), 0, () => {
        circle(c, 0, 0, 75, '#152118', filled > .53 ? lime : '#5a685d', 2)
        circle(c, 0, 0, 65, filled > .5 ? lime : '#263428')
        salesIcon(c, i, filled > .5 ? dark : '#99a492')
      })
      type(c, stages[i], x[i], y + 115 - detail * 16, 32, filled > .48 ? white : '#a1ac9e', 335, 600, sans, 'center')
    }
    layer(c, 1 - slide(detail, 0, .45), () => {
      const centre = mix(344, 1096, (assign + schedule) / 2)
      const y = 570 + Math.cos(t * 1.5) * 4
      const who = schedule > .45 ? 2 : assign > .45 ? 1 : 0
      let title = [tr('Нужна CRM','Պետք է CRM','CRM request'),tr('Звонок клиенту','Զանգ հաճախորդին','Call the customer'), tr('Показ CRM','CRM-ի ցուցադրում','CRM walkthrough')][who]
      let note = [tr('Новое обращение','Նոր հարցում','New enquiry'),tr('Ответственный назначен','Պատասխանատուն նշանակված է','Owner assigned'),tr('Напоминание  ·  11:00','Հիշեցում  ·  11:00','Reminder  ·  11:00')][who]
      if(shot===2){
        title=tr('Создать задачу','Ստեղծել առաջադրանք','Create a task')
        note=tr('Автонапоминание','Ավտոմատ հիշեցում','Automatic reminder')
      }
      box(c, centre - 249, y - 71, 498, 142, '#060b08aa', 24)
      box(c, centre - 249, y - 81, 498, 142, '#263327', 24, '#c3ed749e', 2.5)
      type(c, title, centre - 208, y - 29, 35, white, 413, 600)
      type(c, note, centre - 208, y + 22, 25, lime, 410, 500)
      const click = slide(t, 9, .52)
      layer(c, span(t, 6.5, 11.8, .46), () => {
        browserPointer(c, 690 + 124 * click, 361 - 24 * click, slide(t, 9.3, .57))
      })
    })
    layer(c, slide(detail, .45, .55), () => {
      const rows=[tr('Связаться','Կապ հաստատել','Contact'),tr('Уточнить задачу','Հստակեցնել խնդիրը','Define the need'),tr('Согласовать условия','Համաձայնեցնել պայմանները','Agree on terms')]
      for(let i=0;i<3;i++){
        const x=248+i*472
        type(c,rows[i],x,500,34,white,405,600,sans,'center')
        box(c,x-158,552,316,12,'#394735',6)
        box(c,x-158,552,316*slide(p,i*.2,.32),12,lime,6)
      }
      type(c,tr('Воронка продаж','Վաճառքի ձագար','Sales funnel'),720,631,26,lime,730,400,sans,'center')
    })
  })
}


function videoSocial(c,t,tr,shot,p,lang){
  if(shot<4){
    const labels=[
      tr('Создание и публикация','Ստեղծում և հրապարակում','Production & publishing'),
      tr('ИИ и автоматизация','Ստեղծում և հրապարակում','AI automation'),
      tr('Идея  →  Сценарий  →  Монтаж','Գաղափար  →  Սցենար  →  Մոնտաժ','Idea  →  Script  →  Edit'),
      tr('Озвучка  /  Субтитры  /  Графика','Ձայն  /  Ենթագրեր  /  Գրաֆիկա','Voice  /  Captions  /  Graphics')
    ]
    if(lang==='hy')labels[0]='Արհեստական բանականություն'
    const editKeys=[0,3,5.5,10,19.2]
    editing(c,mix(editKeys[shot],editKeys[shot+1],p),tr,labels[shot])
    if(shot===3&&p<.38)waveform(c,302,135,205,45,t,'#6cf3cd',42)
    return
  }
  if(shot<7){
    const clock=shot===4?p*4.7:shot===5?mix(12,18.55,p):mix(18.55,22.18,p)
    publishing(c,clock,tr)
    return
  }
  box(c,0,0,1440,900,grad(c,0,0,1290,830,'#34102e','#21152c','#101421'))
  glow(c,690,333,634,'#9d214d67')
  type(c,'Ka.Motiv',95,162,76,'#fff2e1',500,900,bold,'left',-3)
  type(c,tr('Автоматический цикл','Ավտոմատացված ցիկլ','Automated workflow'),1340,165,41,'#ffd29c',679,600,sans,'right')
  const stages=[tr('Сценарий','Սցենար','Script'),tr('Монтаж','Մոնտաժ','Editing'),tr('Озвучка','Ձայնավորում','Voice-over'),tr('Публикация','Հրապարակում','Publishing')]
  const a=slide(p,0,.84)
  line(c,'#90526c',4,216,421,1224,421)
  line(c,'#ffd67e',5,216,421,216+a*1008,421)
  stages.forEach((label,i)=>{
    const x=216+336*i, done=slide(p,.2*i,.16)
    circle(c,x,421,79,'#301533','#ff99c4',3)
    dial(c,x,421,78,done,'#ffdc86',8)
    if(done<.6)type(c,'0'+(i+1),x,421,42,'#ffb699',110,700,mono,'center')
    else check(c,x,421,59,'#ffdc86',slide(done,.58,.4))
    type(c,label,x,568,37,'#fff2e1',294,600,sans,'center')
  })
}

function ecosystemFilm(c,t,tr,shot){
  const labels=[
    tr('Контент','Բովանդակություն','Content'),tr('Сайт','Կայք','Website'),
    'CRM',tr('Продажи','Վաճառք','Sales'),
    tr('Финансы','Ֆինանսներ','Finance'),tr('Аналитика','Վերլուծություն','Insights')
  ]
  const gold='#e8bd76'
  box(c,0,0,1440,900,radial(c,720,380,840,'#432d1d','#100d0d','#060710'))
  const points=labels.map((_,i)=>{
    const a=TAU*(i-1)/6-.52
    return [720+477*Math.cos(a),391+241*Math.sin(a)]
  })
  const active=[[],[0,1,2,3,4,5],[0],[1],[2,3],[4,5],[0,1,2,3,4,5]][shot]
  const center=[720,390]
  points.forEach(([x,y],i)=>{
    const [u,v]=points[(i+1)%6]
    if(shot===0)return
    const flow=(t*.32+i*.07)%1
    line(c,'#c7924a50',2,x,y,...center)
    line(c,'#f6cd816e',2,x,y,u,v)
    circle(c,mix(x,u,flow),mix(y,v,flow),4,gold)
  })
  for(let i=0;i<5;i++) circle(c,...center,97+i*10+4*Math.sin(t+i*.57),null,'#eac98853',1.3)
  type(c,shot===0?'06':tr('БИЗНЕС','ԲԻԶՆԵՍ','BUSINESS'),720,385,33,'#ffebbd',183,700,sans,'center')
  type(c,shot===0?tr('ЗАДАЧ','ԽՆԴԻՐ','TASKS'):'ECOSYSTEM',720,424,18,gold,169,500,mono,'center',3)
  points.forEach(([x,y],i)=>{
    const on=active.includes(i)
    box(c,x-142,y-40,284,80,on?'#ecc482':'#211917',40,gold,2)
    type(c,labels[i],x,y,28,on?'#251708':'#ffe9c0',247,600,sans,'center')
  })
}
