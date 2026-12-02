import {getPageMetadata} from '@/lib/metadata'
import type {Metadata} from 'next'
import Link from 'next/link'
import type {ReactNode} from 'react'
import {getProfile} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import {getImageUrl} from '@/sanity/lib/image'
import {ProfileImage} from '@/components/ProfileImage'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {CmsUnavailable} from '@/components/info/CmsUnavailable'
import styles from '@/components/info/Info.module.css'
import about from './About.module.css'

export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata({
    path: '/about',
    title: 'About',
    description: 'About Saad Kabeer, an AI Automation Engineer in Islamabad, Pakistan: how I approach building automations and the experience behind my projects and articles.',
  })
}

/*
 * A personal introduction rather than a full CV. Education, certifications,
 * teaching, skills and the CMS bio stay in Sanity but are not shown here.
 */
const PRINCIPLES: {title: string; text: string; icon: ReactNode}[] = [
  {
    title: 'Plan for exceptions',
    text: 'I account for incomplete details, duplicates and failed steps. Unclear cases go to a person with the reason recorded.',
    icon: (
      <>
        <path d="M6 4v6a4 4 0 0 0 4 4h8" />
        <path d="M6 10v10" />
        <path d="m15 11 3 3-3 3" />
        <circle cx="6" cy="4" r="1.25" fill="currentColor" stroke="none" />
      </>
    ),
  },
  {
    title: 'Define the rules first',
    text: 'I decide what qualifies, where things go and when to follow up before building anything.',
    icon: (
      <>
        <rect x="4" y="3.5" width="16" height="17" rx="2.5" />
        <path d="m8 9 1.5 1.5L12 8M8 14.5l1.5 1.5L12 13.5M14.5 9.5H16M14.5 15H16" />
      </>
    ),
  },
  {
    title: 'Use the tools that already exist',
    text: 'I connect everyday forms, inboxes, spreadsheets and CRMs rather than replacing them unnecessarily.',
    icon: (
      <>
        <rect x="3" y="3.5" width="7" height="7" rx="1.75" />
        <rect x="14" y="3.5" width="7" height="7" rx="1.75" />
        <rect x="8.5" y="14" width="7" height="7" rx="1.75" />
        <path d="M10 7h4M6.5 10.5V12a2 2 0 0 0 2 2M17.5 10.5V12a2 2 0 0 1-2 2" />
      </>
    ),
  },
]

const EXPERIENCE = [
  {
    title: 'Independent automation projects',
    dates: null,
    text: 'I build and test automation workflows for lead capture, qualification, follow-ups, CRM updates and document Q&A as personal projects and demonstrations, with a focus on validation, clear rules, exception handling and human review.',
  },
  {
    title: 'AI/ML Engineering Internship — Arch Technologies',
    dates: 'May–June 2025',
    text: 'Experience evaluating language-model outputs, documenting hallucinations and identifying response failures. This background shapes how I integrate AI carefully into automated workflows.',
  },
]

export default async function AboutPage() {
  let profile: Awaited<ReturnType<typeof getProfile>>

  try {
    profile = await getProfile()
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return <CmsUnavailable title="About" href="/about" />
  }

  const name = profile?.name?.trim() || 'Saad Kabeer'
  const portrait = Boolean(
    getImageUrl(profile?.profileImage, {width: 960, height: 1200}),
  )

  return (
    <main id="main-content" tabIndex={-1} className="site-container site-section">
      <div className={styles.page}>
        <section
          className={[styles.intro, portrait ? styles.withPortrait : ''].join(' ')}
          aria-label="Introduction"
        >
          <div className={styles.identity}>
            <SectionHeading as="h1" eyebrow="About" title="Hi, I am Saad" />
            <div className={about.introBody}>
              <p>I am {name}, an AI Automation Engineer based in Islamabad, Pakistan.</p>
              <p>This is my personal portfolio. I use it to document the automations I build, the experiments I run and what I learn along the way, and to share it as practical, educational articles.</p>
            </div>
          </div>
          {portrait && (
            <div className={styles.portrait}>
              <ProfileImage
                image={profile?.profileImage}
                name={name}
                sizes="(min-width: 768px) 256px, 224px"
                preload
              />
            </div>
          )}
        </section>

        <section className={styles.section} aria-labelledby="about-approach">
          <p className="site-label">How I work</p>
          <h2 id="about-approach" className={about.sectionTitle}>
            Automation should be dependable, not just automated.
          </h2>
          <ul className={about.principles}>
            {PRINCIPLES.map((principle) => (
              <li key={principle.title}>
                <span className={about.icon} aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
                    strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    {principle.icon}
                  </svg>
                </span>
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="experience" className={styles.section} aria-labelledby="about-experience">
          <p className="site-label">Experience</p>
          <h2 id="about-experience" className={about.sectionTitle}>
            Practical experience behind my projects.
          </h2>
          <ul className={about.experience}>
            {EXPERIENCE.map((item) => (
              <li key={item.title}>
                <div className={about.experienceHead}>
                  <h3>{item.title}</h3>
                  {item.dates && <p className={about.dates}>{item.dates}</p>}
                </div>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <aside className={about.cta} aria-labelledby="about-cta">
          <div>
            <h2 id="about-cta">Want to discuss something you read here?</h2>
            <p>Questions, feedback and ideas about AI automation are always welcome.</p>
          </div>
          <Link className="site-button site-button-primary" href="/contact">Get in touch</Link>
        </aside>
      </div>
    </main>
  )
}
