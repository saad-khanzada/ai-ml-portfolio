'use client'

import {useState} from 'react'
import styles from './ArticleBody.module.css'

/**
 * Click-to-load YouTube video: shows a lightweight thumbnail and only loads the
 * privacy-enhanced player after the reader chooses to watch.
 */
export function YouTubeEmbed({id, title}: {id: string; title: string}) {
  const [playing, setPlaying] = useState(false)

  if (playing) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
        title={title}
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    )
  }

  return (
    <a
      className={styles.videoPoster}
      href={`https://www.youtube.com/watch?v=${id}`}
      onClick={(event) => {
        event.preventDefault()
        setPlaying(true)
      }}
      aria-label={'Play video: ' + title}
    >
      {/* Static YouTube thumbnail (about 15–30 KB), loaded lazily. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" width={480} height={360} />
      <span className={styles.playButton} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M8 5.5v13l11-6.5-11-6.5Z" /></svg>
      </span>
    </a>
  )
}
