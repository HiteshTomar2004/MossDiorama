import { useLayoutEffect, useRef } from 'react'
import { PaperCat } from './PaperLandscape'

// Poses in the landing illustration's coordinate system, with the floor at y = 0.
// Each leg has a bend and a paw. The rear feet push off last and land last.
const poses = [
  // ms, head (x,y,tilt,turn), shoulders, hips, near/far front legs, near/far rear legs, tail, scarf angle
  [0, [0,-171,0,0], [0,-100], [0,-44],
    [-19,-43,-17,-14], [15,-42,12,-14], [-37,-30,-35,-15], [37,-30,35,-15],
    [-64,4,-119,-2,-121,-36,-121,-58,-109,-63,-94,-57], 0],
  [120, [-12,-160,-6,.34], [-8,-93], [9,-45],
    [-23,-43,-25,-13], [4,-45,5,-14], [14,-28,7,-14], [38,-30,38,-14],
    [-38,-19,-100,-8,-111,-44,-119,-74,-109,-94,-90,-92], 3],
  [200, [-26,-137,-8,.72], [-16,-81], [21,-45],
    [-23,-50,-29,-13], [-6,-54,-6,-14], [20,-30,16,-14], [40,-32,38,-14],
    [45,-16,68,-47,50,-85,41,-109,39,-139,57,-149], 6],
  [315, [-53,-92,-8,1], [-30,-47], [33,-42],
    [-6,-27,-50,-12], [-21,-35,-69,-12], [48,-23,16,-13], [66,-29,42,-13],
    [86,-27,123,-50,128,-85,130,-105,120,-112,117,-128], 9],
  [410, [-64,-166,16,1], [-42,-111], [25,-74],
    [-83,-104,-136,-127], [-75,-82,-120,-95], [48,-40,40,-11], [65,-43,74,-14],
    [97,-69,111,-45,142,-45,165,-45,163,-57,178,-56], 23],
  [570, [-85,-150,12,1], [-54,-109], [44,-68],
    [-114,-104,-170,-121], [-101,-86,-151,-91], [88,-28,114,-4], [101,-43,138,-20],
    [116,-42,135,-25,167,-30,187,-33,202,-55,219,-44], 21],
  [760, [-97,-129,0,1], [-60,-85], [48,-81],
    [-110,-69,-179,-72], [-94,-55,-151,-44], [94,-51,155,-40], [97,-74,165,-71],
    [110,-97,145,-59,169,-85,181,-97,187,-117,205,-118], 2],
  [950, [-81,-105,-13,1], [-55,-72], [40,-108],
    [-92,-52,-121,-10], [-71,-41,-85,-20], [54,-68,96,-46], [84,-81,116,-58],
    [112,-134,122,-145,148,-176,166,-197,186,-179,201,-191], -14],
  [1110, [-64,-107,-12,.93], [-41,-75], [45,-102],
    [-65,-45,-79,-12], [-42,-36,-49,-14], [54,-62,79,-34], [84,-81,91,-45],
    [106,-150,88,-190,118,-212,140,-229,155,-209,169,-224], -22],
  [1210, [-51,-90,-5,.8], [-31,-45], [35,-44],
    [-42,-27,-73,-12], [-12,-25,-48,-12], [49,-22,28,-12], [73,-26,55,-13],
    [101,-54,116,-137,96,-155,84,-169,90,-187,101,-194], -13],
  [1370, [-34,-150,5,.56], [-32,-92], [35,-84],
    [-45,-55,-48,-12], [-18,-51,-21,-12], [50,-53,35,-12], [64,-52,59,-12],
    [96,-79,132,-118,111,-151,94,-176,110,-193,123,-186], 9],
  [1510, [-12,-158,3,.18], [-10,-96], [19,-51],
    [-25,-53,-26,-13], [9,-51,6,-13], [36,-41,27,-13], [50,-35,44,-13],
    [32,0,-21,-5,-54,-9,-80,-14,-89,-32,-73,-52], 3],
  [1650, [0,-171,0,0], [0,-100], [0,-44],
    [-19,-43,-17,-14], [15,-42,12,-14], [-37,-30,-35,-15], [37,-30,35,-15],
    [-64,4,-119,-2,-121,-36,-121,-58,-109,-63,-94,-57], 0],
]

const mix = (a, b, t) => a + (b - a) * t
const unit = n => Math.max(0, Math.min(1, n))
const ease = n => n * n * (3 - 2 * n)

function drawPose(parts, ms) {
  const i = poses.findIndex(p => p[0] >= ms)
  const a = poses[Math.max(0, i - 1)]
  const b = poses[i]
  const t = (ms - a[0]) / (b[0] - a[0] || 1)
  // Smooth the holds while keeping the limbs moving through the flight poses.
  const u = ms < 410 || ms > 1110 ? ease(t) : mix(t, ease(t), .22)
  const tween = key => a[key].map((v, j) => mix(v, b[key][j], u))
  const [x,y,tilt,turn] = tween(1)
  const [sx,sy] = tween(2)
  const [hx,hy] = tween(3)
  const tail = tween(8)
  const angle = mix(a[9], b[9], u)
  const set = (part, attr, value) => parts[part].setAttribute(attr, value)
  const move = (part, value) => set(part, 'transform', value)
  const path = (part, value) => set(part, 'd', value)
  const legs = ['fore','farFore','hind','farHind']
  for (let k = 0; k < legs.length; k++) {
    const [jointX,jointY,px,py] = tween(4 + k)
    const [rootX,rootY] = k < 2 ? [sx,sy] : [hx,hy]
    path(legs[k], `M${rootX} ${rootY} Q${jointX} ${jointY} ${px} ${py}`)
  }
  path('tail', `M${hx} ${hy - 4} C${tail.join(' ')}`)
  path('spine', `M${sx} ${sy} Q${(sx+hx)/2} ${(sy+hy)/2 - 5} ${hx} ${hy}`)
  path('neck', `M${x} ${y+23} L${sx} ${sy}`)
  move('haunch', `translate(${hx} ${hy})`)
  move('bib', `translate(${x+turn*18} ${y+46}) rotate(${tilt}) scale(1 ${1-.23*turn})`)
  move('ribbon', `rotate(${angle} 18 5)`)
  move('head', `translate(${x} ${y}) rotate(${tilt}) scale(${1-.12*turn} ${1-.08*turn})`)
  move('face', `translate(${-34*turn} 0) scale(${1-.34*turn} 1)`)
  move('farEye', `translate(-27 0) scale(${1-.94*turn} 1)`)
  move('nearEye', `translate(21 0) scale(${1+.38*turn} 1)`)
  set('farEye','opacity',unit(1.5 - 2*turn))
  set('farPupil','opacity',unit(1.5 - 2*turn))
  set('whiskers','opacity',1 - .55*turn)
  move('pupils', `translate(${-5*turn} ${tilt * -.27})`)
  set('nose','cx',-3 - 57*turn)
  set('nose','cy',18 - 3*turn)
}

// The animation clock only advances on presented frames. Slow frames and a
// background tab cannot consume the entire jump while the browser is busy.
export function CatLeap({ origin, onLanded, reduced }) {
  const sprite = useRef(null)
  useLayoutEffect(() => {
    const node = sprite.current
    const parts = Object.fromEntries([...node.querySelectorAll('[data-part]')].map(el => [el.dataset.part, el]))
    const bounds = node.getBoundingClientRect()
    const source = origin?.cat
    const dx = source ? source.x - (bounds.left + bounds.width / 2) : Math.min(innerWidth * .28, 300)
    const dy = source ? source.y - bounds.bottom : Math.min(130, innerHeight * .19)
    const startScale = source ? source.scale * 320 / bounds.width : .72
    // A ballistic arc between two different floor heights. Even on a tall
    // phone the cat clears the strip before extending its paws down to land.
    const height = Math.min(innerHeight * .16, 150, bounds.top * .78)
    const ascent = Math.sqrt(Math.max(0, height + dy))
    const descent = Math.sqrt(height)
    const duration = 1800
    const flightScale = Math.min(1, innerWidth / (bounds.width * 1.65))
    let elapsed = 0
    let previous
    let frame
    function draw() {
      const flight = unit((elapsed - 410) / 700)
      const jumpY = mix(ascent, -descent, flight) ** 2 - height
      const scale = mix(startScale, 1, ease(flight)) * (1 - (1-flightScale) * Math.sin(Math.PI * flight))
      const body = elapsed >= 36 && elapsed < 1630
      node.style.transform = `translate(${dx*(1-flight)}px, ${jumpY}px) scale(${scale})`
      node.dataset.pose = body ? 'jump' : 'sit'
      if (body) drawPose(parts, elapsed)
      if (!source) node.style.opacity = unit(elapsed / 210)
    }
    function render(now) {
      if (previous !== undefined) elapsed += Math.min(now - previous, 34)
      previous = now
      if (!reduced) draw()
      if (elapsed < duration) frame = requestAnimationFrame(render)
      else onLanded()
    }
    // Strict Mode can run layout effects twice. Measure the untransformed
    // landing position on each run, even if a previous jump was interrupted.
    if (!reduced) draw()
    frame = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(frame)
      node.style.transform = ''
      node.style.opacity = ''
    }
  }, [origin, onLanded, reduced])

  return (
    <svg ref={sprite} className="arrival-cat" viewBox="-160 -256 320 256" aria-hidden="true">
      <g className="leap-rest"><PaperCat/></g>
      <g className="leap-body" fill="#191924">
        <g fill="none" stroke="#191924" strokeLinecap="round">
          <path data-part="tail" strokeWidth="19"/>
          <g stroke="#303042" strokeWidth="21">
            <path data-part="farFore"/><path data-part="farHind"/>
          </g>
          <path data-part="spine" strokeWidth="78"/>
          <path data-part="neck" strokeWidth="68"/>
          <path data-part="fore" strokeWidth="25"/>
          <path data-part="hind" strokeWidth="26"/>
        </g>
        <ellipse data-part="haunch" rx="42" ry="39"/>
        <g data-part="bib" fill="#fc4c1b">
          <g data-part="ribbon">
            <path d="M18 0 Q55 -27 89 -18 T161 -36 L147 -15 L166 -11 Q135 15 83 5 T16 20Z"/>
            <path d="M16 5 C68 -11 78 28 122 16 L106 27 L116 34 C77 50 67 13 15 21Z"/>
          </g>
          <path d="M-41 -11 Q-6 -3 40 -16 L41 12 Q26 25 -12 49 Q-31 29 -43 6Z"/>
          <path d="M-32 5 Q-3 18 24 6" stroke="#ab321c" fill="none" strokeWidth="2"/>
        </g>
        <g data-part="head">
          <path d="M-62 -12 L-60 -73 Q-59 -80 -54 -75 L-23 -42 Q-3 -47 23 -43 L53 -78 Q58 -83 58 -75 L61 -11 C77 72 -78 76 -62 -12Z"/>
          <path data-part="whiskers" d="M-46 16 L-80 10 M-43 20 L-77 26 M46 16 L79 8 M46 20 L79 25" stroke="#191924" strokeWidth="2" strokeLinecap="round"/>
          <g data-part="face">
            <g fill="#fff9e9">
              <ellipse data-part="farEye" rx="18" ry="21"/>
              <ellipse data-part="nearEye" rx="18" ry="21"/>
            </g>
            <g data-part="pupils">
              <ellipse cx="21" rx="6" ry="12"/>
              <ellipse data-part="farPupil" cx="-27" rx="5" ry="12"/>
            </g>
          </g>
          <ellipse data-part="nose" rx="4" ry="2.6" fill="#fff9e9"/>
        </g>
      </g>
    </svg>
  )
}
