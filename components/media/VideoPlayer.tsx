'use client'

import {useCallback, useEffect, useId, useState} from 'react'
import styles from './VideoPlayer.module.css'

const PLAY_EVENT = 'site:video-play'

/**
 * Click-to-load YouTube video. Only a small picture is loaded with the page; the
 * privacy-enhanced player follows after the visitor presses play. Leaving the page
 * removes the player, and starting one video stops any other on the page.
 */
export function VideoPlayer({id, title, anchor}: {
  id: string
  title: string
  /** Links to #anchor elsewhere on the page start the video as well. */
  anchor?: string
}) {
  const playerId = useId()
  const [playing, setPlaying] = useState(false)
  // YouTube has the sharp picture for most videos, not for all of them.
  const [sharp, setSharp] = useState(true)

  useEffect(() => {
    if (!playing) return
    window.dispatchEvent(new CustomEvent(PLAY_EVENT, {detail: playerId}))
    const stop = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== playerId) setPlaying(false)
    }
    window.addEventListener(PLAY_EVENT, stop)
    return () => window.removeEventListener(PLAY_EVENT, stop)
  }, [playing, playerId])

  useEffect(() => {
    if (!anchor) return
    const start = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null
      if (link?.getAttribute('href') === '#' + anchor) setPlaying(true)
    }
    document.addEventListener('click', start)
    return () => document.removeEventListener('click', start)
  }, [anchor])

  // A missing picture arrives as a grey 120 px placeholder, not as an error.
  const check = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth <= 120) setSharp(false)
  }, [])

  return (
    <div id={anchor} className={styles.frame}>
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <a
          className={styles.poster}
          href={`https://www.youtube.com/watch?v=${id}`}
          onClick={(event) => {
            // Without JavaScript, or with Ctrl/Cmd, the link opens YouTube instead.
            if (event.ctrlKey || event.metaKey || event.shiftKey) return
            event.preventDefault()
            setPlaying(true)
          }}
          aria-label={'Play video: ' + title}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={check}
            src={`https://i.ytimg.com/vi/${id}/${sharp ? 'maxresdefault' : 'hqdefault'}.jpg`}
            alt="" loading="lazy" decoding="async" width={1280} height={720}
            onLoad={(event) => check(event.currentTarget)}
            onError={() => setSharp(false)}
          />
          <span className={styles.play} aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28"><path fill="currentColor" d="M8 5.5v13l11-6.5-11-6.5Z" /></svg>
          </span>
        </a>
      )}
    </div>
  )
}
