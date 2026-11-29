import { usePortfolioStore } from '../store/usePortfolioStore'
import { CURATED_TRACKS } from '../data/musicData'
import { sfx } from './sfxPlayer'
import { nextFrame, preloadTextureBatch, yieldToMain } from './textureCache'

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
  '/assets/trees/tree_orange_gouache.webp',
  '/assets/trees/tree_triangular_pine.webp',
  '/assets/trees/tree_tiered_conifer.webp',
  '/assets/trees/tree_golden_gouache.webp',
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
  '/assets/fauna/fox_sleep_0.webp',
  '/assets/fauna/fox_sit_0.webp',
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

  loaderPromise = (async () => {
    // Stage 1: Cat sprites FIRST
    setLoadState({
      loadStage: 'cat',
      loadProgress: 8,
      loadLabel: 'Loading traveler...',
    })
    await preloadTextureBatch(CAT_CORE_SPRITES, { priority: 'high', concurrency: 4 })
    await preloadTextureBatch(CAT_EXTRA_SPRITES, { priority: 'high', concurrency: 5 })

    // Cat + terrain can mount immediately
    setLoadState({
      catReady: true,
      loadStage: 'clearing',
      loadProgress: 30,
      loadLabel: 'Setting the clearing...',
    })
    await nextFrame()
    await yieldToMain()

    // Stage 2: Spawn clearing (campfire, signs)
    await preloadTextureBatch(CLEARING_SPRITES, { priority: 'auto', concurrency: 4 })
    setLoadState({
      loadStage: 'forest',
      loadProgress: 55,
      loadLabel: 'Growing the woods...',
    })
    await nextFrame()
    await yieldToMain()

    // Stage 3: Trees & flora
    await preloadTextureBatch(FOREST_SPRITES, { priority: 'low', concurrency: 4 })
    setLoadState({
      loadStage: 'landmarks',
      loadProgress: 80,
      loadLabel: 'Awakening guardians...',
    })
    await nextFrame()
    await yieldToMain()

    // Stage 4: Landmarks, robots & wildlife
    await preloadTextureBatch(LANDMARK_AND_FAUNA_SPRITES, { priority: 'low', concurrency: 4 })
    setLoadState({
      loadStage: 'ready',
      worldReady: true,
      loadProgress: 100,
      loadLabel: 'Ready',
    })
    await nextFrame()

    // Stage 5: SFX & background music strictly LAST
    await sfx.loadWhenReady()
    prefetchBackgroundMusicLast()
  })()

  return loaderPromise
}
