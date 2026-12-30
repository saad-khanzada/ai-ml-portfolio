import Link from 'next/link'
import {getPageMetadata} from '@/lib/metadata'
import {Hero} from '@/components/home/Hero'
import {BenefitsStrip} from '@/components/home/BenefitsStrip'
import {getArticles, getProfile, getProjects, getServices} from '@/sanity/lib/content'
import {LatestInsights} from '@/components/home/LatestInsights'
import {FeaturedProjects} from '@/components/home/FeaturedProjects'
import {
  FinalCta,
  HowWeWork,
  InquiryStory,
  ProblemsSection,
  ReliabilitySection,
  ServicesOverview,
} from '@/components/home/HomeSections'
import {CmsFetchError} from '@/sanity/lib/fetch'
import {getBooking} from '@/lib/booking'
import {whatsappHref} from '@/lib/contact'
import {navigationItems} from '@/lib/navigation'
import {StructuredData} from '@/components/StructuredData'

export async function generateMetadata() {
  return getPageMetadata({path: '/'})
}

export default async function Home() {
  let profile: Awaited<ReturnType<typeof getProfile>>
  let projects: Awaited<ReturnType<typeof getProjects>>
  let services: Awaited<ReturnType<typeof getServices>>
  let articles: Awaited<ReturnType<typeof getArticles>> = []

  try {
    ;[profile, projects, services] = await Promise.all([
      getProfile(),
      getProjects(),
      getServices(),
    ])
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error

    return (
      <main id="main-content" tabIndex={-1}>
        <section className="site-container site-section">
          <h1 className="site-heading site-heading-lg">Saad Kabeer</h1>
          <p className="site-copy">
            Content is temporarily unavailable. Please try again shortly, or{' '}
            <Link href="/contact">contact us</Link>.
          </p>
        </section>
      </main>
    )
  }

  try {
    articles = await getArticles()
  } catch (error) {
    // The homepage stays complete without the optional insights row.
    if (!(error instanceof CmsFetchError)) throw error
  }

  const servicesPageAvailable = navigationItems.some(
    (item) => item.href === '/services' && item.available,
  )
  const links = {
    whatsapp: whatsappHref(profile?.whatsappNumber, profile?.whatsappMessage),
    booking: getBooking(profile)?.href ?? null,
  }

  return (
    <main id="main-content" tabIndex={-1}>
      <StructuredData profile={profile} />
      <Hero profile={profile} />
      <BenefitsStrip />
      <InquiryStory />
      <ProblemsSection />
      <ServicesOverview services={services} servicesPageAvailable={servicesPageAvailable} />
      <HowWeWork />
      <FeaturedProjects projects={projects} />
      <ReliabilitySection />
      <LatestInsights articles={articles} />
      <FinalCta links={links} />
    </main>
  )
}
