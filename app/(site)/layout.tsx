import type {ReactNode} from 'react'
import {Navbar} from '@/components/Navbar'
import {Footer} from '@/components/Footer'
import {categoryHref, usedCategories} from '@/components/articles/ArticleIndex'
import {serviceDetail, serviceHref} from '@/lib/serviceDetails'
import {getArticleCategories, getArticles, getProfile, getServices} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import {getBooking} from '@/lib/booking'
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

  // The footer stays usable without these links.
  const [services, categories, articles] = await Promise.all([
    getServices().catch(() => []),
    getArticleCategories().catch(() => []),
    getArticles().catch(() => []),
  ])
  const serviceLinks = services.flatMap(({slug, title}) =>
    slug && title?.trim() ? [{label: serviceDetail(slug)?.shortName ?? title, href: serviceHref(slug)}] : [])
  const topicLinks = [
    ...usedCategories(categories, articles).map(({slug, title}) => ({label: title, href: categoryHref(slug)})),
    {label: 'Cost calculator', href: '/tools/automation-cost-calculator'},
  ]

  const preview = await isPreviewEnabled()
  const name = profile?.name?.trim() || 'Saad Kabeer'
  const resumeUrl = safeResumeUrl(profile?.resume?.asset?.url)

  return (
    <div className="site-shell">
      {preview && <PreviewBanner />}
      <a className="site-skip-link" href="#main-content">
        Skip to content
      </a>
      <Navbar name={name} resumeUrl={resumeUrl} bookingHref={getBooking(profile)?.href} />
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
        services={serviceLinks}
        topics={topicLinks}
      />
    </div>
  )
}
