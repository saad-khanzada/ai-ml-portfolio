import Image from 'next/image'
import type {ContentImage} from '@/types/sanity.generated'
import {sharpSizes} from '@/lib/imageSizes'
import {getCroppedDimensions, getImageUrl} from '@/sanity/lib/image'
import styles from './CardImage.module.css'

const FRAME_RATIO = 16 / 9
// Images within 10% of the frame ratio fill it; others are shown whole on a mat
// so workflow diagrams and screenshots are never cropped.
const COVER_TOLERANCE = 0.1

type CardImageProps = {
  image: ContentImage | null | undefined
  sizes: string
  chip?: string | null
  preload?: boolean
  video?: boolean
}

export function CardImage({image, sizes, chip, preload = false, video = false}: CardImageProps) {
  const alt = image?.alt?.trim()
  const dimensions = getCroppedDimensions(image)
  if (!alt || !dimensions) return null

  const src = getImageUrl(image, {width: Math.min(dimensions.width, 2400)})
  if (!src) return null

  const ratio = dimensions.width / dimensions.height
  const fit = Math.abs(ratio - FRAME_RATIO) / FRAME_RATIO <= COVER_TOLERANCE
    ? 'cover'
    : 'contain'

  return (
    <div className={styles.frame} data-fit={fit}>
      <Image
        className={styles.image}
        src={src}
        alt={alt}
        width={dimensions.width}
        height={dimensions.height}
        sizes={sharpSizes(sizes)}
        quality={85}
        preload={preload}
      />
      {video && (
        <span className={styles.play} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M8 5.5v13l11-6.5-11-6.5Z" /></svg>
        </span>
      )}
      {chip?.trim() && <span className={styles.chip}>{chip.trim()}</span>}
    </div>
  )
}
