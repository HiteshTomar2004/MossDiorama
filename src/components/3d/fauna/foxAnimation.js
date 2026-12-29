export const FOX_FRAMES = Array.from({ length: 16 }, (_, i) => `/assets/fauna/brush-${i}.webp`)

// Each pair gives a sprite index and its hold time in seconds.
const clips = {
  nap: [[0, .4], [1, .26], [2, .24], [3, .36], [2, .24], [1, .26],
    [0, .38], [1, .24], [2, .22], [4, .1], [5, .1], [3, .24], [2, .22], [1, .26]],
  wake: [[6, .17], [7, .11], [8, .11], [9, .25]],
  watch: [[10, .7], [11, .11], [10, .52], [9, .34], [12, .15], [13, .2],
    [14, .13], [13, .15], [12, .13], [9, .48], [10, .74], [11, .1], [9, .54]],
  settle: [[11, .19], [15, .17], [6, .12], [0, .2]],
}

export function createFoxState(index) {
  return { clip: 'nap', step: (index * 3) % clips.nap.length, elapsed: 0, linger: 0 }
}

export function advanceFox(state, near, delta) {
  state.linger = near ? 2 : Math.max(0, state.linger - delta)
  if (near && (state.clip === 'nap' || state.clip === 'settle')) {
    state.clip = 'wake'
    state.step = 0
    state.elapsed = 0
  } else if (state.clip === 'watch' && state.linger === 0) {
    state.clip = 'settle'
    state.step = 0
    state.elapsed = 0
  } else {
    state.elapsed += Math.min(delta, 0.25)
  }
  while (state.elapsed >= clips[state.clip][state.step][1]) {
    state.elapsed -= clips[state.clip][state.step][1]
    if (++state.step === clips[state.clip].length) {
      if (state.clip === 'wake') state.clip = 'watch'
      if (state.clip === 'settle') state.clip = 'nap'
      state.step = 0
    }
  }
  return clips[state.clip][state.step][0]
}
