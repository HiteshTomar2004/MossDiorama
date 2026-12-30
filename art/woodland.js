// Offline sprite source. All dimensions are in illustration coordinates.
export function studio(width, height, seed, scale = 1.5) {
  const canvas = document.createElement('canvas')
  canvas.width = width * scale
  canvas.height = height * scale
  const c = canvas.getContext('2d')
  c.scale(scale, scale)
  c.lineJoin = c.lineCap = 'round'
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296

  function paint(d, fill, line, weight = 2) {
    const p = new Path2D(d)
    if (fill) {
      c.fillStyle = fill
      c.fill(p)
    }
    if (line) {
      c.lineWidth = weight
      c.strokeStyle = line
      c.stroke(p)
    }
  }

  function oval(x, y, rx, ry, angle, fill) {
    c.fillStyle = fill
    c.beginPath()
    c.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI)
    c.fill()
  }

  function place(x, y, angle, sx, sy, draw) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(sx, sy)
    draw()
    c.restore()
  }

  // A little dry pigment variation, baked once instead of sampled in a shader.
  function finish() {
    const pixels = c.getImageData(0, 0, canvas.width, canvas.height)
    const { data } = pixels
    for (let i = 0; i < data.length; i += 4) {
      if (!data[i + 3]) continue
      const grain = (rand() + rand() - 1) * 31
      for (let k = 0; k < 3; k++) data[i + k] += grain
    }
    c.putImageData(pixels, 0, 0)
    return canvas
  }
  return { c, paint, oval, place, rand, finish }
}

export function tree(kind) {
  const width = kind === 'juniper' ? 152 : kind === 'cloud' ? 390 : 338
  const { c, paint, oval, place, rand, finish } = studio(width, 480, 468 + width)
  const ink = '#24221c'
  // Keep the base flat, just below the billboard's ground anchor.
  c.beginPath()
  c.rect(0, 0, width, 476)
  c.clip()

  // Scumble broad, broken-edged passes of pigment inside each paper shape.
  function wash(path, colors, angle) {
    c.save()
    c.clip(new Path2D(path))
    c.fillStyle = colors[0]
    c.fillRect(0, 0, width, 480)
    c.translate(width / 2, 240)
    c.rotate(angle)
    for (let i = 0; i < 30; i++) {
      const y = rand() * 570 - 285
      const x = rand() * 340 - 170
      const h = 8 + rand() * 72
      c.fillStyle = colors[1 + Math.floor(rand() * (colors.length - 1))]
      for (let j = 0; j < 90; j++) {
        const dy = y + rand() * h
        const left = x - 45 - rand() * 144 + (dy - y) * 0.4
        c.globalAlpha = 0.06 + rand() * 0.15
        c.beginPath()
        c.moveTo(left, dy)
        c.quadraticCurveTo(x, dy + 9, x + 80 + rand() * 110, dy - 28)
        c.lineWidth = 0.4 + rand() * 5
        c.strokeStyle = c.fillStyle
        c.stroke()
      }
    }
    for (let i = 0; i < 900; i++) {
      c.globalAlpha = rand() * 0.036
      oval(rand()*540 - 270, rand()*600 - 300, 3 + rand()*18, 3 + rand()*16, 0, rand() < 0.5 ? '#fff3ce' : '#5c321b')
    }
    for (let i = 0; i < 8500; i++) {
      c.globalAlpha = rand() * 0.2
      oval(rand()*540 - 270, rand()*600 - 300, 0.5 + rand()*2.3, rand()*0.85, 0, rand() < 0.5 ? '#fff7c3' : '#70370f')
    }
    c.restore()
  }

  // Taper the ink along a quadratic curve, leaving a dry bristle edge.
  function branch(x, y, cx, cy, ex, ey, weight, end = 2) {
    const n = Math.ceil(Math.hypot(cx-x,cy-y) + Math.hypot(ex-cx,ey-cy))
    for (let i = 0; i <= n; i++) {
      const t = i/n
      const a = 1-t
      const px = a*a*x + 2*a*t*cx + t*t*ex
      const py = a*a*y + 2*a*t*cy + t*t*ey
      const r = (weight*a + end*t) * 0.5
      oval(px, py, r + rand()*0.75, r + rand()*0.75, 0, ink)
      oval(px-r*0.6, py, r*0.25, 0.6, 0, '#b4733940')
      for (let j=0; j<3; j++) {
        oval(px + (rand()-0.5)*(r*2+3), py + (rand()-0.5)*(r*2+3), 0.75,0.6,0,'#1d19176b')
      }
    }
  }

  function leaf(x, y, angle, size, color = ink) {
    place(x,y,angle,size,size, () => {
      paint('M0 0 Q-11 -16 2 -32 Q11 -16 0 0', color)
    })
  }

  if (kind === 'ember') {
    const red = ['#df582c','#f18946','#ffac62','#be3823','#f17135']
    wash('M134 326 Q37 328 14 273 Q0 220 21 155 Q39 80 83 69 Q115 68 141 117 Q176 184 158 266Z', red, -0.49)
    wash('M152 273 Q121 251 112 166 Q106 66 163 19 Q217 -16 262 68 Q289 134 245 204 Q215 248 152 273', red, 0.64)
    wash('M156 347 C144 265 208 147 290 138 Q329 143 332 219 Q337 290 264 324 Q215 345 156 347',red, -0.25)
    branch(169,476,176,395,145,303,25,16)
    branch(145,305,90,242,76,108,16,3)
    branch(164,373,165,226,202,41,15,3)
    branch(165,362,269,280,301,181,14,3)
    branch(128,282,54,269,31,223,9)
    branch(94,209,60,192,43,151,7)
    branch(172,267,218,227,238,114,9)
    branch(186,139,152,114,150,74,6)
    branch(249,275,287,270,312,238,6)
    branch(224,306,209,272,219,245,6)
    leaf(151,80,-0.48,0.64)
    leaf(236,127,0.43,0.98)
    leaf(44,152,-0.11,0.77)
    leaf(34,228,-0.18,0.58)
    leaf(297,191,-0.17,0.87)
    leaf(309,243,0.15,0.63)
    leaf(219,247,0.76,0.62)
  } else if (kind === 'juniper') {
    const olive = ['#8a833a','#b7ad53','#71672e','#9c9141','#5c572b']
    wash('M74 365 Q9 320 24 208 Q29 127 85 9 Q129 123 108 222 Q106 285 74 365',olive, -1.32)
    wash('M74 385 Q30 330 138 156 Q152 311 74 385',olive, 1.24)
    wash('M73 374 Q2 355 9 235 Q62 265 73 374',olive, -1.04)
    branch(75,476,56,256,82,70,16,2)
    branch(68,336,109,270,118,220,8)
    branch(69,363,35,327,25,277,7)
    branch(70,227,47,194,50,145,6)
    leaf(72,174,0.45,1.2)
    leaf(95,283,0.08,0.94)
    leaf(40,321,0.1,0.74)
  } else if (kind === 'cloud') {
    c.translate(width * 0.025, 0)
    c.scale(0.95, 1)
    branch(193,475,213,376,170,276,25,18)
    branch(170,276,149,218,198,149,18,13)
    branch(198,149,227,95,207,27,13,4)
    const sprays = [
      [184,318,96,356,26,269,1.18],
      [176,294,301,305,349,216,1.22],
      [174,197,111,224,44,156,1.02],
      [200,145,270,170,325,86,0.94],
      [211,101,140,121,119,53,0.84],
      [214,69,252,69,271,35,0.68],
    ]
    for (const [x,y,cx,cy,ex,ey,s] of sprays) {
      branch(x,y,cx,cy,ex,ey,13*s,4)
      const side = ex > x ? 1 : -1
      for (let j=0; j<11; j++) {
        const t = 0.25 + j*0.073
        const a = 1-t
        const px = a*a*x + 2*a*t*cx + t*t*ex
        const py = a*a*y + 2*a*t*cy + t*t*ey
        const tilt = Math.atan2(a*(cx-x) + t*(ex-cx), a*(y-cy) + t*(cy-ey))
        const angle = tilt + side * (j%2 ? 0.86 : -0.99) + rand()*0.27
        const size = s * (0.94 + rand()*0.58)
        leaf(px, py, angle, size, ['#706529','#ada04a','#524c25','#8a8840'][j%4])
        leaf(px, py, angle+0.18, size*0.74, '#dcb65155')
      }
      leaf(ex,ey,side*0.38,0.83*s,'#756c33')
    }
    leaf(209,38,-0.43,1.05,'#868339')
  } else {
    const ochre = ['#ecaa38','#ffd975','#b96d22','#f4bd58','#ffe295']
    wash('M169 373 Q63 353 16 214 Q-1 171 15 134 Q26 110 57 133 Q32 67 77 51 Q121 28 147 88 Q154 13 208 10 Q264 6 256 97 Q316 61 329 130 Q347 247 169 373',ochre,0.4)
    branch(168,475,155,305,195,94,22,4)
    branch(167,371,74,282,41,169,13)
    branch(166,362,264,256,301,123,13)
    branch(168,303,106,222,89,92,9)
    branch(179,282,239,208,237,121,8)
    branch(191,128,221,99,221,52,5)
    branch(116,309,73,294,42,249,6)
    branch(239,265,282,240,303,201,6)
    leaf(89,98,-0.56,0.85)
    leaf(96,135,0.54,1.16)
    leaf(42,172,0.14,0.95)
    leaf(193,104,-0.33,1.22)
    leaf(222,202,-0.1,1)
    leaf(287,165,-0.23,1.08)
    leaf(296,209,0.21,0.77)
  }
  return finish()
}

// Frame order matches the flipbook in foxAnimation.js. The chest rises
// independently of the resting jaw, paws, and brush.
export function fox(frame) {
  const { c, paint, oval, place, finish } = studio(288, 182, 49)
  const ink = '#241916'
  const cream = '#fff1d4'
  const sock = '#40302c'
  const wash = (x, y, r, a, b) => {
    const g = c.createRadialGradient(x, y, 4, x, y, r)
    g.addColorStop(0, a)
    g.addColorStop(1, b)
    return g
  }
  // breath, head lift, eyelid, near ear rotation, nose tilt, brush lift
  const [breath, lift, eye, ear, tilt, tip] = [
    [0, 0, 0, 0, 0, 0],
    [2, 0, 0, 0, 0, 0],
    [5, 0, 0, 0, 0, 1],
    [7, 0, 0, 0, 0, 2],
    [4, 0, 0, 0.45, 0, 0],
    [2, 0, 0, -0.12, 0, 0],
    [0, 0, 0.42, 0.18, 0, 0],
    [1, 0.28, 0.74, 0.04, 0.03, 1],
    [2, 0.65, 1, -0.12, 0.07, 3],
    [4, 1, 1, -0.17, 0.1, 5],
    [1, 0.93, 1, -0.13, 0.08, 1],
    [2, 0.94, 0, -0.13, 0.08, 1],
    [3, 1, 1, -0.19, 0.28, 7],
    [6, 1.10, 0, -0.05, 0.51, 13],
    [5, 1.05, 0, -0.09, 0.39, 10],
    [0, 0.46, 0, 0.11, 0.02, 2],
  ][frame]

  const fur = wash(188, 46, 131, '#df914b', '#9b4525')
  const line = (p, color = ink, w = 3) => paint(p, null, color, w)
  const shape = (p, color) => paint(p, color, ink, 3.6)

  // Curved spine and raised shoulder.
  place(0, 163, 0, 1, 1 + breath / 119, () => {
    shape('M70 -2 C53 -51 83 -118 157 -121 C222 -126 268 -81 265 -38 Q267 0 218 5 L102 6Z', fur)
    paint('M164 -116 Q218 -123 247 -76 Q214 -107 164 -116', '#f9c68083')
    paint('M162 -28 Q163 -72 208 -69 Q182 -63 187 -37 L211 -46 L218 2 L123 4Z', '#81381c66')
    line('M213 -69 Q192 -71 183 -57', '#73341d', 2.2)
  })
  shape('M62 145 Q66 111 110 103 L151 133 Q142 170 107 173 L49 173 Q33 173 39 160 Q43 150 62 154Z',sock)
  line('M48 172 Q46 165 52 161 M62 172 Q59 165 65 161',ink,2.4)
  if (lift) {
    shape('M64 112 Q57 137 75 154 L76 146 L93 161 Q143 146 143 101Z', '#edce9f')
    paint('M70 121 Q69 138 86 146 L82 136 Q117 142 123 112Z', cream)
  }

  // Brush wraps around the front, with a pale, curled tip.
  place(0, 172, 0, 1, 1 + tip / 75, () => {
    shape('M252 -92 C284 -56 290 -8 239 -1 C193 7 121 0 83 -14 Q99 -19 106 -30 L98 -30 Q118 -54 154 -49 C225 -39 230 -80 252 -92Z',
      wash(235,-65,86,'#e69b4e','#b55728'))
    paint('M105 -15 C154 -10 254 3 270 -42 Q267 -4 225 -4 Q138 -3 105 -15', '#80382273')
    paint('M92 -15 Q107 -20 110 -33 L104 -32 Q123 -53 156 -46 Q179 -43 196 -50 Q183 -41 178 -26 L190 -28 Q181 -18 184 -4 Q132 -6 92 -15', wash(140,-41,54,cream,'#ebcca2'))
    line('M245 -74 Q268 -53 254 -33','#f8c279',2.5)
  })

  place(103 - lift * 9, 128 - lift * 35 + tilt * 15, tilt - 0.10, 1, 1, () => {
    function drawEar(x, y, turn, side) {
      place(x,y,turn,side,1,()=>{
        shape('M-21 6 Q-15 -26 13 -54 Q20 -58 21 -48 Q24 -23 13 10Z', '#bf692e')
        paint('M-10 1 Q-5 -18 14 -43 Q15 -10 6 3Z',cream)
        line('M-11 -1 Q-5 -20 14 -43',ink,2)
        paint('M6 -46 Q19 -63 20 -44 L20 -33 L14 -42 L9 -40Z',sock)
      })
    }
    drawEar(-29,-23,-0.08+lift*0.26,-0.88)
    drawEar(34,-22,0.47+ear-lift*0.23,1)
    shape('M-51 -4 C-42 -35 -19 -44 9 -37 Q38 -32 47 -7 L58 1 L52 3 L58 9 Q39 31 10 32 Q-27 51 -63 28 Q-76 14 -65 12 Q-55 9 -51 -4Z',
      wash(-17,-30,71,'#e39953','#bd5c2a'))
    paint('M-66 15 Q-57 8 -44 7 Q-20 7 -16 20 Q8 8 43 5 L38 10 L52 10 Q36 29 9 30 Q-22 47 -60 28Z', cream)
    paint('M-50 30 Q-31 40 -10 27 Q18 29 35 20 Q27 26 9 30 Q-20 45 -50 30', '#e6c49b')
    line('M-54 27 Q-46 32 -32 28',ink,2.2)
    shape('M-69 14 Q-64 10 -53 13 Q-48 16 -59 23 Q-65 25 -69 14Z',ink)
    oval(-62,15,4,1.3,0.04,'#ae9281')
    for (const [x,y,scale] of [[-43,-3,0.62],[-4,0,1]]) {
      place(x,y,0,scale,1,()=>{
        if (!eye) {
          line(lift>1 ? 'M-10 1 Q-1 -9 10 -1' : 'M-10 -3 Q-3 8 8 0',ink,3.8)
        } else {
          oval(0,1,10.8,11.5*eye,-0.04,'#fff6df')
          oval(-2,1,9.2,11.3*eye,0,ink)
          oval(-4,-3*eye,3.5,3.4*eye,0,'#fff')
          oval(2,5*eye,1.4,1.4*eye,0,'#f5b97d')
          line(`M-11 0 Q-8 ${-21*eye} 9 ${-6*eye}`,ink,2.2)
        }
      })
    }
    oval(-8,-18,5,2.7,-0.34,'#ffcc83')
    for(const [x,y] of [[13,5],[20,2],[22,8]])oval(x,y,1.8,1.6,0,'#7d341d')
  })
  return finish()
}
