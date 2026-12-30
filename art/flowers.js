import { studio } from './woodland.js'

// Offline sprites. Each head is a single silhouette, even in the clusters.
export function flower(name) {
  const { c, paint, place } = studio(200, 216, 0, 1)
  const red = name.startsWith('red_')
  const petals = red ? '#ed5038' : '#ffc62e'
  const stem = path => paint(path, null, '#527438', 6)

  function bell(x, y, tilt, size) {
    place(x, y, tilt, size, size, () => {
      paint('M0 0 C-26 1 -17 34 -34 46 Q-24 55 -13 49 Q0 63 13 49 Q24 54 32 45 C17 34 24 2 0 0', petals)
    })
  }

  function cup(x, y, tilt, size) {
    place(x, y, tilt, size, size, () => {
      paint('M0 2 Q-37 1 -40 -49 Q-33 -61 -15 -49 Q0 -71 15 -50 Q30 -60 39 -54 Q38 -4 0 2', petals)
    })
  }

  if (!red) {
    c.translate(200, 0)
    c.scale(-1, 1)
  }

  switch (name.slice(name.indexOf('_') + 1)) {
    case 'bell':
      stem('M100 209 C97 130 152 18 99 21 Q73 21 65 46')
      bell(65, 45, 0.32, 1.08)
      break
    case 'bell_pair':
      stem('M100 209 C96 134 73 28 122 30 Q142 31 148 52 M92 113 Q74 66 51 87')
      bell(148, 51, -0.26, 0.91)
      bell(52, 85, 0.36, 0.67)
      break
    case 'poppy':
      stem('M100 209 Q117 129 92 89')
      cup(92, 90, -0.24, 1.12)
      break
    case 'cluster':
      stem('M100 209 Q90 136 105 61 M96 147 Q82 115 51 103 M97 123 Q117 98 148 89')
      cup(105, 63, 0.12, 0.7)
      cup(52, 104, -0.62, 0.56)
      cup(147, 90, 0.52, 0.52)
      break
    default:
      throw new Error('Unknown flower: ' + name)
  }

  paint('M101 212 Q59 205 39 132 Q94 157 101 212', '#527438')
  paint('M98 212 Q105 149 157 118 Q143 190 98 212', '#839d43')
  return c.canvas
}
