import React, { useMemo, useRef, useEffect, useLayoutEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Generates a stylized gouache thundercloud puff on a lightweight 128x128 canvas
 * with silver-slate upper billows and deep stormy charcoal-slate undersides.
 */
function createThunderCloudTexture() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, size, size)

  const lobes = [
    // Deep storm underbelly (centered cleanly inside canvas so bottom edges stay wispy)
    { x: 64, y: 76, r: 34, cCore: 'rgba(54, 62, 76, 0.96)', cMid: 'rgba(74, 84, 100, 0.78)', cEdge: 'rgba(54, 62, 76, 0.0)' },
    { x: 38, y: 74, r: 26, cCore: 'rgba(60, 68, 82, 0.92)', cMid: 'rgba(82, 92, 108, 0.72)', cEdge: 'rgba(60, 68, 82, 0.0)' },
    { x: 90, y: 73, r: 27, cCore: 'rgba(60, 68, 82, 0.92)', cMid: 'rgba(82, 92, 108, 0.72)', cEdge: 'rgba(60, 68, 82, 0.0)' },
    // Mid thunderhead body
    { x: 64, y: 58, r: 34, cCore: 'rgba(98, 109, 125, 0.96)', cMid: 'rgba(82, 92, 108, 0.76)', cEdge: 'rgba(82, 92, 108, 0.0)' },
    // Sculpted silver-overcast upper crowns
    { x: 48, y: 42, r: 26, cCore: 'rgba(154, 165, 180, 0.95)', cMid: 'rgba(114, 125, 140, 0.72)', cEdge: 'rgba(114, 125, 140, 0.0)' },
    { x: 80, y: 45, r: 24, cCore: 'rgba(146, 157, 172, 0.94)', cMid: 'rgba(108, 119, 134, 0.70)', cEdge: 'rgba(108, 119, 134, 0.0)' },
  ]

  lobes.forEach((l) => {
    const grad = ctx.createRadialGradient(l.x, l.y - l.r * 0.14, l.r * 0.1, l.x, l.y, l.r)
    grad.addColorStop(0.0, l.cCore)
    grad.addColorStop(0.56, l.cMid)
    grad.addColorStop(1.0, l.cEdge)
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2)
    ctx.fill()
  })

  // Feather the very bottom edge softly into storm mist
  ctx.globalCompositeOperation = 'destination-out'
  const fadeGrad = ctx.createLinearGradient(0, size * 0.74, 0, size * 0.96)
  fadeGrad.addColorStop(0.0, 'rgba(0, 0, 0, 0.0)')
  fadeGrad.addColorStop(1.0, 'rgba(0, 0, 0, 1.0)')
  ctx.fillStyle = fadeGrad
  ctx.fillRect(0, size * 0.74, size, size * 0.26)
  ctx.globalCompositeOperation = 'source-over'

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearMipmapLinearFilter
  return tex
}

const cloudUniforms = {
  time: { value: 0 },
}

function createCloudBillboardMaterial(texture) {
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.08,
    depthWrite: false,
    side: THREE.FrontSide,
    opacity: 0.94,
  })

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.time = cloudUniforms.time

    shader.vertexShader = `
      uniform float time;
      ${shader.vertexShader}
    `

    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      `
      #ifdef USE_INSTANCING
        vec4 instanceWorldPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float phase = instanceWorldPos.x * 0.05 + instanceWorldPos.z * 0.04;
        instanceWorldPos.x += sin(time * 0.25 + phase) * 1.2;
        instanceWorldPos.y += cos(time * 0.36 + phase * 1.3) * 0.24;
        vec4 mvPosition = modelViewMatrix * instanceWorldPos;
        float scaleX = length(vec3(instanceMatrix[0].x, instanceMatrix[0].y, instanceMatrix[0].z));
        float scaleY = length(vec3(instanceMatrix[1].x, instanceMatrix[1].y, instanceMatrix[1].z));
        mvPosition.x += transformed.x * scaleX;
        mvPosition.y += transformed.y * scaleY;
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

const CloudQuadrantMesh = ({ geometry, material, instances }) => {
  const meshRef = useRef()

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh || instances.length === 0) return
    const dummy = new THREE.Object3D()
    const tint = new THREE.Color()
    instances.forEach((inst, i) => {
      dummy.position.set(inst.pos[0], inst.pos[1], inst.pos[2])
      dummy.scale.set(inst.scale[0], inst.scale[1], inst.scale[2])
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      tint.setRGB(inst.shade * 0.96, inst.shade * 0.98, inst.shade * 1.03)
      mesh.setColorAt(i, tint)
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true
    }
    mesh.computeBoundingSphere()
    if (mesh.boundingSphere) {
      // Pad for billboard scale + gentle drift so frustum culling never pops edges
      mesh.boundingSphere.radius += 26
    }
  }, [instances])

  if (instances.length === 0) return null

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, instances.length]}
      renderOrder={12}
    />
  )
}

/**
 * WorldBoundaryClouds
 * Single staggered ring of 44 sculpted grey thunderclouds split into 4 frustum-culled quadrants
 * so center exploration pays 0 cloud draw cost and edge views minimize alpha overdraw.
 */
export const WorldBoundaryClouds = () => {
  const { geometry, material, texture, quadrants } = useMemo(() => {
    const tex = createThunderCloudTexture()
    const geo = new THREE.PlaneGeometry(1, 1)
    geo.translate(0, 0.5, 0)
    const mat = createCloudBillboardMaterial(tex)

    let seed = 7719
    const prng = () => {
      seed = (seed * 9301 + 49297) % 233280
      return seed / 233280
    }

    const qBuckets = [[], [], [], []]
    const total = 44
    for (let i = 0; i < total; i++) {
      const isBackRow = i % 2 === 1
      const angle = (i / total) * Math.PI * 2 + (prng() - 0.5) * (Math.PI * 2 / total) * 0.40
      const radius = (isBackRow ? 150 : 144) + prng() * 6
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius
      const w = (isBackRow ? 30 : 26) + prng() * 8
      const h = w * ((isBackRow ? 0.54 : 0.48) + (prng() - 0.5) * 0.08)
      const y = isBackRow ? 1.8 + prng() * 2.4 : 0.4 + prng() * 1.1
      const shade = isBackRow ? 0.80 + prng() * 0.12 : 0.90 + prng() * 0.12

      const qIdx = (x >= 0 ? 1 : 0) + (z >= 0 ? 2 : 0)
      qBuckets[qIdx].push({ pos: [x, y, z], scale: [w, h, 1], shade })
    }

    return { geometry: geo, material: mat, texture: tex, quadrants: qBuckets }
  }, [])

  useEffect(() => {
    return () => {
      geometry.dispose()
      material.dispose()
      texture.dispose()
    }
  }, [geometry, material, texture])

  useFrame(({ clock }) => {
    cloudUniforms.time.value = clock.getElapsedTime()
  })

  return (
    <group>
      {quadrants.map((items, qIdx) => (
        <CloudQuadrantMesh
          key={qIdx}
          geometry={geometry}
          material={material}
          instances={items}
        />
      ))}
    </group>
  )
}
