import type {ReactNode} from 'react'
import {Analytics} from '@vercel/analytics/next'
import {Navbar} from '@/components/Navbar'
import {Footer} from '@/components/Footer'
import {getProfile} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import {whatsappHref} from '@/lib/contact'
import {isPreviewEnabled} from '@/sanity/lib/preview'
import {PreviewBanner} from '@/components/preview/PreviewBanner'

function safeResumeUrl(value?: string | null): string | null {
  if (!value?.trim()) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

export default async function SiteLayout({
  children,
}: {
  children: ReactNode
}) {
  let profile: Awaited<ReturnType<typeof getProfile>> = null

  try {
    profile = await getProfile()
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    console.error('[CMS] Site profile unavailable; rendering the fallback shell.')
  }

  const preview = await isPreviewEnabled()
  const name = profile?.name?.trim() || 'Saad Kabeer'
  const resumeUrl = safeResumeUrl(profile?.resume?.asset?.url)

  return (
    <div className="site-shell">
      {preview && <PreviewBanner />}
      <a className="site-skip-link" href="#main-content">
        Skip to content
      </a>
      <Navbar name={name} resumeUrl={resumeUrl} />
      <div className="site-content">{children}</div>
      <Footer
        name={name}
        year={new Date().getUTCFullYear()}
        tagline={profile?.footerTagline}
        text={profile?.footerText}
        githubUrl={profile?.githubUrl}
        linkedinUrl={profile?.linkedinUrl}
        email={profile?.email}
        whatsappHref={whatsappHref(profile?.whatsappNumber, profile?.whatsappMessage)}
      />
      {/* Vercel Web Analytics: public pages only (not Studio). */}
      <Analytics />
    </div>
  )
}
