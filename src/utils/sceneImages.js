// Download and decode the sprites without initializing Three.js during the jump.
const images = new Map()
const inFlightMap = new Map()

export function getDecodedImage(url) {
  return images.get(url)
}

function preloadImage(url, priority) {
  if (images.has(url)) {
    return Promise.resolve(images.get(url))
  }
  if (inFlightMap.has(url)) {
    return inFlightMap.get(url)
  }

  const promise = new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    if ('fetchPriority' in img) {
      img.fetchPriority = priority
    }

    const finalize = () => {
      images.set(url, img)
      inFlightMap.delete(url)
      resolve(img)
    }

    function fail() {
      inFlightMap.delete(url)
      reject(new Error('Unable to load ' + url))
    }
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finalize, fail)
      } else {
        finalize()
      }
    }

    img.onerror = fail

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
export async function preloadTextureBatch(urls, { priority = 'auto', concurrency = 4, onProgress } = {}) {
  for (let i = 0; i < urls.length; i += concurrency) {
    const slice = urls.slice(i, i + concurrency)
    await Promise.all(slice.map((url) => preloadImage(url, priority)))
    onProgress?.(i + slice.length, urls.length)
    if (i + concurrency < urls.length) {
      await yieldToMain()
    }
  }
}
