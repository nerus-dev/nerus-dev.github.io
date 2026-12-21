// A little winter rooftop runner. All artwork uses the same 360 x 225 pixel grid.
const W = 360, H = 225, FLOOR = 185, HERO = 80
const SAVE_KEY = 'suren.runner.best.v1'
const labels = {
  en: ['Click or press Space to start and jump', 'Tap or press Space to retry', 'Personal best', 'Score', 'Best'],
  ru: ['Старт и прыжок — клик или пробел', 'Ещё раз — клик или пробел', 'Новый рекорд', 'Счёт', 'Рекорд'],
  hy: ['Սկսելու և ցատկելու համար սեղմեք էկրանին կամ բացատը', 'Կրկնելու համար հպեք կամ սեղմեք բացատը', 'Նոր ռեկորդ', 'Միավոր', 'Ռեկորդ'],
}
const touchLabels = {
  en: ['Tap to start and jump', 'Tap to play again'],
  ru: ['Коснитесь, чтобы начать', 'Коснитесь, чтобы повторить'],
  hy: ['Հպեք՝ խաղը սկսելու համար', 'Հպեք՝ կրկնելու համար'],
}
const tau = Math.PI * 2
const round = Math.round
const mod = (x, n) => ((x % n) + n) % n
function randomSource(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296)
}
function layer(w = W, h = H) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false
  return ctx
}

// Scan-convert the silhouettes rather than smoothing diagonal edges.
function box(c, color, x, y, w = 1, h = 1) {
  c.fillStyle = color
  c.fillRect(round(x), round(y), round(w), round(h))
}
function poly(c, color, points) {
  let low = Infinity, high = -Infinity
  for (let i = 1; i < points.length; i += 2) {
    low = Math.min(low, points[i])
    high = Math.max(high, points[i])
  }
  c.fillStyle = color
  for (let y = Math.floor(low); y < high; y++) {
    const xs = []
    for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) {
      const a = points[i + 1], b = points[j + 1]
      if ((a > y + 0.5) !== (b > y + 0.5)) {
        xs.push(round(points[i] + (points[j] - points[i]) * (y + 0.5 - a) / (b - a)))
      }
    }
    xs.sort((a, b) => a - b)
    for (let i = 1; i < xs.length; i += 2) c.fillRect(xs[i - 1], y, xs[i] - xs[i - 1], 1)
  }
}
function oval(c, color, x, y, rx, ry) {
  c.fillStyle = color
  for (let dy = -ry; dy <= ry; dy++) {
    const r = round(rx * Math.sqrt(1 - (dy / (ry + 0.3)) ** 2))
    c.fillRect(round(x - r), round(y + dy), 2 * r + 1, 1)
  }
}
function fade(c, x, y, radius, color, edge) {
  const grad = c.createRadialGradient(x, y, 0, x, y, radius)
  grad.addColorStop(0, color)
  grad.addColorStop(1, edge)
  box(c, grad, x - radius, y - radius, radius * 2, radius * 2)
}
function spark(c, x, y, color, size = 1) {
  box(c, color, x - size, y, size * 2 + 1)
  box(c, color, x, y - size, 1, size * 2 + 1)
}

function sky(night = false) {
  let c = layer()
  const rand = randomSource(732)
  const grad = c.createLinearGradient(0, 0, 0, 139)
  const stops = night
    ? [[0, '#060d28'], [0.25, '#162c62'], [0.57, '#33588d'], [0.86, '#875999'], [1, '#f37d9b']]
    : [[0, '#12173e'], [0.21, '#2c3477'], [0.45, '#8752a1'],
      [0.65, '#ef7096'], [0.8, '#ffac87'], [1, '#ffdb93']]
  for (const [y, color] of stops) grad.addColorStop(y, color)
  box(c, grad, 0, 0, W, H)
  if (!night) fade(c, 263, 92, 115, '#ffb96abf', '#f5636b00')
  for (let i = 0; i < 130; i++) {
    const x = rand() * W, y = rand() ** 1.4 * 72
    box(c, rand() < 0.8 ? '#c5d6ff63' : '#ffe3c8af', x, y)
  }
  for (const [x, y] of [[41, 47], [89, 18], [128, 38], [219, 20], [304, 49], [343, 34]]) {
    spark(c, x, y, '#ead3ffca')
    box(c, '#fffceb', x, y)
  }
  if (night) {
    const stars = randomSource(39)
    for (let i = 0; i < 180; i++) {
      const x = stars() * W, y = stars() * 99
      box(c, i % 3 ? '#d5f4ff90' : '#fff2cea0', x, y)
    }
    fade(c, 253, 42, 57, '#85caff8c', '#70b1ff00')
    const moon = layer(40, 40)
    oval(moon, '#fcfde3', 20, 20, 16, 16)
    oval(moon, '#d7e9ec', 10, 22, 2, 2)
    oval(moon, '#d7e9ec', 20, 31, 3, 2)
    moon.globalCompositeOperation = 'destination-out'
    oval(moon, '#000', 28, 12, 17, 17)
    c.drawImage(moon.canvas, 233, 22)
  } else {
    fade(c, 265, 91, 55, '#ffdb87', '#ffb44c00')
    oval(c, '#fff4b2', 265, 91, 23, 23)
    oval(c, '#fffbd3', 265, 90, 22, 22)
    box(c, '#ffcb89', 240, 98, 50, 2)
    box(c, '#ffb58c', 241, 103, 50, 3)
    box(c, '#ffae8f', 246, 109, 40, 3)
  }
  // Thin ribbons of lit clouds extending away from the setting sun.
  for (const [x, y, w, h] of [[-5, 38, 82, 5], [61, 45, 42, 3], [128, 26, 58, 2],
    [213, 50, 32, 2], [306, 43, 69, 4], [311, 65, 82, 7], [265, 61, 34, 2], [-5, 70, 107, 6],
    [55, 83, 94, 3], [84, 61, 41, 3], [216, 81, 42, 2], [270, 91, 83, 2], [35, 93, 64, 4]]) {
    const color = night ? '#586ea7' : y < 55 ? '#9965ae' : y < 80 ? '#f285a3' : '#ffb983'
    const light = night ? '#a8a5d7' : y < 55 ? '#f38db288' : y < 80 ? '#ffc49fbd' : '#ffe1a4'
    c.globalAlpha = night ? 0.35 : y < 50 ? 0.58 : 0.9
    for (let j = 0; j < 13; j++) {
      const dx = rand() * w, dy = Math.floor(rand() * h)
      box(c, color, x + dx - 2, y + dy, rand() * (w / 3) + 2, h - dy)
    }
    box(c, light, x + w * 0.16, y + h, w * 0.84)
    box(c, light, x + w + 6, y + h, w * 0.17)
    box(c, light, x + w * 0.7, y + h + 3, rand() * w * 0.3)
    c.globalAlpha = 1
  }
  // Foothills, then the two volcanic peaks with blue and peach snow fields.
  const backdrop = c
  c = layer()
  poly(c, '#9f6093', [0, 88, 34, 108, 61, 98, 83, 108, 166, 67, 241, 118,
    267, 111, 287, 109, 310, 85, 346, 108, 360, 104, 360, 160, 0, 160])
  poly(c, '#7a5595', [249, 132, 289, 107, 299, 100, 313, 83, 318, 82, 337, 101, 350, 108, 369, 112, 369, 139])
  poly(c, '#55508a', [252, 133, 287, 108, 299, 100, 313, 83, 318, 82, 315, 91,
    324, 103, 316, 98, 316, 109, 327, 122, 315, 115, 300, 129])
  poly(c, '#ffb39d', [291, 106, 302, 96, 313, 83, 318, 82, 334, 99, 325, 93,
    328, 99, 316, 91, 312, 96, 312, 90, 303, 101, 305, 96])
  poly(c, '#fbdbaf', [309, 87, 313, 83, 318, 82, 326, 90, 318, 86, 315, 87, 316, 84])
  poly(c, '#514487', [26, 132, 47, 119, 82, 108, 102, 97, 117, 93, 134, 83, 143, 81,
    164, 64, 174, 54, 181, 54, 185, 51, 194, 53, 199, 59, 210, 64, 218, 75, 228, 80,
    235, 89, 242, 90, 260, 104, 296, 120, 331, 139, 56, 152])
  poly(c, '#7561a8', [63, 117, 86, 107, 101, 99, 119, 93, 140, 81, 166, 64, 176, 55,
    185, 52, 181, 69, 166, 79, 174, 65, 152, 83, 154, 84, 124, 104, 138, 89, 94, 112])
  poly(c, '#a388c6', [77, 110, 123, 91, 142, 81, 163, 64, 174, 54, 181, 54, 185, 51,
    194, 53, 199, 59, 210, 64, 219, 75, 238, 95, 227, 87, 228, 92, 218, 81, 214, 81,
    203, 72, 207, 84, 198, 76, 192, 74, 194, 86, 184, 73, 170, 92, 177, 76, 161, 90,
    167, 80, 143, 98, 166, 72, 146, 84, 140, 84, 118, 100, 125, 93])
  poly(c, '#dcc1d4', [127, 91, 142, 81, 163, 64, 174, 54, 181, 54, 185, 51,
    194, 53, 200, 59, 211, 65, 220, 78, 206, 69, 209, 74, 192, 63, 192, 69, 189, 63,
    180, 72, 183, 63, 173, 73, 176, 64, 165, 70, 168, 66, 148, 81, 148, 79])
  poly(c, '#ffebc5', [151, 75, 166, 62, 174, 54, 181, 54, 185, 51, 194, 53,
    199, 59, 210, 64, 214, 70, 204, 65, 204, 68, 195, 61, 192, 63, 190, 57, 187, 58,
    186, 55, 179, 60, 182, 56, 174, 58, 168, 64, 169, 61])
  poly(c, '#fa999f', [194, 54, 210, 64, 218, 75, 228, 80, 235, 89, 242, 90, 261, 104,
    284, 115, 259, 109, 238, 96, 247, 105, 226, 93, 215, 80, 219, 89, 207, 73, 202, 71, 204, 69])
  poly(c, '#d776a2', [194, 68, 207, 77, 218, 91, 225, 94, 247, 114, 224, 101, 224, 105,
    207, 87, 207, 93, 200, 78, 195, 76, 201, 87])
  for (let i = 0; i < 72; i++) {
    const y = 72 + rand() * 49, side = rand() < 0.4 ? 1 : -1
    const x = 185 + (y - 53) * rand() * 1.12 * side
    const dx = (2 + rand() * 10) * side
    poly(c, side < 0 ? '#dcb3dd40' : '#ffb4a75c', [x, y, x + dx, y + 8, x + dx + 3, y + 8])
  }
  const mist = c.createLinearGradient(0, 80, 0, 139)
  mist.addColorStop(0, '#fb91b000')
  mist.addColorStop(1, '#fc94adbc')
  box(c, mist, 0, 80, W, 59)
  if (night) {
    c.globalCompositeOperation = 'source-atop'
    const shade = c.createLinearGradient(0, 54, 0, 117)
    shade.addColorStop(0, '#4060b586')
    shade.addColorStop(1, '#061b50b0')
    box(c, shade, 0, 0, W, H)
  }
  backdrop.drawImage(c.canvas, 0, 0)
  return backdrop.canvas
}

function ridge() {
  const c = layer(720), rand = randomSource(5)
  for (let x = 0; x < 720; x++) {
    const y = 120 + Math.cos(x * tau / 180) * 7 + Math.sin(x * tau / 80) * 3 + rand() * 1.5
    box(c, '#785091', x, y, 1, 65)
    if (rand() < 0.47) box(c, '#ec93aa', x, y + rand() * 14, rand() * 2, 1)
  }
  return c.canvas
}

function city(near) {
  const c = layer(864), rand = randomSource(near ? 314 : 210)
  const dark = near ? '#222453' : '#50407c'
  const face = near ? '#38356c' : '#694d8a'
  const light = near ? '#7972a3' : '#a771a1'
  const glass = near ? ['#fbac73', '#ffdfa1', '#c17a86', '#f48968', '#7d7aa9']
    : ['#f69594', '#ffbe93', '#dfa0ad', '#bc7c9b', '#8a689d']
  let x = 0
  while (x < 864) {
    const width = near ? 16 + Math.floor(rand() * 20) : 6 + Math.floor(rand() * 14)
    const y = round((near ? 141 : 120) + rand() * (near ? 28 : 22))
    box(c, dark, x, y, width, H - y)
    box(c, face, x + 3, y, width - 3, H - y)
    if (rand() < 0.45) {
      box(c, dark, x + 2, y - 3, width / 2, 3)
      box(c, light, x + 2, y - 3, width / 2)
    }
    box(c, light, x + 2, y, width - 2)
    if (near && rand() < 0.35) {
      const poleX = x + round(width / 2)
      box(c, dark, poleX, y - 10, 1, 10)
      box(c, dark, poleX - 3, y - 8, 8)
      box(c, dark, poleX - 2, y - 6, 5)
    }
    const step = near ? 5 : 3
    for (let row = y + 3; row < (near ? FLOOR : 167); row += step) {
      for (let col = x + (near ? 5 : 3); col < x + width - 2; col += step) {
        box(c, rand() < 0.46 ? dark : glass[Math.floor(rand() * glass.length)],
          col, row, near ? 2 : 1, near ? 2 : 1)
      }
    }
    x += width
  }
  if (!near) {
    // A thin red-and-white broadcast tower on the far ridge.
    for (const x of [45, 495]) {
      poly(c, dark, [x - 6, 138, x - 1, 91, x + 1, 91, x + 6, 138])
      box(c, '#4b4177', x, 77, 1, 19)
      for (let i = 0; i < 6; i++) {
        const w = 1 + Math.floor(i / 2)
        box(c, '#e88799', x - w, 91 + i * 6, w * 2 + 1, 2)
      }
      box(c, dark, x - 5, 99, 11, 3)
      box(c, '#ed98a5', x - 4, 99, 9)
      fade(c, x, 78, 6, '#ff7975cc', '#f7808500')
      box(c, '#fff3ae', x, 77)
    }
  } else {
    for (const x of [236, 656]) {
      // Tiered colonnades and a curved roof recalling the opera house.
      oval(c, '#312657', x, 147, 32, 14)
      oval(c, '#b884ad', x, 144, 28, 11)
      oval(c, '#554276', x, 146, 28, 11)
      box(c, dark, x - 30, 145, 60, 29)
      box(c, '#da89a0', x - 31, 144, 62, 2)
      box(c, '#6a4c7e', x - 30, 147, 60)
      for (let k = -25; k <= 25; k += 5) {
        box(c, '#c67481', x + k, 149, 3, 10)
        box(c, '#ffd487', x + k, 151, 2, 6)
      }
      box(c, '#c8758e', x - 34, 159, 68, 2)
      box(c, dark, x - 34, 161, 68, 17)
      for (let k = -30; k <= 30; k += 6) {
        box(c, '#7c577f', x + k - 1, 162, 4, 8)
        box(c, '#ffbd7f', x + k, 164, 2, 6)
      }
    }
    for (const x of [140, 376, 579, 819]) {
      box(c, dark, x - 9, 141, 19, 41)
      poly(c, dark, [x - 12, 143, x, 119, x + 13, 143])
      poly(c, '#ab648b', [x, 119, x + 13, 143, x + 3, 143])
      box(c, '#9e658c', x - 9, 143, 19)
      box(c, '#9e658c', x - 9, 156, 19)
      box(c, dark, x, 114, 1, 6)
      box(c, dark, x - 2, 116, 5)
      for (let k = -6; k < 9; k += 4) {
        box(c, '#694974', x + k, 146, 2, 9)
        box(c, '#f3a16f', x + k, 147, 1, 6)
      }
    }
  }
  return c.canvas
}

function parapet() {
  const c = layer(720), rand = randomSource(382)
  for (let x = 0; x < 720; x += 40) {
    const y = 166 + round(rand() * 13)
    box(c, '#161a43', x, y, 40, H - y)
    box(c, '#292958', x + 4, y + 2, 36, 5)
    box(c, '#69618e', x, y, 40, 1)
    if (rand() < 0.55) {
      box(c, '#161a43', x + 4, y - 6, 6, 6)
      box(c, '#5d5783', x + 3, y - 6, 8)
    }
    for (let k = 0; k < 5; k++) {
      const amber = rand() < 0.38
      box(c, amber ? '#c6736f' : '#333262', x + k * 8 + 3, y + 4, 4, 6)
      if (amber) box(c, '#ffc97c', x + k * 8 + 3, y + 6, 2, 3)
    }
  }
  return c.canvas
}

function roof() {
  const c = layer(576, H - FLOOR), rand = randomSource(172)
  const glint = '#fef8f1'
  box(c, '#151735', 0, 0, 576, H - FLOOR)
  for (let x = 0; x < 576; x += 72) {
    box(c, '#292953', x + 1, 10, 69, 30)
    box(c, '#353361', x + 3, 14, 67, 26)
    box(c, '#1c1d48', x + 3, 16, 67, 24)
    for (let y = 0; y < 4; y++) {
      for (let i = 0; i < 4; i++) {
        box(c, rand() < 0.45 ? '#212450' : '#242650', x + 4 + 16 * i + (y % 2) * 4, 17 + y * 6, 14, 5)
      }
    }
    if (x % 144 === 0) {
      box(c, '#101632', x + 23, 20, 26, 24)
      box(c, '#565285', x + 22, 19, 28, 2)
      for (let i = 0; i < 3; i++) {
        box(c, '#ac5764', x + 26 + i * 7, 23, 5, 17)
        box(c, '#ed906a', x + 26 + i * 7, 27, 5, 13)
        box(c, '#fbb677', x + 26 + i * 7, 36, 5, 4)
      }
      box(c, '#391f4a', x + 24, 30, 24, 2)
      fade(c, x + 35, 37, 34, '#ff9c5525', '#ef6f5a00')
    }
  }
  box(c, '#736593', 0, 8, 576, 2)
  box(c, '#33315b', 0, 10, 576, 1)
  box(c, '#aea4ce', 0, 3, 576, 5)
  box(c, '#dedff8', 0, 1, 576, 4)
  box(c, glint, 0, 0, 576, 2)
  for (let i = 0; i < 86; i++) {
    const x = rand() * 576, y = 3 + rand() * 4
    box(c, '#8480b8', x, y, 2 + rand() * 10)
    box(c, '#f3ecfa', x + 2, y - 1, 4 + rand() * 7)
    if (rand() < 0.22) {
      const h = 8 + round(rand() * 9)
      poly(c, '#8b8cba', [x - 2, 5, x, h, x + 2, 5])
      box(c, '#d3def8', x - 1, 4, 1, h / 2)
    }
  }
  return c.canvas
}

function repeat(c, image, offset, top = 0) {
  const right = -mod(round(offset), image.width)
  c.drawImage(image, right, top)
  if (right + image.width < W) c.drawImage(image, right + image.width, top)
}

const ink = '#101534', shade = '#158890', jade = '#35c9ad', mint = '#8effce'
const milk = '#fff8cd', white = '#f9ffef'

function scarf(c, frame) {
  for (let part = 0; part < 2; part++) {
    const length = part === 0 ? 23 : 32
    for (let dx = length; dx > 0; dx--) {
      const dy = Math.sin(frame * Math.PI / 4 - dx * 0.29) * (dx / length) * 3.5
      const y = round(23 - dx * 0.25 + dy + (part ? 0 : 5))
      const x = -10 - dx
      box(c, ink, x, y - 1, 2, 7)
      box(c, part ? '#ef503a' : '#b33341', x, y, 2, 5)
      box(c, part ? '#ff8f35' : '#dc4539', x, y, 2, 3)
      box(c, dx === length - 4 || dx === length - 5 ? milk : '#ffb44c', x, y, 2, dx === length - 4 ? 5 : 1)
    }
  }
}

// Eight poses share their silhouette, with independently timed scarf, feet and eyes.
function raptor(frame, pose, blink = false) {
  const c = layer(84, 56)
  const idle = pose === 'idle', crash = pose === 'hit', air = pose !== 'run' && !crash && !idle
  const rise = pose === 'rise', fall = pose === 'fall'
  const phase = frame * Math.PI / 4
  c.translate(46, 2)
  const bob = idle ? -round((1-Math.cos(phase))*.5) : air || crash ? 0 : -round(1.4 * Math.abs(Math.sin(phase)))
  const foot = (near) => {
    const swing = near ? 1 : -1
    const x = idle ? (near ? 3 : -11) : fall ? (near ? 6 : -11) : air ? (near ? -14 : 10) : crash ? (near ? -9 : 4)
      : round(Math.cos(phase) * 10 * swing) - 3
    const lift = fall ? (near ? 0 : 4) : rise ? (near ? 1 : 5) : air ? (near ? 4 : 6)
      : crash || idle ? 0 : round(Math.max(0, Math.sin(phase) * swing * 6))
    const y = 49 - lift
    poly(c, ink, [-10, 35 + bob, x - 4, y - 4, x - 4, y, x + 9, y, x + 9, y - 4,
      x + 4, y - 5, 3, 35 + bob])
    poly(c, near ? jade : shade, [-8, 36 + bob, x - 2, y - 4, x - 2, y - 2, x + 7, y - 2,
      x + 6, y - 4, x + 3, y - 4, 1, 36 + bob])
    box(c, near ? mint : '#54ccba', x + 5, y - 4, 2, 2)
    box(c, near ? mint : '#54ccba', x + 2, y - 4, 2, 2)
  }
  foot(false)
  c.save()
  c.translate(0, bob)
  // Tapered, upturned tail and a row of alternating turquoise spines.
  poly(c, ink, [-38, 27, -34, 27, -26, 32, -20, 31, -20, 28, -16, 29,
    -16, 24, -10, 25, -7, 21, 9, 23, 12, 29, 11, 37, 6, 42,
    -8, 43, -17, 41, -26, 41, -34, 37, -38, 32])
  poly(c, shade, [-36, 29, -27, 34, -20, 33, -18, 30, -13, 31, -15, 26,
    -9, 27, 0, 24, 9, 27, 9, 37, 6, 40, -9, 41, -17, 39, -25, 39, -32, 36])
  poly(c, jade, [-36, 29, -28, 34, -20, 34, -16, 32, -12, 28, -4, 25,
    7, 28, 7, 37, -5, 39, -16, 37, -26, 38, -32, 35])
  poly(c, mint, [-35, 29, -27, 34, -20, 34, -12, 28, -9, 29, -17, 35, -28, 36, -33, 33])
  poly(c, milk, [4, 26, 9, 27, 10, 32, 8, 38, 4, 40, -4, 40, 0, 38, 3, 33])
  box(c, shade, -14, 33, 3, 2)
  box(c, shade, -10, 30, 2, 2)
  box(c, shade, -22, 35, 3, 2)
  c.restore()
  foot(true)
  c.translate(0, bob + (crash ? 4 : 0))
  scarf(c, frame)
  // Swept-back crest, brow and broad muzzle.
  poly(c, ink, [-11, 18, -16, 14, -16, 10, -11, 10, -14, 4, -10, 4, -5, 6,
    -7, 0, -1, 0, 4, 3, 14, 3, 19, 6, 20, 11, 26, 11, 30, 14,
    30, 21, 27, 24, 22, 26, 4, 26, -7, 25, -11, 21])
  poly(c, shade, [-10, 17, -14, 12, -8, 13, -11, 6, -3, 8, -4, 2, 2, 5,
    13, 5, 17, 7, 19, 13, 25, 13, 28, 15, 28, 20, 24, 23, 0, 24, -9, 21])
  poly(c, jade, [-8, 13, -6, 9, -1, 6, 8, 5, 14, 6, 17, 8, 18, 13, 25, 13,
    28, 15, 28, 19, 24, 23, -3, 23, -8, 19])
  poly(c, mint, [-6, 15, -5, 11, -1, 7, 7, 5, 13, 5, 17, 8, 18, 13, 25, 13,
    28, 15, 28, 19, 13, 22, 6, 19, 2, 16])
  box(c, white, 4, 5, 9)
  box(c, white, 0, 6, 5)
  box(c, '#93ffda', -4, 9, 2, 2)
  box(c, shade, -6, 13, 2, 2)
  box(c, shade, -2, 11, 2, 2)
  poly(c, milk, [-4, 19, 3, 18, 11, 18, 19, 15, 26, 15, 28, 17, 28, 20, 25, 23,
    20, 24, 6, 24, 0, 22])
  if (blink || crash) {
    box(c, ink, 6, 13, 7, 2)
    if (crash) {
      box(c, ink, 5, 11, 3, 2)
      box(c, ink, 5, 15, 3, 2)
    }
  } else {
    box(c, ink, 7, 8, 5, 8)
    box(c, ink, 6, 9, 7, 6)
    box(c, white, 9, 9, 2, 2)
    box(c, '#396893', 7, 13, 2, 2)
    box(c, '#adf3f0', 8, 14)
  }
  box(c, '#fba07c', 1, 16, 5, 2)
  box(c, ink, 23, 14, 2, 2)
  box(c, ink, 14, 18, 2)
  box(c, ink, 15, 19, 12)
  box(c, ink, 26, 18, 2)
  if (!crash) {
    box(c, ink, 16, 20, 8, 2)
    box(c, '#f58076', 17, 21, 5)
    box(c, white, 22, 20, 2)
  }
  // Scarf knot, warm selvedge and little forearm.
  poly(c, ink, [-12, 20, -8, 20, -4, 23, 9, 24, 10, 29, 3, 31, -10, 28, -14, 25])
  poly(c, '#e6422e', [-11, 22, -8, 22, -4, 24, 7, 25, 8, 28, 2, 29, -9, 27, -12, 25])
  box(c, '#ffb12e', -8, 23, 4, 2)
  box(c, '#ff8c28', -4, 25, 12, 2)
  box(c, '#ffdf6a', 1, 25, 6, 1)
  const reach = fall ? 1 : air ? -3 : round(Math.sin(phase) * 1.5)
  const palm = air ? 17 : 11
  poly(c, ink, [-3, 31, 1, 30, 6, 32 + reach, palm, 31 + reach, palm, 36 + reach, 5, 38 + reach, -2, 36])
  poly(c, jade, [-4, 31, 0, 31, 5, 34 + reach, palm - 2, 33 + reach, palm - 2, 35 + reach, 4, 36 + reach, -3, 34])
  box(c, mint, palm - 4, 33 + reach, 3, 2)
  return c.canvas
}

function vent(kind) {
  const w = [18, 24, 16][kind], h = [22, 18, 29][kind]
  const c = layer(w + 6, h + 4)
  c.translate(3, 4)
  box(c, ink, 0, 1, w, h - 1)
  box(c, '#9a2a46', 2, 2, w - 4, h - 4)
  box(c, '#f05a47', 2, 2, w - 8, h - 6)
  box(c, '#ffa347', 2, 2, 2, h - 5)
  if (kind === 1) {
    for (let i = 0; i < 4; i++) box(c, '#4e2746', 5 + i * 4, 6, 2, 7)
  } else {
    box(c, '#ffc45b', 2, 8, w - 4, 5)
    for (let i = 0; i < 2; i++) poly(c, '#452949', [2 + i * 6, 13, 5 + i * 6, 8, 8 + i * 6, 8, 5 + i * 6, 13])
    box(c, '#5d2849', 4, 16, w - 10, 2)
    if (kind === 2) box(c, '#5d2849', 4, 20, w - 10, 2)
  }
  box(c, ink, -2, 0, w + 4, 5)
  box(c, '#9a5271', -1, 2, w + 2, 2)
  box(c, '#b4d6f4', -1, 0, w + 1, 2)
  box(c, white, 1, -1, w - 4, 2)
  box(c, white, 2, -2, 6)
  box(c, ink, -2, h - 3, w + 4, 3)
  box(c, '#ab5564', -1, h - 2, w + 2, 1)
  return { image: c.canvas, w, h }
}

const digits = [
  [14,17,19,21,25,17,14], [4,12,4,4,4,4,14], [14,17,1,2,4,8,31],
  [30,1,1,14,1,1,30], [2,6,10,18,31,2,2], [31,16,16,30,1,1,30],
  [14,16,16,30,17,17,14], [31,1,2,4,8,8,8], [14,17,17,14,17,17,14],
  [14,17,17,15,1,1,14],
]
function number(c, n, x, color) {
  const text = String(n).padStart(4, '0')
  for (let i = 0; i < text.length; i++) {
    const digit = digits[Number(text[i])]
    for (let y = 0; y < 7; y++) {
      for (let j = 0; j < 5; j++) {
        if (digit[y] & (16 >> j)) {
          box(c, '#171535', x + i * 12 + j * 2, 15 + y * 2, 2, 2)
          box(c, color, x + i * 12 + j * 2, 13 + y * 2, 2, 2)
        }
      }
    }
  }
}
function scores(c, score, best, flash) {
  const gold = '#ffbe56'
  for (let i = 0; i < 2; i++) {
    const x = 13 + i * 7
    poly(c, mint, [x, 14, x + 4, 14, x + 9, 20, x + 4, 26, x, 26, x + 5, 20])
  }
  number(c, score, 35, flash ? gold : '#f2f5ff')
  const x = W - 12 - Math.max(4, String(best).length) * 12
  box(c, gold, x - 21, 14, 16, 5)
  box(c, '#222053', x - 19, 15, 12, 3)
  box(c, gold, x - 19, 19, 12, 2)
  box(c, gold, x - 18, 13, 10, 7)
  box(c, '#ff9444', x - 11, 14, 3, 6)
  box(c, '#ffffb1', x - 18, 12, 10, 2)
  box(c, '#ffffb1', x - 17, 14, 2, 3)
  box(c, gold, x - 16, 20, 6, 2)
  box(c, gold, x - 14, 21, 2, 4)
  box(c, gold, x - 18, 25, 10, 2)
  number(c, best, x, flash ? white : gold)
}

function readBest() {
  try {
    const n = Number(localStorage.getItem(SAVE_KEY))
    if (Number.isSafeInteger(n) && n > 0 && n < 1e7) return n
  } catch { /* Private browsing can disable local storage. */ }
  return 0
}

const GRAVITY = 672, IMPULSE = 308
const BASE_SPEED = 122, MAX_SPEED = 195

export function createRunner(canvas, { lang = 'ru', sound = () => {}, describeGame } = {}) {
  const sketch = layer(), output = canvas.getContext('2d', { alpha: false })
  const heavens = sky()
  let midnight
  const planes = [[ridge(), 0.03], [city(false), 0.09], [city(true), 0.2],
    [parapet(), 0.42], [roof(), 1, FLOOR]]
  const poses = {}
  function sprite(pose,frame) {
    const frames = poses[pose] ??= []
    const name = pose === 'blink' ? 'run' : pose === 'rest' ? 'idle' : pose
    return frames[frame] ??= raptor(frame,name,name !== pose)
  }
  const vents = [vent(0), vent(1), vent(2)]
  const rand = randomSource(4501)
  const snow = Array.from({ length: 92 }, () => ({
    x: rand() * W, y: rand() * H, speed: 6 + rand() * 22, drift: rand() * 0.19 + 0.025,
  }))
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const touch = window.matchMedia('(pointer: coarse)')
  let mode = 'demo', paused = false, destroyed = false, blurred = false
  let score = 0, best = readBest(), gotRecord = false, flash = 0, hitTime = 0, pointTime = -1
  let clock = 0, dist = 0, speed = BASE_SPEED, height = 0, vy = 0, buffer = 0, dusk = 0
  let last = 0, raf = 0, trail = 0, ventsOnRoof = [], particles = []

  function instruction() {
    const words = touch.matches ? touchLabels[lang] || touchLabels.en : labels[lang] || labels.en
    return words[mode === 'hit' ? 1 : 0]
  }
  function describe() {
    const words = labels[lang] || labels.en
    const hint = mode === 'ready' || mode === 'hit' ? instruction() : ''
    describeGame?.(mode,words[3]+' '+score+'  ·  '+words[4]+' '+best)
    canvas.setAttribute('aria-label', [hint, words[3] + ' ' + score, words[4] + ' ' + best].filter(Boolean).join('. '))
  }
  function spawn(x) {
    const kind = mode === 'demo' ? Math.floor(dist / 200) % 3 : score < 1 ? 0 : Math.floor(rand() * 3)
    ventsOnRoof.push({ x, ...vents[kind], passed: false })
  }
  function reset(next) {
    mode = next
    // The demo is already rendered at 360 × 225. Only enlarge the output
    // buffer when the game fills the screen or the desktop view needs it.
    const scale = next === 'demo' && document.body.classList.contains('phone') ? 1 : 4
    canvas.width = W * scale
    canvas.height = H * scale
    output.imageSmoothingEnabled = false
    score = 0
    pointTime = -1
    gotRecord = false
    speed = BASE_SPEED
    dusk = 0
    height = vy = trail = buffer = flash = 0
    ventsOnRoof = []
    particles = []
    if (next === 'demo') spawn(255)
    if (next === 'play') spawn(W + 7)
    describe()
  }
  function burst(x, y, n, color = '#e6f5ff') {
    for (let i = 0; i < n; i++) {
      particles.push({
        x, y, dx: -rand() * 73, dy: -rand() * 56 - 8,
        ttl: 0.16 + rand() * 0.2, color, size: rand() < 0.4 ? 2 : 1,
      })
    }
  }
  function leap() {
    vy = IMPULSE
    buffer = 0
    burst(HERO - 8, FLOOR - 2, 7)
    if (mode === 'play') sound('jump')
  }
  function jump() {
    if (destroyed || paused || blurred || document.hidden || mode === 'demo') return
    if (mode === 'hit' && clock - hitTime < 0.32) return
    if (mode !== 'play') reset('play')
    if (height <= 0 && vy === 0) leap()
    else if (vy < 0) buffer = 0.105
  }
  function point() {
    if (mode !== 'play') return
    score++
    pointTime = clock
    if (score > best) best = Math.max(best, readBest())
    if (score > best) {
      best = score
      if (!gotRecord) {
        gotRecord = true
        flash = 1.15
        sound('record')
      }
      try { localStorage.setItem(SAVE_KEY, String(best)) } catch { /* In-memory record still works. */ }
    }
    describe()
  }
  function tick(dt) {
    clock += dt
    if (mode === 'play' && score >= 6) dusk = Math.min(1, dusk + dt * 0.095)
    flash = Math.max(0, flash - dt)
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]
      p.ttl -= dt
      if (p.ttl <= 0) particles.splice(i, 1)
      else {
        p.x += dt * p.dx
        p.y += dt * p.dy
        p.dy += dt * 156
      }
    }
    if (mode === 'hit' || mode === 'ready') return
    if (mode === 'play') speed = Math.min(MAX_SPEED, BASE_SPEED + 2.5 * score)
    dist += dt * speed
    buffer = Math.max(0, buffer - dt)
    if (mode === 'demo' && !height && !vy) {
      const next = ventsOnRoof.find(v => !v.passed)
      if (next && next.x + next.w / 2 - HERO < speed * IMPULSE / GRAVITY) leap()
    }
    if (height > 0 || vy > 0) {
      height += vy * dt - GRAVITY * dt * dt * 0.5
      vy -= dt * GRAVITY
      if (height <= 0) {
        height = vy = 0
        burst(HERO - 6, FLOOR - 1, 8)
        if (buffer > 0) leap()
      }
    } else if ((trail -= dt) <= 0) {
      trail = 0.085
      burst(HERO - 15, FLOOR - 1, 2)
    }
    const tail = ventsOnRoof[ventsOnRoof.length - 1]
    if (tail.x < W - 155) spawn(tail.x + speed * (1.47 + rand() * 0.65))
    for (const v of ventsOnRoof) {
      v.x -= dt * speed
      if (v.passed) continue
      if (v.x + v.w < HERO - 11) {
        v.passed = true
        point()
      } else if (mode === 'play' && v.x < HERO + 11 && height < v.h - 3) {
        mode = 'hit'
        hitTime = clock
        flash = 0
        burst(HERO + 11, FLOOR - v.h, 11, '#ffb651')
        sound('hit')
        describe()
        break
      }
    }
    if (ventsOnRoof[0].x < -45) ventsOnRoof.shift()
  }
  function render() {
    const c = sketch
    if (dusk < 1) c.drawImage(heavens, 0, 0)
    if (dusk > 0) {
      c.globalAlpha = dusk * dusk * (3 - 2 * dusk)
      c.drawImage(midnight ??= sky(true), 0, 0)
    }
    for (let i = 0; i < 7; i++) {
      c.globalAlpha = (Math.sin(clock * 2.2 + i * 1.7) + 1) * 0.44
      spark(c, 38 + i * 45, 14 + (i * 37) % 49, '#ffe8d6')
    }
    c.globalAlpha = 1
    const meteor = clock % 14 - 3
    if (meteor > 0 && meteor < 1.2) {
      for (let i = 0; i < 28; i++) {
        c.globalAlpha = Math.sin(meteor / 1.2 * Math.PI) * (1 - i / 28)
        box(c, '#ffe2b8', 260 - meteor * 105 + i, 4 + meteor * 44 - i * 0.42)
      }
      c.globalAlpha = 1
    }
    for (const [image, speed, top] of planes) repeat(c, image, dist * speed, top)
    for (const f of snow) {
      const x = mod(f.x - dist * f.drift - clock * 5 + 3 * Math.sin(clock + f.y), W)
      const y = mod(f.y + clock * f.speed, H)
      box(c, f.speed > 21 ? '#f1f6fbd9' : '#edeeff80', x, y, 1, f.speed > 26 ? 2 : 1)
    }
    for (const v of ventsOnRoof) c.drawImage(v.image, round(v.x) - 3, FLOOR - v.h - 4)
    oval(c, '#3f508c66', HERO - 3, FLOOR + 1, 18 - round(height * 0.115), 1)
    for (const p of particles) box(c, p.color, p.x, p.y, p.size, p.size)
    const blink = clock % 4.3 > 4.18
    const pose = mode === 'ready' ? (blink ? 'rest' : 'idle')
      : mode === 'hit' ? 'hit' : vy > 135 ? 'rise' : vy < -135 ? 'fall'
      : height > 0 ? 'jump' : blink ? 'blink' : 'run'
    const frame = Math.floor(mode === 'ready' ? clock * 4 : dist / 5.5) % 8
    c.drawImage(sprite(pose,frame), HERO - 46, FLOOR - 51 - round(height))
    if (mode === 'hit') {
      for (let i = 0; i < 3; i++) {
        const angle = clock * 4 + i * tau / 3
        spark(c, HERO + 8 + 16 * Math.sin(angle), FLOOR - height - 52 + Math.cos(angle) * 3, '#ffdf78', 2)
      }
    }
    scores(c, score, best, flash > 0)
    if (clock - pointTime < 0.35) {
      const t = (clock - pointTime) / 0.35
      for (let i = 0; i < 4; i++) {
        spark(c, 20 + 16 * t * Math.sin(i * tau / 4),
          20 + 16 * t * Math.cos(i * tau / 4), '#fcfdd7', t < 0.6 ? 1 : 0)
      }
    }
    const words = labels[lang] || labels.en
    const hint = mode === 'ready' || mode === 'hit' ? instruction() : flash > 0 ? words[2] : ''
    if (hint) {
      const gradient = c.createLinearGradient(0, FLOOR + 5, 0, H)
      gradient.addColorStop(0, '#100e3000')
      gradient.addColorStop(0.44, '#100e30df')
      gradient.addColorStop(1, '#100e30e8')
      box(c, gradient, 0, FLOOR, W, H - FLOOR)
    }
    output.drawImage(c.canvas, 0, 0, canvas.width, canvas.height)
    if (hint) {
      const phone = document.body.classList.contains('phone')
      const fontSize = phone ? 65 : touch.matches ? 58 : 46
      output.font = '600 ' + fontSize + 'px ' + (phone ? 'Manrope, ' : '') + '"Segoe UI", "Noto Sans Armenian", Arial, sans-serif'
      output.textAlign = 'center'
      output.textBaseline = 'middle'
      output.fillStyle = mode === 'play' ? '#ffda82' : '#fff6e9'
      output.fillText(hint, canvas.width / 2, 837, canvas.width - 64)
    }
  }
  function animate(now) {
    raf = requestAnimationFrame(animate)
    if (last && now - last < (mode === 'demo' ? 39 : 13)) return
    let dt = last ? Math.min(0.08, (now - last) / 1000) : 0
    last = now
    while (dt > 0) {
      const step = Math.min(1 / 120, dt)
      tick(step)
      dt -= step
    }
    render()
  }
  function updateAnimation() {
    cancelAnimationFrame(raf)
    last = 0
    if (!destroyed && !paused && !document.hidden && !blurred && !(mode === 'demo' && reduced.matches)) {
      raf = requestAnimationFrame(animate)
    }
  }
  function blur() { blurred = true; updateAnimation() }
  function focus() { blurred = false; updateAnimation() }
  window.addEventListener('blur', blur)
  window.addEventListener('focus', focus)
  document.addEventListener('visibilitychange', updateAnimation)
  reduced.addEventListener('change', updateAnimation)
  reset('demo')
  render()
  updateAnimation()
  return {
    setFocused(value) {
      if (destroyed || Boolean(value) === (mode !== 'demo')) return
      reset(value ? 'ready' : 'demo')
      render()
      updateAnimation()
    },
    setLang(value) {
      if (destroyed) return
      lang = value
      describe()
      render()
    },
    setPaused(value) {
      paused = Boolean(value)
      updateAnimation()
    },
    jump,
    destroy() {
      destroyed = true
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', updateAnimation)
      window.removeEventListener('blur', blur)
      window.removeEventListener('focus', focus)
      reduced.removeEventListener('change', updateAnimation)
    },
  }
}
