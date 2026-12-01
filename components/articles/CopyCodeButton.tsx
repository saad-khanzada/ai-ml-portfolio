'use client'

import {useEffect, useRef, useState} from 'react'
import {copyText} from '@/lib/clipboard'
import styles from './ArticleBody.module.css'

/** Copies the original, unformatted block text and briefly confirms it. */
export function CopyCodeButton({text, label}: {text: string; label: string}) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  async function copy() {
    const ok = await copyText(text)
    setState(ok ? 'copied' : 'failed')
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 2000)
  }

  return (
    <button type="button" className={styles.copyButton} onClick={copy} data-state={state}
      aria-label={state === 'copied' ? 'Copied' : 'Copy ' + label.toLowerCase()}>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {state === 'copied'
          ? <path d="m5 12.5 4.5 4.5L19 7.5" />
          : <><rect x="8.5" y="8.5" width="11" height="11" rx="2" /><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5" /></>}
      </svg>
      <span className={styles.copyStatus} aria-live="polite">
        {state === 'copied' ? 'Copied!' : state === 'failed' ? 'Copy failed' : ''}
      </span>
    </button>
  )
}
