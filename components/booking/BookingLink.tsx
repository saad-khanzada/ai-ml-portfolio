import type {ReactNode} from 'react'

/** Opens the hosted booking page in a new tab. There is no embed and no extra script. */
export function BookingLink({
  href,
  className = 'site-button site-button-primary',
  icon = true,
  onClick,
  children,
}: {
  href: string
  className?: string
  icon?: boolean
  onClick?: () => void
  children: ReactNode
}) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer" onClick={onClick}>
      {icon && <CalendarIcon />}
      {children}
      <span className="visually-hidden"> (opens the booking page in a new tab)</span>
    </a>
  )
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 9.75h17M8 3v4M16 3v4" />
    </svg>
  )
}
