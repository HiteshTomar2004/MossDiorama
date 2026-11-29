import * as THREE from 'three'

const textureMap = new Map()
const inFlightMap = new Map()
const fallbackLoader = new THREE.TextureLoader()

function configureTexture(tex, { mipmaps = true } = {}) {
  tex.colorSpace = THREE.SRGBColorSpace
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = mipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter
  tex.generateMipmaps = mipmaps
  tex.needsUpdate = true
  return tex
}

/**
 * Returns a cached THREE.Texture synchronously if already preloaded,
 * otherwise starts loading via THREE.TextureLoader and caches the instance.
 */
export function getCachedTexture(url, options = {}) {
  if (textureMap.has(url)) {
    return textureMap.get(url)
  }
  const tex = fallbackLoader.load(url, () => {
    tex.needsUpdate = true
  })
  configureTexture(tex, options)
  textureMap.set(url, tex)
  return tex
}

/**
 * Preloads and decodes an image texture with explicit browser fetchPriority,
 * storing the GPU-ready THREE.Texture in the shared cache.
 */
export function preloadTexture(url, { priority = 'auto', mipmaps = true } = {}) {
  if (textureMap.has(url)) {
    return Promise.resolve(textureMap.get(url))
  }
  if (inFlightMap.has(url)) {
    return inFlightMap.get(url)
  }

  const promise = new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    if ('fetchPriority' in img) {
      img.fetchPriority = priority
    }

    const finalize = () => {
      const tex = new THREE.Texture(img)
      configureTexture(tex, { mipmaps })
      textureMap.set(url, tex)
      inFlightMap.delete(url)
      resolve(tex)
    }

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finalize).catch(finalize)
      } else {
        finalize()
      }
    }

    img.onerror = () => {
      inFlightMap.delete(url)
      resolve(null)
    }

    img.src = url
  })

  inFlightMap.set(url, promise)
  return promise
}

export async function yieldToMain() {
  if (typeof window !== 'undefined' && 'scheduler' in window && typeof window.scheduler.yield === 'function') {
    try {
      await window.scheduler.yield()
      return
    } catch {
      // Fallback to setTimeout below
    }
  }
  await new Promise((resolve) => setTimeout(resolve, 0))
}

export function nextFrame() {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve())
    } else {
      setTimeout(resolve, 16)
    }
  })
}

/**
 * Preloads a list of texture URLs in bounded batches, yielding between batches
 * so UI interaction and frame rendering stay responsive.
 */
export async function preloadTextureBatch(urls, { priority = 'auto', concurrency = 4, mipmaps = true } = {}) {
  for (let i = 0; i < urls.length; i += concurrency) {
    const slice = urls.slice(i, i + concurrency)
    await Promise.all(slice.map((url) => preloadTexture(url, { priority, mipmaps })))
    if (i + concurrency < urls.length) {
      await yieldToMain()
    }
  }
}
