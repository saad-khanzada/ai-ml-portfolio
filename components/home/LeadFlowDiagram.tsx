import styles from './LeadFlowDiagram.module.css'

/**
 * Signature diagram: every lead passes the same checks and ends with one of
 * three decisions. Built in HTML so it stays sharp, accessible and lightweight.
 */
export function LeadFlowDiagram() {
  return (
    <figure className={styles.diagram} aria-labelledby="lead-flow-caption">
      <div className={styles.node}>
        <p className={styles.nodeTitle}>New lead arrives</p>
        <p className={styles.nodeMeta}>Form · Ad · WhatsApp · Email</p>
      </div>

      <span className={styles.connector} aria-hidden="true" />

      <div className={styles.node}>
        <p className={styles.nodeTitle}>Automatic checks</p>
        <ul className={styles.checks}>
          <li>Details complete</li>
          <li>Not a duplicate</li>
          <li>Matches your rules</li>
        </ul>
      </div>

      <span className={styles.connector} aria-hidden="true" />

      <ul className={styles.outcomes} aria-label="Possible decisions">
        <li data-tone="routed">
          <span className={styles.dot} aria-hidden="true" />
          <span>
            <strong>Routed to the right person</strong>
            <small>First reply sent automatically</small>
          </span>
        </li>
        <li data-tone="follow">
          <span className={styles.dot} aria-hidden="true" />
          <span>
            <strong>Follow-up scheduled</strong>
            <small>Stops when the lead replies</small>
          </span>
        </li>
        <li data-tone="review">
          <span className={styles.dot} aria-hidden="true" />
          <span>
            <strong>Held for review</strong>
            <small>Reason recorded: budget not provided</small>
          </span>
        </li>
      </ul>

      <figcaption id="lead-flow-caption" className={styles.caption}>
        Every lead ends with a decision, and a record of why.
      </figcaption>
    </figure>
  )
}
