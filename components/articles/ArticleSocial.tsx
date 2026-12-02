import type {ReactNode} from 'react'
import {safeContentUrl} from '@/components/content/RichText'
import {FacebookIcon, GitHubIcon, InstagramIcon, LinkedInIcon, TikTokIcon, WhatsAppIcon} from '@/components/icons/BrandIcons'
import {safeHttpsUrl, whatsappHref} from '@/lib/contact'
import styles from './ArticleSocial.module.css'

type Profile = {
  facebookUrl?: string | null
  linkedinUrl?: string | null
  instagramUrl?: string | null
  githubUrl?: string | null
  tiktokUrl?: string | null
  whatsappNumber?: string | null
  whatsappMessage?: string | null
} | null

/** "Connect with me" links from Site Settings; hidden when none are set. */
export function ArticleSocial({profile, variant}: {profile: Profile; variant: 'aside' | 'inline'}) {
  const links: {key: string; label: string; href: string | null; icon: ReactNode}[] = [
    {key: 'facebook', label: 'Facebook', href: safeHttpsUrl(profile?.facebookUrl), icon: <FacebookIcon />},
    {key: 'linkedin', label: 'LinkedIn', href: safeContentUrl(profile?.linkedinUrl), icon: <LinkedInIcon />},
    {
      key: 'instagram', label: 'Instagram', href: safeHttpsUrl(profile?.instagramUrl),
      icon: <InstagramIcon gradientId={'instagram-' + variant} />,
    },
    {key: 'github', label: 'GitHub', href: safeHttpsUrl(profile?.githubUrl), icon: <GitHubIcon />},
    {key: 'tiktok', label: 'TikTok', href: safeHttpsUrl(profile?.tiktokUrl), icon: <TikTokIcon />},
    {key: 'whatsapp', label: 'WhatsApp', href: whatsappHref(profile?.whatsappNumber, profile?.whatsappMessage), icon: <WhatsAppIcon />},
  ].filter((link) => link.href)

  if (links.length === 0) return null
  const headingId = 'article-social-' + variant

  return (
    <aside className={styles.social} data-variant={variant} aria-labelledby={headingId}>
      <p id={headingId} className={styles.title}>Connect with me</p>
      <ul>
        {links.map((link) => (
          <li key={link.key}>
            <a href={link.href!} target="_blank" rel="noopener noreferrer" data-network={link.key}>
              <span className={styles.icon} aria-hidden="true">{link.icon}</span>
              <span>{link.label}</span>
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  )
}
