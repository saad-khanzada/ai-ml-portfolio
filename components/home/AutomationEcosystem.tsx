import type {ReactNode} from 'react'
import styles from './AutomationEcosystem.module.css'

/*
 * Visual summary of a typical automation pattern: inquiries from four channels pass through one
 * automation engine and end in a recorded outcome. All labels are real text;
 * icons and connector lines are decorative SVG. Layout coordinates live in the
 * CSS (a 1000 x 625 stage); the connector paths below use the same system.
 */

type Item = {key: string; title: string; detail: string; icon: ReactNode; tone?: 'review'}

const INPUTS: Item[] = [
  {key: 'form', title: 'Website Form', detail: 'New inquiry', icon: <FormIcon />},
  {key: 'whatsapp', title: 'WhatsApp', detail: 'Message', icon: <WhatsAppIcon />},
  {key: 'email', title: 'Email', detail: 'Inquiry', icon: <MailIcon />},
  {key: 'chatbot', title: 'Chatbot', detail: 'Conversation', icon: <ChatIcon />},
]

const OUTCOMES: Item[] = [
  {key: 'reply', title: 'Automated Reply', detail: 'Instant response', icon: <ReplyIcon />},
  {key: 'crm', title: 'CRM Updated', detail: 'Lead details saved', icon: <CrmIcon />},
  {key: 'review', title: 'Human Review', detail: 'Unclear cases', icon: <ReviewIcon />, tone: 'review'},
  {key: 'followup', title: 'Follow-up Scheduled', detail: 'Next step on time', icon: <CalendarIcon />},
]

// Row centres (stage y) shared by both columns; engine entry/exit points spread around y=312.
const ROWS = [97, 234, 372, 509]
const PORTS = [264, 296, 328, 360]

function curve(x1: number, y1: number, x2: number, y2: number) {
  const mid = (x1 + x2) / 2
  return `M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`
}

export function AutomationEcosystem() {
  return (
    <figure className={styles.figure} aria-labelledby="ecosystem-caption">
      <figcaption id="ecosystem-caption" className="visually-hidden">
        Inquiries from website forms, WhatsApp, email and chatbots pass through an automation
        engine that validates, qualifies and routes them. Each one ends in an automated reply,
        a CRM update, a scheduled follow-up, or human review for unclear cases.
      </figcaption>

      <div className={styles.stage}>
        <svg className={styles.lines} viewBox="0 0 1000 625" preserveAspectRatio="none" aria-hidden="true">
          {ROWS.map((y, i) => (
            <path key={'in' + i} d={curve(270, y, 340, PORTS[i])} />
          ))}
          {ROWS.map((y, i) => (
            <path key={'out' + i} d={curve(580, PORTS[i], 640, y)} />
          ))}
        </svg>
        <svg className={styles.dots} viewBox="0 0 1000 625" aria-hidden="true">
          {ROWS.map((y, i) => (
            <g key={'d' + i}>
              <circle cx={276} cy={y} r={4.5} />
              <circle cx={334} cy={PORTS[i]} r={4.5} />
              <circle cx={586} cy={PORTS[i]} r={4.5} />
              <circle cx={634} cy={y} r={4.5} data-tone={OUTCOMES[i].tone} />
            </g>
          ))}
        </svg>

        <ul className={styles.inputs} aria-label="Where inquiries come from">
          {INPUTS.map((item) => (
            <li key={item.key} className={styles.card}>
              <span className={styles.icon} data-key={item.key} aria-hidden="true">{item.icon}</span>
              <span className={styles.text}>
                <span className={styles.title}>{item.title}</span>
                <span className={styles.detail}>{item.detail}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className={styles.engine}>
          <span className={styles.engineIcon} aria-hidden="true"><EngineIcon /></span>
          <span className={styles.engineText}>
            <span className={styles.engineTitle}>Automation Engine</span>
            <span className={styles.engineSteps}>Validate · Qualify · Route</span>
          </span>
        </div>

        <ul className={styles.outcomes} aria-label="What happens next">
          {OUTCOMES.map((item) => (
            <li key={item.key} className={styles.card} data-tone={item.tone}>
              <span className={styles.icon} data-key={item.key} aria-hidden="true">{item.icon}</span>
              <span className={styles.text}>
                <span className={styles.title}>{item.title}</span>
                <span className={styles.detail}>{item.detail}</span>
              </span>
              <span className={styles.status} aria-hidden="true">
                {item.tone === 'review' ? <ClockIcon /> : <CheckIcon />}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  )
}

/* Icons: 24px grid, decorative. */
function Svg({children, filled = false}: {children: ReactNode; filled?: boolean}) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}
function FormIcon() {
  return <Svg><rect x="3.5" y="4" width="17" height="16" rx="2.5" /><path d="M3.5 8h17M7 12h10M7 15.5h6" /></Svg>
}
function MailIcon() {
  return <Svg><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path d="m4 7 8 6 8-6" /></Svg>
}
function ChatIcon() {
  return <Svg><path d="M20 12.5a7.5 7.5 0 0 1-11.2 6.5L4 20l1.1-4.2A7.5 7.5 0 1 1 20 12.5Z" /><path d="M9 12.5h.01M12.5 12.5h.01M16 12.5h.01" strokeWidth="2.5" /></Svg>
}
function WhatsAppIcon() {
  return (
    <Svg filled>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.23 8.23 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24a8.24 8.24 0 0 1 0 16.48Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.12.17 1.73 2.64 4.2 3.7.59.26 1.05.41 1.4.52.59.19 1.13.16 1.55.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.17-.48-.29Z" />
    </Svg>
  )
}
function ReplyIcon() {
  return <Svg><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path d="m7.5 12 3 3 6-6" /></Svg>
}
function CrmIcon() {
  return <Svg><circle cx="9" cy="8.5" r="3.5" /><path d="M3 19.5c.6-3.2 3-5 6-5s5.4 1.8 6 5" /><circle cx="17" cy="9.5" r="2.5" /><path d="M16.5 14.6c2.3.2 3.9 1.8 4.5 4.4" /></Svg>
}
function ReviewIcon() {
  return <Svg><circle cx="12" cy="8" r="3.75" /><path d="M4.5 20c.8-3.8 3.6-6 7.5-6s6.7 2.2 7.5 6" /></Svg>
}
function CalendarIcon() {
  return <Svg><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 9.5h17M8 3v4M16 3v4M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 16.5h.01M12 16.5h.01" /></Svg>
}
function CheckIcon() {
  return <Svg><path d="m6.5 12.5 3.5 3.5 7.5-8" strokeWidth="2.25" /></Svg>
}
function ClockIcon() {
  return <Svg><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Svg>
}
function EngineIcon() {
  return (
    <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
      <circle cx="24" cy="24" r="18.5" fill="none" stroke="currentColor" strokeWidth="7.5" strokeDasharray="6.5 5.12" />
      <circle cx="24" cy="24" r="15" fill="currentColor" />
      <circle cx="24" cy="24" r="9.5" fill="none" stroke="#ffffff" strokeWidth="2.5" />
      <path d="m19.5 24.3 3.2 3.2 6-6.4" fill="none" stroke="#ffffff" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
