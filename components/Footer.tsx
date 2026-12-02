import Link from 'next/link'
import {footerNavigationItems} from '@/lib/navigation'

type FooterProps = {
  name: string
  year: number
  tagline?: string | null
  text?: string | null
  githubUrl?: string | null
  linkedinUrl?: string | null
  email?: string | null
  whatsappHref?: string | null
}

const DEFAULT_TAGLINE =
  'Lead management automation for marketing agencies, and practical automation for growing businesses.'

function safeWebUrl(value?: string | null): string | null {
  if (!value?.trim()) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.href
      : null
  } catch {
    return null
  }
}

export function Footer({
  name,
  year,
  tagline,
  text,
  githubUrl,
  linkedinUrl,
  email,
  whatsappHref,
}: FooterProps) {
  const github = safeWebUrl(githubUrl)
  const linkedin = safeWebUrl(linkedinUrl)
  const whatsapp = safeWebUrl(whatsappHref)
  const address = email?.trim()
  const emailHref = address && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)
    ? 'mailto:' + address
    : null
  const hasContactLinks = Boolean(whatsapp || emailHref || linkedin || github)

  return (
    <footer className="site-footer">
      <div className="site-container site-footer-inner">
        <div className="site-footer-identity">
          <p className="site-footer-name">{name}</p>
          <p className="site-copy">{tagline?.trim() || DEFAULT_TAGLINE}</p>
          {text?.trim() && <p className="site-copy">{text}</p>}
        </div>

        <div className="site-footer-columns">
          <nav aria-labelledby="footer-pages-heading">
            <p id="footer-pages-heading" className="site-footer-heading">Pages</p>
            <ul>
              {footerNavigationItems.map((item) => (
                <li key={item.href}><Link href={item.href}>{item.label}</Link></li>
              ))}
            </ul>
          </nav>

          {hasContactLinks && (
            <nav aria-labelledby="footer-contact-heading">
              <p id="footer-contact-heading" className="site-footer-heading">Contact</p>
              <ul>
                {whatsapp && <li><a href={whatsapp}>WhatsApp</a></li>}
                {emailHref && <li><a href={emailHref}>Email</a></li>}
                {linkedin && <li><a href={linkedin}>LinkedIn</a></li>}
                {github && <li><a href={github}>GitHub</a></li>}
              </ul>
            </nav>
          )}
        </div>

        <div className="site-copyright">
          <p>{'©'} {year} {name}. All rights reserved.</p>
          <ul className="site-legal-links" aria-label="Legal">
            <li><Link href="/privacy-policy">Privacy Policy</Link></li>
            <li><Link href="/terms">Terms</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
