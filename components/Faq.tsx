import styles from './Faq.module.css'

export function Faq({items}: {items: {q: string; a: string}[]}) {
  return (
    <div className={styles.faq}>
      {items.map((item) => (
        <details key={item.q}>
          <summary>{item.q}</summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  )
}
