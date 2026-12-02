import Link from 'next/link'
import {getPageMetadata} from '@/lib/metadata'
import {Hero} from '@/components/home/Hero'
import {BenefitsStrip} from '@/components/home/BenefitsStrip'
import {getArticles, getProfile, getProjects} from '@/sanity/lib/content'
import {LatestInsights} from '@/components/home/LatestInsights'
import {FeaturedProjects} from '@/components/home/FeaturedProjects'
import {
  FinalCta,
  HowIBuild,
  ReliabilitySection,
  TopicsSection,
} from '@/components/home/HomeSections'
import {CmsFetchError} from '@/sanity/lib/fetch'
import {emailHref, whatsappHref} from '@/lib/contact'
import {StructuredData} from '@/components/StructuredData'

export async function generateMetadata() {
  return getPageMetadata({path: '/'})
}

export default async function Home() {
  let profile: Awaited<ReturnType<typeof getProfile>>
  let projects: Awaited<ReturnType<typeof getProjects>>
  let articles: Awaited<ReturnType<typeof getArticles>> = []

  try {
    ;[profile, projects] = await Promise.all([
      getProfile(),
      getProjects(),
    ])
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error

    return (
      <main id="main-content" tabIndex={-1}>
        <section className="site-container site-section">
          <h1 className="site-heading site-heading-lg">Saad Kabeer</h1>
          <p className="site-copy">
            Content is temporarily unavailable. Please try again shortly, or{' '}
            <Link href="/contact">get in touch</Link>.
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

  const links = {
    whatsapp: whatsappHref(profile?.whatsappNumber, profile?.whatsappMessage),
    email: emailHref(profile?.email),
  }

  return (
    <main id="main-content" tabIndex={-1}>
      <StructuredData profile={profile} />
      <Hero profile={profile} />
      <BenefitsStrip />
      <TopicsSection />
      <FeaturedProjects projects={projects} />
      <HowIBuild />
      <LatestInsights articles={articles} />
      <ReliabilitySection />
      <FinalCta links={links} />
    </main>
  )
}
