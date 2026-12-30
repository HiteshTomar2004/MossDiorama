import React, { useMemo, useRef, useLayoutEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { usePortfolioStore, catLivePos } from '../../store/usePortfolioStore'
import { TREE_OBSTACLES } from './obstacleData'
import {
  CLEARINGS,
  RIVER_POINTS,
  distToPolyline,
} from './mapConfig'
import { sfx } from '../../utils/sfxPlayer'
import { getCachedTexture } from '../../utils/textureCache'

// ─────────────────────────────────────────────────────────────────
// Tree Wind & Cat Interaction Uniforms
// ─────────────────────────────────────────────────────────────────
const treeUniforms = {
  time: { value: 0 },
  catPos: { value: new THREE.Vector3(0, 0, 0) },
}

// Static billboard material (for solid boulders)
function createBillboardMaterial(texture) {
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.05,
    side: THREE.DoubleSide,
    forceSinglePass: true,
    depthWrite: true,
  })

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      `
      #ifdef USE_INSTANCING
        vec4 instanceWorldPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vec4 mvPosition = modelViewMatrix * instanceWorldPos;
        float instScale = length(vec3(instanceMatrix[0].x, instanceMatrix[0].y, instanceMatrix[0].z));
        mvPosition.xy += transformed.xy * instScale;
      #else
        vec4 mvPosition = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        mvPosition.xy += transformed.xy;
      #endif
      gl_Position = projectionMatrix * mvPosition;
      `
    )
  }

  return mat
}

// Interactive Wobbly Tree Billboard Material
function createWobblyTreeBillboardMaterial(texture, uniforms) {
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.05,
    side: THREE.DoubleSide,
    forceSinglePass: true,
    depthWrite: true,
  })

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.time = uniforms.time
    shader.uniforms.catPos = uniforms.catPos

    shader.vertexShader = `
      uniform float time;
      uniform vec3 catPos;
      ${shader.vertexShader}
    `

    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      `
      #ifdef USE_INSTANCING
        vec4 instanceWorldPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vec4 mvPosition = modelViewMatrix * instanceWorldPos;
        float instScale = length(vec3(instanceMatrix[0].x, instanceMatrix[0].y, instanceMatrix[0].z));

        // Tree flexibility: 0.0 at trunk root on ground, 1.0 at upper foliage
        float heightFactor = clamp(uv.y, 0.0, 1.0);
        float flex = pow(heightFactor, 1.35);

        // 1. Organic breeze sway rippling smoothly through forest
        float windPhase = time * 2.2 + instanceWorldPos.x * 0.08 + instanceWorldPos.z * 0.08;
        float windSway = (sin(windPhase) * 0.22 + sin(windPhase * 1.7 + 0.5) * 0.10) * flex * instScale;

        // 2. Interactive Cat phase-through wobble
        vec2 toCat = instanceWorldPos.xz - catPos.xz;
        float distToCat = length(toCat);
        // Brush zone when cat is within 3.5 units
        float brush = smoothstep(3.5, 0.2, distToCat);
        vec2 pushDir = normalize(toCat + vec2(0.001));
        float catScreenPush = (pushDir.x - pushDir.y) * 0.707 * brush * 0.85 * flex;

        // Springy elastic wobble when brushed
        float springWobble = sin(time * 9.0 + instanceWorldPos.x) * exp(-distToCat * 0.8) * brush * 0.55 * flex;

        vec2 localOffset = transformed.xy * instScale;
        localOffset.x += windSway + catScreenPush + springWobble;

        mvPosition.xy += localOffset;
      #else
        vec4 mvPosition = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        mvPosition.xy += transformed.xy;
      #endif
      gl_Position = projectionMatrix * mvPosition;
      `
    )
  }

  return mat
}

function makeCanvasTex(canvas) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  return tex
}

// ─────────────────────────────────────────────────────────────────
// Authentic Wayfinder Painted Slate Boulders
// Directly matching standing stones & mushrooms in media_1789141834072.png
// ─────────────────────────────────────────────────────────────────

function createWayfinderStandingStone() {
  const c = document.createElement('canvas')
  c.width = 384
  c.height = 420
  const g = c.getContext('2d')
  g.clearRect(0, 0, 384, 420)

  g.fillStyle = '#52606d'
  g.beginPath()
  g.moveTo(110, 400)
  g.quadraticCurveTo(70, 320, 115, 180)
  g.quadraticCurveTo(155, 50, 192, 40)
  g.quadraticCurveTo(230, 50, 270, 180)
  g.quadraticCurveTo(310, 320, 274, 400)
  g.closePath()
  g.fill()

  g.fillStyle = '#3c4752'
  g.beginPath()
  g.moveTo(192, 40)
  g.quadraticCurveTo(230, 50, 270, 180)
  g.quadraticCurveTo(310, 320, 274, 400)
  g.lineTo(192, 400)
  g.closePath()
  g.fill()

  g.strokeStyle = '#8b9baa'
  g.lineWidth = 12
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(125, 200)
  g.quadraticCurveTo(160, 80, 192, 48)
  g.stroke()

  g.fillStyle = 'rgba(74, 98, 80, 0.85)'
  g.beginPath()
  g.ellipse(192, 395, 95, 20, 0, 0, Math.PI * 2)
  g.fill()

  const drawMushroom = (mx, my, scale = 1.0) => {
    g.strokeStyle = '#e5e7eb'
    g.lineWidth = 3.5 * scale
    g.beginPath()
    g.moveTo(mx, my)
    g.lineTo(mx + 1, my - 16 * scale)
    g.stroke()

    g.fillStyle = '#a7f3d0'
    g.beginPath()
    g.ellipse(mx + 1, my - 17 * scale, 9 * scale, 6.5 * scale, 0, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#ecfdf5'
    g.beginPath()
    g.ellipse(mx + 2, my - 18 * scale, 5 * scale, 3.5 * scale, -0.2, 0, Math.PI * 2)
    g.fill()
  }

  drawMushroom(90, 405, 1.2)
  drawMushroom(115, 412, 0.9)
  drawMushroom(285, 408, 1.1)

  return makeCanvasTex(c)
}

function createWayfinderRoundBoulder() {
  const c = document.createElement('canvas')
  c.width = 384
  c.height = 288
  const g = c.getContext('2d')
  g.clearRect(0, 0, 384, 288)

  g.fillStyle = '#4a5763'
  g.beginPath()
  g.moveTo(60, 260)
  g.quadraticCurveTo(45, 110, 140, 70)
  g.quadraticCurveTo(250, 60, 320, 130)
  g.quadraticCurveTo(345, 230, 290, 265)
  g.closePath()
  g.fill()

  g.fillStyle = '#37424d'
  g.beginPath()
  g.moveTo(180, 65)
  g.quadraticCurveTo(250, 60, 320, 130)
  g.quadraticCurveTo(345, 230, 290, 265)
  g.lineTo(170, 265)
  g.closePath()
  g.fill()

  g.strokeStyle = '#8595a4'
  g.lineWidth = 10
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(95, 115)
  g.quadraticCurveTo(160, 75, 240, 95)
  g.stroke()

  g.fillStyle = 'rgba(68, 92, 75, 0.80)'
  g.beginPath()
  g.ellipse(165, 85, 65, 18, -0.05, 0, Math.PI * 2)
  g.fill()

  return makeCanvasTex(c)
}

// ─────────────────────────────────────────────────────────────────
// Tree & Boulder Definitions
// ─────────────────────────────────────────────────────────────────
const TREE_DEFS = [
  { url: '/assets/trees/ember.webp', w: 7.6, h: 10.8 },
  { url: '/assets/trees/juniper.webp', w: 3.8, h: 12.0 },
  { url: '/assets/trees/cloud.webp', w: 8.6, h: 10.6 },
  { url: '/assets/trees/honey.webp', w: 7.6, h: 10.8 },
]

const WAYFINDER_BOULDER_DEFS = [
  { url: '/assets/props/rock_standing_stone.webp', w: 3.4, h: 6.2 },
  { url: '/assets/props/rock_moss_boulder.webp', w: 4.2, h: 3.5 },
]

// ─────────────────────────────────────────────────────────────────
// GPU-Instanced Group Components (4-quadrant hardware frustum culled)
// ─────────────────────────────────────────────────────────────────
function splitByQuadrant(instances, getXY) {
  const buckets = [[], [], [], []]
  instances.forEach((inst) => {
    const [x, z] = getXY(inst)
    buckets[(x >= 0 ? 1 : 0) + (z >= 0 ? 2 : 0)].push(inst)
  })
  return buckets
}

const QuadrantMeshChunk = ({ geometry, material, instances }) => {
  const meshRef = useRef()

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh || instances.length === 0) return
    const dummy = new THREE.Object3D()
    instances.forEach((inst, i) => {
      dummy.position.set(inst.pos[0], 0, inst.pos[1])
      dummy.scale.set(inst.scale, inst.scale, inst.scale)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
    if (mesh.boundingSphere) {
      mesh.boundingSphere.radius += 16
    }
  }, [instances])

  if (instances.length === 0) return null

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, instances.length]}
    />
  )
}

const InstancedMeshGroup = ({ geometry, material, instances }) => {
  const quadrants = useMemo(() => splitByQuadrant(instances, (i) => i.pos), [instances])
  if (instances.length === 0) return null
  return (
    <group>
      {quadrants.map((qItems, qIdx) => (
        <QuadrantMeshChunk
          key={qIdx}
          geometry={geometry}
          material={material}
          instances={qItems}
        />
      ))}
    </group>
  )
}

const QuadrantShadowChunk = ({ geometry, material, instances }) => {
  const meshRef = useRef()

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh || instances.length === 0) return
    const dummy = new THREE.Object3D()
    instances.forEach((inst, i) => {
      dummy.position.set(inst.pos[0], 0.02, inst.pos[1])
      dummy.scale.set(inst.width * inst.scale, 1, inst.length * inst.scale)
      dummy.rotation.y = Math.atan2(45, 35)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
    if (mesh.boundingSphere) {
      mesh.boundingSphere.radius += 10
    }
  }, [instances])

  if (instances.length === 0) return null

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, instances.length]}
    />
  )
}

// The texture's foot is the instance origin. Local -Z points away from the sun.
const InstancedShadowGroup = ({ instances }) => {
  const shadowGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1, 1)
    geo.rotateX(-Math.PI / 2)
    geo.translate(0, 0, -0.25)
    return geo
  }, [])

  const shadowMat = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 128
    const ctx = canvas.getContext('2d')
    function ellipse(y, rx, ry, opacity) {
      ctx.save()
      ctx.translate(64, y)
      ctx.scale(rx, ry)
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
      grad.addColorStop(0, `rgba(40, 32, 20, ${opacity})`)
      grad.addColorStop(1, 'rgba(40, 32, 20, 0)')
      ctx.fillStyle = grad
      ctx.fillRect(-1, -1, 2, 2)
      ctx.restore()
    }
    ellipse(51, 62, 49, 0.28)
    ellipse(78, 13, 31, 0.24)
    ellipse(96, 35, 19, 0.58)

    const tex = new THREE.CanvasTexture(canvas)
    return new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      opacity: 0.82,
    })
  }, [])

  const quadrants = useMemo(() => splitByQuadrant(instances, (i) => i.pos), [instances])

  if (instances.length === 0) return null

  return (
    <group>
      {quadrants.map((qItems, qIdx) => (
        <QuadrantShadowChunk
          key={qIdx}
          geometry={shadowGeo}
          material={shadowMat}
          instances={qItems}
        />
      ))}
    </group>
  )
}

// ─────────────────────────────────────────────────────────────────
// Main Forest Trees & Boulders Component
// ─────────────────────────────────────────────────────────────────
export const ForestTrees = () => {
  // Use the preloaded transparent sprites drawn in art/woodland.js
  const { treeMaterials, treeGeometries } = useMemo(() => {
    const mats = TREE_DEFS.map((d) => {
      const tex = getCachedTexture(d.url)
      return createWobblyTreeBillboardMaterial(tex, treeUniforms)
    })
    const geos = TREE_DEFS.map((d) => {
      const geo = new THREE.PlaneGeometry(d.w, d.h)
      geo.translate(0, d.h * 0.48, 0)
      return geo
    })
    return { treeMaterials: mats, treeGeometries: geos }
  }, [])

  // Pre-generate boulder textures, geometries, materials using preloaded transparent PNGs
  const { boulderMaterials, boulderGeometries } = useMemo(() => {
    const mats = WAYFINDER_BOULDER_DEFS.map((d) => {
      const tex = getCachedTexture(d.url)
      return createBillboardMaterial(tex)
    })
    const geos = WAYFINDER_BOULDER_DEFS.map((d) => {
      const geo = new THREE.PlaneGeometry(d.w, d.h)
      geo.translate(0, d.h * 0.48, 0)
      return geo
    })
    return { boulderMaterials: mats, boulderGeometries: geos }
  }, [])

  const lastTreeRustleTime = useRef(0)
  const brushedTreeIndexRef = useRef(-1)

  // Calculate tree and boulder positions across the 360-unit world
  // Phase-through trees: zero collision pushout so player can walk through trees and wobble them!
  // Solid boulders: physical hitboxes preserved!
  const { treeBuckets, boulderBuckets, allShadowInstances, allTreePositions } = useMemo(() => {
    const tBuckets = Array.from({ length: TREE_DEFS.length }, () => [])
    const bBuckets = Array.from({ length: WAYFINDER_BOULDER_DEFS.length }, () => [])
    const shadows = []
    const allTreePositions = []

    TREE_OBSTACLES.length = 0

    const addTree = (typeIdx, [x, z], scale = 1.0) => {
      const tIdx = typeIdx % TREE_DEFS.length
      tBuckets[tIdx].push({ pos: [x, z], scale })
      const { w, h } = TREE_DEFS[tIdx]
      shadows.push({ pos: [x, z], scale, width: w * 0.8, length: h * 0.6 })
      allTreePositions.push({ x, z, r: 2.8 * scale })
    }

    const addBoulder = (typeIdx, [x, z], scale = 1.0) => {
      const bIdx = typeIdx % WAYFINDER_BOULDER_DEFS.length
      bBuckets[bIdx].push({ pos: [x, z], scale })
      const { w, h } = WAYFINDER_BOULDER_DEFS[bIdx]
      shadows.push({ pos: [x, z], scale, width: w, length: h * 0.85 })
      TREE_OBSTACLES.push({ x, z, r: 1.1 * scale }) // Solid hitbox for rocks!
    }

    // Safety checks
    const isInRiver = (x, z) => distToPolyline(x, z, RIVER_POINTS) < 7.2
    const isInClearing = (x, z) => {
      for (const key of Object.keys(CLEARINGS)) {
        const cl = CLEARINGS[key]
        // Allow framing trees around campfire perimeter (radius 10.5) while keeping fire pit open
        const rCheck = key === 'campfire' ? 10.5 : cl.radius + 1.2
        if (Math.hypot(x - cl.x, z - cl.z) < rCheck) return true
      }
      return false
    }
    const isNearBridge = (x, z) => Math.hypot(x - 30, z + 26.5) < 22.0
    const isNearLake = (x, z) => Math.hypot(x - 101.5, z - (-77.0)) < 13.5

    const isSafe = (x, z) =>
      !isInRiver(x, z) &&
      !isInClearing(x, z) &&
      !isNearBridge(x, z) &&
      !isNearLake(x, z)

    // ─────────────────────────────────────────────────────────────
    // Scenic Copses (26 copses + 14 lone sentinel pines = ~70 trees total)
    // De-stacked: companion trees spaced 10.5-12.5 units along screen-horizontal axis
    // ─────────────────────────────────────────────────────────────
    const SCENIC_COPSES = [
      // 0A. Campfire West Framing Copse (Directly visible in starting view!)
      { cx: -15, cz: -11, trees: [{ type: 0, dx: 0, dz: 0, s: 1.05 }, { type: 2, dx: 8.0, dz: -7.0, s: 0.92 }] },
      // 0B. Campfire Southeast Framing Copse (Shifted outward to keep spawn clearings & signs unobstructed!)
      { cx: 26.0, cz: 14.0, trees: [{ type: 3, dx: 0, dz: 0, s: 1.02 }, { type: 1, dx: -7.5, dz: 8.5, s: 0.98 }] },

      // 1. West Meadow Copse (Ember + Cloud)
      { cx: -48, cz: -18, trees: [{ type: 0, dx: 0, dz: 0, s: 1.05 }, { type: 2, dx: 8.5, dz: -7.5, s: 0.95 }] },
      // 2. Far West Copse near Blog
      { cx: -82, cz: -15, trees: [{ type: 3, dx: 0, dz: 0, s: 1.0 }, { type: 1, dx: -7.5, dz: 8.5, s: 1.05 }] },
      // 3. North Copse toward Projects
      { cx: -35, cz: -65, trees: [{ type: 0, dx: 0, dz: 0, s: 1.1 }, { type: 2, dx: 8.5, dz: -7.0, s: 0.9 }, { type: 3, dx: -8.0, dz: 8.0, s: 0.95 }] },
      // 4. Northeast Riverside Copse
      { cx: 62, cz: -55, trees: [{ type: 3, dx: 0, dz: 0, s: 1.05 }, { type: 2, dx: -7.5, dz: 8.0, s: 0.9 }] },
      // 5. North Plateau Grove
      { cx: 14, cz: -96, trees: [{ type: 0, dx: 0, dz: 0, s: 1.15 }, { type: 1, dx: 8.0, dz: -7.5, s: 1.05 }] },
      // 6. Northwest Deep Woods
      { cx: -68, cz: -100, trees: [{ type: 2, dx: 0, dz: 0, s: 1.0 }, { type: 3, dx: 8.0, dz: -7.5, s: 0.95 }] },
      // 7. Southwest Glade toward Resume
      { cx: -58, cz: 42, trees: [{ type: 0, dx: 0, dz: 0, s: 1.05 }, { type: 1, dx: -7.5, dz: 8.0, s: 1.05 }] },
      // 8. South-Central Meadow
      { cx: -18, cz: 68, trees: [{ type: 3, dx: 0, dz: 0, s: 1.0 }, { type: 2, dx: 8.5, dz: -7.0, s: 0.9 }] },
      // 9. Southeast Meadow toward Contact
      { cx: 48, cz: 48, trees: [{ type: 0, dx: 0, dz: 0, s: 1.05 }, { type: 2, dx: -7.5, dz: 8.5, s: 0.95 }] },
      // 10. East Plateau Grove
      { cx: 82, cz: 62, trees: [{ type: 3, dx: 0, dz: 0, s: 1.1 }, { type: 1, dx: 8.0, dz: -7.5, s: 1.05 }] },
      // 11. South River Copse
      { cx: 98, cz: -18, trees: [{ type: 0, dx: 0, dz: 0, s: 1.0 }, { type: 2, dx: -7.5, dz: 8.0, s: 0.9 }] },
      // 12. Far South Deep Glade
      { cx: 15, cz: 118, trees: [{ type: 3, dx: 0, dz: 0, s: 1.05 }, { type: 2, dx: 8.5, dz: -7.5, s: 0.9 }] },
      // 13. River Approach Copse
      { cx: -25, cz: -45, trees: [{ type: 0, dx: 0, dz: 0, s: 1.05 }, { type: 2, dx: 8.0, dz: -7.0, s: 0.9 }] },
      // 14. South Pathway Copse
      { cx: 36, cz: 76, trees: [{ type: 3, dx: 0, dz: 0, s: 1.1 }, { type: 1, dx: -7.5, dz: 8.0, s: 1.05 }] },
      // 15. Northeast Hills Copse
      { cx: 66, cz: -88, trees: [{ type: 0, dx: 0, dz: 0, s: 1.0 }, { type: 2, dx: 8.0, dz: -7.5, s: 0.95 }] },

      // NEW COPSES (Denser, richer storybook woodland framing):
      // 16. Northwest Far Rim
      { cx: -105, cz: -80, trees: [{ type: 1, dx: 0, dz: 0, s: 1.15 }, { type: 3, dx: 8.5, dz: -7.5, s: 1.0 }] },
      // 17. Far West Meadow Rim
      { cx: -125, cz: 18, trees: [{ type: 0, dx: 0, dz: 0, s: 1.05 }, { type: 2, dx: -7.5, dz: 8.0, s: 0.95 }] },
      // 18. Southwest Far Woods
      { cx: -85, cz: 108, trees: [{ type: 3, dx: 0, dz: 0, s: 1.1 }, { type: 1, dx: 8.0, dz: -7.5, s: 1.05 }] },
      // 19. South Deep Woods
      { cx: -45, cz: 118, trees: [{ type: 0, dx: 0, dz: 0, s: 1.05 }, { type: 2, dx: -7.5, dz: 8.0, s: 0.9 }] },
      // 20. Far South Forest Rim
      { cx: 58, cz: 122, trees: [{ type: 3, dx: 0, dz: 0, s: 1.1 }, { type: 1, dx: 8.5, dz: -7.5, s: 1.0 }] },
      // 21. Southeast Far Ridge
      { cx: 112, cz: 68, trees: [{ type: 0, dx: 0, dz: 0, s: 1.05 }, { type: 2, dx: -7.5, dz: 8.0, s: 0.95 }] },
      // 22. Far East Waterside Forest
      { cx: 118, cz: -55, trees: [{ type: 3, dx: 0, dz: 0, s: 1.05 }, { type: 1, dx: 8.0, dz: -7.5, s: 1.1 }] },
      // 23. North Mountain Rim
      { cx: -8, cz: -118, trees: [{ type: 0, dx: 0, dz: 0, s: 1.15 }, { type: 2, dx: 8.5, dz: -7.0, s: 0.95 }] },
      // 24. North-Northeast Far Woods
      { cx: 92, cz: -98, trees: [{ type: 3, dx: 0, dz: 0, s: 1.1 }, { type: 2, dx: -7.5, dz: 8.0, s: 0.9 }] },
    ]

    SCENIC_COPSES.forEach((copse, cIdx) => {
      copse.trees.forEach((tr) => {
        const tx = copse.cx + tr.dx
        const tz = copse.cz + tr.dz
        if (isSafe(tx, tz)) {
          addTree(tr.type, [tx, tz], tr.s)
        }
      })
      if (isSafe(copse.cx + 4.0, copse.cz - 3.5)) {
        addBoulder(cIdx % 2, [copse.cx + 4.0, copse.cz - 3.5], 0.92)
      }
    })

    // Lone Sentinel Pines in wide open vistas (matching screenshot media_1789155597530.png)
    const LONE_TREES = [
      { x: -28, z: 24, type: 1, s: 1.15 },
      { x: 32, z: 18, type: 1, s: 1.10 },
      { x: -78, z: 68, type: 1, s: 1.20 },
      { x: 62, z: 92, type: 1, s: 1.15 },
      { x: 18, z: -48, type: 1, s: 1.10 },
      { x: -85, z: -68, type: 2, s: 1.05 },
      { x: -42, z: 88, type: 1, s: 1.12 },
      // New lone sentinel trees
      { x: -52, z: -75, type: 1, s: 1.15 },
      { x: 44, z: -98, type: 1, s: 1.12 },
      { x: 106, z: 24, type: 3, s: 1.08 },
      { x: -112, z: 54, type: 1, s: 1.15 },
      { x: -22, z: 102, type: 1, s: 1.10 },
      { x: 74, z: -24, type: 1, s: 1.15 },
    ]

    LONE_TREES.forEach((tr) => {
      if (isSafe(tr.x, tr.z)) {
        addTree(tr.type, [tr.x, tr.z], tr.s)
      }
    })

    return {
      treeBuckets: tBuckets,
      boulderBuckets: bBuckets,
      allShadowInstances: shadows,
      allTreePositions,
    }
  }, [])

  // Hook up continuous wind, interactive cat wobble, and calm canopy rustle sound
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    treeUniforms.time.value = t
    const isMoving = usePortfolioStore.getState().catIsMoving
    treeUniforms.catPos.value.set(catLivePos[0], catLivePos[1], catLivePos[2])

    // When cat is actively walking and brushes through/near a tree: rustle ONCE on entry
    if (isMoving) {
      let insideTreeIdx = -1
      for (let i = 0; i < allTreePositions.length; i++) {
        const tr = allTreePositions[i]
        const dx = catLivePos[0] - tr.x
        const dz = catLivePos[2] - tr.z
        // Fast bounding box check before distance calculation
        if (Math.abs(dx) < 3.2 && Math.abs(dz) < 3.2) {
          if (dx * dx + dz * dz < tr.r * tr.r) {
            insideTreeIdx = i
            break
          }
        }
      }

      if (insideTreeIdx !== -1) {
        if (brushedTreeIndexRef.current !== insideTreeIdx && t - lastTreeRustleTime.current > 0.8) {
          brushedTreeIndexRef.current = insideTreeIdx
          lastTreeRustleTime.current = t
          sfx.playTreeRustle()
        }
      } else {
        brushedTreeIndexRef.current = -1
      }
    }
  })

  return (
    <group>
      {/* 1. All Contact Shadows rendered in a Single GPU Draw Call */}
      <InstancedShadowGroup instances={allShadowInstances} />

      {/* 2. Woodland tree sprites (GPU Instanced) */}
      {treeBuckets.map((instances, idx) => (
        <InstancedMeshGroup
          key={`woodland-tree-${idx}`}
          geometry={treeGeometries[idx]}
          material={treeMaterials[idx]}
          instances={instances}
        />
      ))}

      {/* 3. Authentic Wayfinder Slate Boulders & Mushrooms (GPU Instanced) */}
      {boulderBuckets.map((instances, idx) => (
        <InstancedMeshGroup
          key={`wayfinder-boulder-${idx}`}
          geometry={boulderGeometries[idx]}
          material={boulderMaterials[idx]}
          instances={instances}
        />
      ))}
    </group>
  )
}
