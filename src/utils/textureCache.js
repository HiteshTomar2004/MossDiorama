import * as THREE from 'three'
import { getDecodedImage } from './sceneImages'

const textureMap = new Map()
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
  const image = getDecodedImage(url)
  const tex = image ? new THREE.Texture(image) : fallbackLoader.load(url)
  configureTexture(tex, options)
  textureMap.set(url, tex)
  return tex
}
