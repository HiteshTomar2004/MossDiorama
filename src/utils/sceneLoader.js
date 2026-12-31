import { FOX_FRAMES } from '../components/3d/fauna/foxAnimation'
import { usePortfolioStore } from '../store/usePortfolioStore'
import { CURATED_TRACKS } from '../data/musicData'
import { sfx } from './sfxPlayer'
import { nextFrame, preloadTextureBatch, yieldToMain } from './sceneImages'

// Stage 1A: Immediate spawn cat sprites (idle + horizontal trot)
const CAT_CORE_SPRITES = [
  ...[0, 1, 2, 3].map((i) => `/assets/cat/idle_${i}.webp`),
  ...[0, 1, 2, 3].map((i) => `/assets/cat/walk_side_${i}.webp`),
]

// Stage 1B: Remaining directional cat sprites
const CAT_EXTRA_SPRITES = [
  ...[0, 1, 2, 3].map((i) => `/assets/cat/walk_down_${i}.webp`),
  ...[0, 1, 2, 3].map((i) => `/assets/cat/walk_up_${i}.webp`),
  ...[0, 1].map((i) => `/assets/cat/sit_${i}.webp`),
]

// Stage 2: Immediate spawn clearing (campfire, props, directional signboards)
const CLEARING_SPRITES = [
  ...[0, 1, 2, 3, 4, 5].map((i) => `/assets/props/fire_${i}.webp`),
  '/assets/props/prop_travel_crate.webp',
  '/assets/props/prop_timber_barrel.webp',
  '/assets/props/prop_water_bucket.webp',
  '/assets/props/prop_iron_kettle.webp',
  '/assets/props/sign_projects.webp?v=2',
  '/assets/props/sign_blog.webp?v=2',
  '/assets/props/sign_resume.webp?v=2',
  '/assets/props/sign_contact.webp?v=2',
  '/assets/props/sign_2d.webp',
]

// Stage 3: Trees & meadow flora
const FOREST_SPRITES = [
  '/assets/trees/ember.webp',
  '/assets/trees/juniper.webp',
  '/assets/trees/cloud.webp',
  '/assets/trees/honey.webp',
  '/assets/props/rock_standing_stone.webp',
  '/assets/props/rock_moss_boulder.webp',
  '/assets/props/flower_red_bell.webp',
  '/assets/props/flower_red_bell_pair.webp',
  '/assets/props/flower_red_poppy.webp',
  '/assets/props/flower_red_cluster.webp',
  '/assets/props/flower_yellow_bell.webp',
  '/assets/props/flower_yellow_bell_pair.webp',
  '/assets/props/flower_yellow_poppy.webp',
  '/assets/props/flower_yellow_cluster.webp',
  '/assets/props/flower_wheat_stalks.webp',
  '/assets/props/flower_wild_grass.webp',
  '/assets/props/flower_tall_reed.webp',
  '/assets/props/flower_golden_spire.webp',
  '/assets/props/flower_ring_mushroom.webp',
  '/assets/props/flower_shroom_trio.webp',
  '/assets/props/flower_white_puff.webp',
  '/assets/props/flower_fairy_cluster.webp',
  '/assets/props/rock_snail_boulder.webp',
  '/assets/props/rock_snail_large.webp',
  '/assets/props/rock_rune_pillar.webp',
  '/assets/props/rock_tall_obelisk.webp',
  '/assets/props/rock_river_slate.webp',
  '/assets/props/rock_shelf_boulder.webp',
  '/assets/props/rock_painted_pebbles.webp',
]

// Stage 4: Distant landmarks, robots & wildlife
const LANDMARK_AND_FAUNA_SPRITES = [
  ...[0, 1, 2, 3].map((i) => `/assets/robots/projects_${i}.webp`),
  ...[0, 1, 2, 3].map((i) => `/assets/robots/blog_${i}.webp`),
  ...[0, 1, 2, 3].map((i) => `/assets/robots/resume_${i}.webp`),
  ...[0, 1, 2, 3].map((i) => `/assets/robots/contact_${i}.webp`),
  ...[0, 1, 2, 3].map((i) => `/assets/robots/jamming_${i}.webp`),
  ...[0, 1, 2].map((i) => `/assets/fauna/fish_${i}.webp`),
  ...[0, 1, 2].map((i) => `/assets/fauna/fish_black_${i}.webp`),
  ...[0, 1, 2, 3].map((i) => `/assets/fauna/frog_${i}.webp`),
  ...[0, 1, 2, 3].map((i) => `/assets/fauna/parrot_${i}.webp`),
  ...FOX_FRAMES,
  '/assets/props/susanoo_guardian.webp',
]

let loaderPromise = null

function prefetchBackgroundMusicLast() {
  const schedule = typeof requestIdleCallback === 'function'
    ? (fn) => requestIdleCallback(fn, { timeout: 2000 })
    : (fn) => setTimeout(fn, 250)

  schedule(() => {
    const state = usePortfolioStore.getState()
    const track = CURATED_TRACKS[state.currentTrackIndex] || CURATED_TRACKS[0]
    if (!track?.src) return

    fetch(track.src, { priority: 'low' }).catch(() => {})
  })
}

export function startSequential3DLoad() {
  if (loaderPromise) return loaderPromise

  const setLoadState = usePortfolioStore.getState().setLoadState

  const stages = [
    { stage: 'cat', label: 'Waking the cat', urls: [...CAT_CORE_SPRITES, ...CAT_EXTRA_SPRITES] },
    { stage: 'clearing', label: 'Lighting the campfire', urls: CLEARING_SPRITES },
    { stage: 'forest', label: 'Growing the woods', urls: FOREST_SPRITES },
    { stage: 'landmarks', label: 'Gathering the wildlife', urls: LANDMARK_AND_FAUNA_SPRITES },
  ]
  const total = stages.reduce((count, { urls }) => count + urls.length, 0)
  loaderPromise = (async () => {
    let loaded = 0
    for (const { stage, label, urls } of stages) {
      setLoadState({ loadStage: stage, loadLabel: label, catReady: stage !== 'cat' })
      await preloadTextureBatch(urls, {
        priority: stage === 'cat' ? 'high' : 'auto',
        concurrency: 6,
        onProgress: count => setLoadState({ loadProgress: Math.round(95 * (loaded + count) / total) }),
      })
      loaded += urls.length
      await nextFrame()
      await yieldToMain()
    }
    setLoadState({ loadStage: 'ready', worldReady: true, loadLabel: 'Opening the clearing' })
    // Optional sound is independent of the visual readiness gate.
    void sfx.loadWhenReady().catch(error => console.warn('Sound effects unavailable', error))
    prefetchBackgroundMusicLast()
  })().catch(error => {
    loaderPromise = null
    setLoadState({ loadProgress: 0, loadLabel: 'Loading interrupted' })
    throw error
  })
  return loaderPromise
}
