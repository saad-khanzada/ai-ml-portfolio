'use client'

// Next.js custom image loader for Sanity CDN images.
// Sanity resizes and encodes once; the Next.js optimizer is bypassed so images
// are not compressed twice. Requests never exceed the source (or saved crop)
// width, so low-resolution uploads are not enlarged.

type LoaderArgs = {src: string; width: number; quality?: number}

const DEFAULT_QUALITY = 85

export default function sanityImageLoader({src, width, quality}: LoaderArgs): string {
  let url: URL
  try {
    url = new URL(src)
  } catch {
    return src
  }
  if (url.hostname !== 'cdn.sanity.io') return src

  const dimensions = url.pathname.match(/-(\d+)x(\d+)\.[a-z0-9]+$/i)
  let maxWidth = dimensions ? Number(dimensions[1]) : Number.POSITIVE_INFINITY

  // A saved crop is expressed as rect=left,top,width,height in source pixels.
  const rect = url.searchParams.get('rect')?.split(',').map(Number)
  if (rect && rect.length === 4 && Number.isFinite(rect[2]) && rect[2] > 0) {
    maxWidth = rect[2]
  }

  const requestedWidth = Math.max(1, Math.min(width, maxWidth))
  const baseWidth = Number(url.searchParams.get('w'))
  const baseHeight = Number(url.searchParams.get('h'))

  url.searchParams.set('w', String(Math.round(requestedWidth)))
  if (baseWidth > 0 && baseHeight > 0) {
    // Fixed-ratio crop requested by the caller: keep the same aspect ratio.
    url.searchParams.set('h', String(Math.round(requestedWidth * baseHeight / baseWidth)))
  } else {
    url.searchParams.delete('h')
    url.searchParams.set('fit', 'max')
  }
  url.searchParams.set('q', String(quality || DEFAULT_QUALITY))
  url.searchParams.set('auto', 'format')
  return url.href
}
