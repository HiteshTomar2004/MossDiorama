import { useEffect, useRef } from 'react'
import { ArrowUpRight, Box } from 'lucide-react'
import { usePortfolioStore } from '../../store/usePortfolioStore'

// Interpolate the hill contours and split the edges into little paper fibres.
function tornEdge(points, seed) {
  let path = 'M-10 840'
  let n = seed
  const random = () => (n = (n * 16807) % 2147483647) / 2147483647
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1]
    const [end, bottom] = points[i]
    const count = Math.ceil((end - x) / 4)
    const grain = random() * 4 - 2
    for (let j = 0; j < count; j++) {
      const t = j / count
      const offset = grain + random() * 3 - 1.5
      path += 'L' + Math.round(x + (end - x) * t) + ' ' + Math.round(y + (bottom - y) * t + offset)
    }
  }
  return path + 'L1450 840Z'
}

const far = tornEdge([[-10,586],[180,620],[337,595],[525,632],[786,560],[900,528],[1025,550],[1180,465],[1330,438],[1450,386]], 41)
const ridge = tornEdge([[-10,684],[320,740],[700,614],[892,578],[1170,537],[1345,467],[1450,455]], 67)
const vermilion = tornEdge([[-10,820],[305,790],[618,702],[778,632],[900,570],[998,535],[1092,516],[1150,518],[1248,545],[1374,604],[1450,625]], 27)
const paper = tornEdge([[-10,605],[135,625],[288,646],[395,664],[534,676],[695,709],[860,732],[982,740],[1155,775],[1270,790],[1450,834]], 79)

export function PaperCat({ landing = false }) {
  const eyes = useRef(null)
  const inWorld = usePortfolioStore(s => s.is3DMode)
  useEffect(() => {
    if (inWorld || !matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    function look(event) {
      const dx = (event.clientX / innerWidth - 0.75) * 8
      const dy = (event.clientY / innerHeight - 0.43) * 8
      eyes.current.setAttribute('transform', 'translate(' + dx + ',' + dy + ')')
    }
    window.addEventListener('pointermove', look)
    return () => window.removeEventListener('pointermove', look)
  }, [inWorld])

  return (
    <g className={landing ? 'hill-cat' : undefined} transform={landing ? 'translate(1095 521)' : undefined} fill="#191924">
      <ellipse cx="-13" cy="-1" rx="81" ry="5" opacity=".23" />
      <path className="cat-tail" d="M-28 -17 C-63 3 -99 3 -117 -19 S-114 -68 -94 -57" stroke="#191924" strokeWidth="19" fill="none" strokeLinecap="round" />
      <path d="M-29 -130 C-32 -97 -67 -75 -62 -35 Q-61 -11 -45 -6 L-10 -4 Q-3 -3 0 -11 Q1 -3 8 -3 L48 -5 C77 -8 50 -65 36 -89 L29 -136Z" />
      <path d="M-25 -54 Q-22 -36 -22 -14 M20 -60 Q22 -37 17 -16 M-2 -32 L-3 -11" fill="none" stroke="#64606a" strokeWidth="1.4" />
      <g fill="#fc4c1b">
        <path d="M32 -129 Q67 -154 102 -143 T175 -159 L161 -139 L180 -135 Q151 -109 100 -119 T36 -105Z" className="scarf-end" />
        <path d="M34 -126 C87 -136 80 -98 138 -107 L122 -97 L132 -90 C91 -73 83 -110 36 -107Z" className="scarf-tip" />
        <path d="M-41 -136 Q-6 -126 40 -141 L41 -113 Q26 -100 -12 -76 Q-31 -96 -43 -119Z"/>
      </g>
      <path d="M-32 -120 Q-3 -107 24 -119" stroke="#ab321c" strokeWidth="2" fill="none" />
      <path d="M-62 -183 L-60 -244 Q-59 -251 -54 -246 L-23 -213 Q-3 -218 23 -214 L53 -249 Q58 -254 58 -246 L61 -182 C77 -99 -78 -95 -62 -183Z"/>
      <g stroke="#191924" strokeWidth="2" strokeLinecap="round">
        <path d="M-46 -155 L-80 -161 M-43 -151 L-77 -145 M46 -155 L79 -163 M46 -151 L79 -146"/>
      </g>
      <g className="cat-blink">
        <g fill="#fff9e9">
          <ellipse cx="-27" cy="-171" rx="18" ry="21"/>
          <ellipse cx="21" cy="-171" rx="18" ry="21"/>
        </g>
        <g ref={eyes}>
          <ellipse cx="-26" cy="-171" rx="6" ry="12"/>
          <ellipse cx="21" cy="-171" rx="6" ry="12"/>
        </g>
      </g>
      <path d="M-7 -153 Q-3 -155 1 -153 L-3 -149Z" fill="#fff9e9"/>
    </g>
  )
}

// Capture the live, responsive positions before switching views or closing a sheet.
export function EnterWorldButton({ className, onEnter, children }) {
  function enter(event) {
    const button = event.currentTarget
    const rect = button.getBoundingClientRect()
    const hero = button.classList.contains('world-strip')
    const cat = hero && button.parentElement.querySelector('.hill-cat')?.getScreenCTM()
    const transform = hero ? new DOMMatrix(getComputedStyle(button).transform) : new DOMMatrix()
    usePortfolioStore.getState().toggle3DMode({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      width: button.offsetWidth * Math.hypot(transform.a, transform.b),
      angle: Math.atan2(transform.b, transform.a),
      cat: cat && { x: cat.e, y: cat.f, scale: cat.a },
    })
    onEnter?.()
  }
  return <button className={className} onClick={enter}>{children}</button>
}

export function StripText() {
  return <><Box strokeWidth={1.5}/> Enter 3D world <ArrowUpRight strokeWidth={1.6}/></>
}

export function PaperLandscape() {
  return (
    <div className="paper-landscape">
      <svg viewBox="0 0 1440 800" aria-hidden="true">
        <defs>
          <path id="pine" d="M0 0 L-2 -20 L-26 -17 L-11 -40 L-21 -37 L-7 -61 L-13 -57 L0 -95 L11 -60 L6 -61 L20 -40 L11 -41 L25 -20 L3 -21 L2 0Z"/>
          <path id="flight" d="M0 0 Q15 0 19 12 Q27 2 41 5 Q26 6 18 18 Q13 5 0 0Z" />
          <pattern id="print-dots" width="5" height="5" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r=".9" fill="#1b1b2a" opacity=".23" />
          </pattern>
        </defs>
        <g fill="currentColor" className="cover-birds">
          <g className="flock">
            <g transform="translate(850 218) rotate(-12) scale(.85)"><use href="#flight"/></g>
            <g transform="translate(905 173) rotate(-17) scale(1.1)"><use href="#flight"/></g>
            <g transform="translate(979 198) rotate(6) scale(.59)"><use href="#flight"/></g>
          </g>
        </g>
        <path d={far} fill="var(--distant)" />
        <path d={far} fill="url(#print-dots)" />
        <g fill="var(--ridge)">
          <use href="#pine" transform="translate(1320 488) scale(.66)"/>
          <use href="#pine" transform="translate(1365 472) scale(1.12)"/>
          <use href="#pine" transform="translate(1400 475) scale(.87)"/>
          <use href="#pine" transform="translate(846 600) scale(.49)"/>
          <use href="#pine" transform="translate(872 598) scale(.72)"/>
          <path d={ridge} />
        </g>
        <path d={vermilion} fill="#fffdf5" transform="translate(0 -8)" />
        <path d={vermilion} fill="#fb5725" />
        <path d={vermilion} fill="url(#print-dots)" opacity=".48"/>
        <g fill="none" stroke="#a72e1a" strokeWidth="1.4" opacity=".72">
          <path d="M804 660 l-10 -12 M811 659 l-3 -20 M819 657 l6 -14 M936 597 l-8 -17 M942 594 l3 -19 M1345 650 l-11 -13 M1353 649 l1 -22 M1361 648 l8 -14 M1257 585 l-2 -13 M1264 585 l9 -15"/>
        </g>
        <PaperCat landing/>
        <path d={paper} fill="var(--torn)" transform="translate(0 -10)" />
        <path d={paper} fill="var(--paper)"/>
        <path d={paper} fill="url(#paper-dots)" />
        <defs>
          <pattern id="paper-dots" width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r=".9" fill="currentColor" opacity=".22" />
          </pattern>
        </defs>
      </svg>
      <EnterWorldButton className="world-strip"><StripText/></EnterWorldButton>
    </div>
  )
}
