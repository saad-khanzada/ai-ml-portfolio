import styles from './PreviewBanner.module.css'

/** Shown only while Draft Mode is on, so drafts are never mistaken for live content. */
export function PreviewBanner() {
  return (
    <div className={styles.banner} role="status">
      <span>Draft preview: you are seeing unpublished changes.</span>
      <a href="/api/draft-mode/disable" className={styles.exit}>Exit preview</a>
    </div>
  )
}
