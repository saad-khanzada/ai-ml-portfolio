'use client'

import {useEffect} from 'react'

/**
 * Highlights the table-of-contents entry for the section being read and closes
 * the mobile contents box after a link is chosen. Links work without it.
 */
export function TocTracker({ids}: {ids: string[]}) {
  useEffect(() => {
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-article-toc] a[href^="#"]'))
    const headings = ids
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null)
    if (!links.length || !headings.length) return

    const setActive = (id: string) => {
      for (const link of links) {
        if (link.getAttribute('href') === '#' + id) link.setAttribute('aria-current', 'location')
        else link.removeAttribute('aria-current')
      }
    }

    // The active section is the last heading that has scrolled past the top band;
    // at the very end of the page the final heading is active.
    let frame = 0
    const update = () => {
      frame = 0
      let current = headings[0].id
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= 140) current = heading.id
        else break
      }
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      if (atEnd && headings[headings.length - 1].getBoundingClientRect().top < window.innerHeight) {
        current = headings[headings.length - 1].id
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, {passive: true})
    update()

    const onClick = (event: Event) => {
      const link = (event.target as Element).closest('a')
      if (!link) return
      setActive(link.getAttribute('href')!.slice(1))
      link.closest('details')?.removeAttribute('open')
    }
    links.forEach((link) => link.addEventListener('click', onClick))

    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
      links.forEach((link) => link.removeEventListener('click', onClick))
    }
  }, [ids])

  return null
}
