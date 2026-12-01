import {getPageMetadata} from '@/lib/metadata'
import type {Metadata} from 'next'
import Link from 'next/link'
import {getProfile, getSkills} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import {getImageUrl} from '@/sanity/lib/image'
import {ProfileImage} from '@/components/ProfileImage'
import {RichText, hasRichText} from '@/components/content/RichText'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {CmsUnavailable} from '@/components/info/CmsUnavailable'
import styles from '@/components/info/Info.module.css'
import about from './About.module.css'

export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata({
    path: '/about',
    title: 'About',
    description: 'Who is behind Saad Kabeer, how we approach automation, and the practical experience behind our lead management and business automation work.',
  })
}

/*
 * The About page is a brand introduction, not a CV. Education, certifications,
 * dated job history and research-only tools stay in Sanity but are not shown.
 * Experience summaries below are condensed from the published Experience records.
 */
const EXPERIENCE = [
  {
    key: 'practice',
    label: 'Current focus',
    title: 'Automation practice',
    text: 'We build lead qualification and follow-up workflows with fixed scoring rules, duplicate detection and review queues, and document Q&A assistants that answer from verified sources. Ambiguous data and failed steps are routed to a person instead of failing silently.',
    focus: ['Lead qualification', 'Duplicate detection', 'Review queues', 'Failure handling'],
  },
  {
    key: 'evaluation',
    label: 'AI engineering internship',
    title: 'Testing AI before trusting it',
    text: 'Saad evaluated language-model outputs, documented hallucinations and response failures, and helped set safe operating boundaries. It is why our workflows use AI for drafting and extraction, while agreed rules and people make the decisions.',
    focus: ['LLM evaluation', 'Hallucination testing', 'Safe boundaries'],
  },
  {
    key: 'teaching',
    label: 'Teaching',
    title: 'Explaining technical systems clearly',
    text: 'Teaching computer science built the habit of explaining technical work in plain language, which shapes how we document workflows and hand them over.',
    focus: [],
  },
]

// Business-relevant tools only, grouped by what they do for a client.
// A tool appears only if it exists as a published Skill in Sanity.
const TOOL_GROUPS = [
  {title: 'Business Automation', tools: ['n8n', 'Make.come', 'Workflow Automation']},
  {title: 'Workflow Logic & Integrations', tools: ['REST APIs', 'Webhooks', 'Data Validation', 'Gmail', 'Google Sheets', 'Google Drive', 'Data Tables']},
  {title: 'AI & LLM Integration', tools: ['Google Gemini', 'LLM Evaluation', 'Hallucination Testing', 'Hugging Face']},
  {title: 'Data & Backend', tools: ['Supabase', 'pgvector', 'Python', 'JavaScript']},
]
const TOOL_LABELS: Record<string, string> = {'Make.come': 'Make'}

export default async function AboutPage() {
  let profile: Awaited<ReturnType<typeof getProfile>>
  let skills: Awaited<ReturnType<typeof getSkills>>

  try {
    ;[profile, skills] = await Promise.all([getProfile(), getSkills()])
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return <CmsUnavailable title="About" href="/about" />
  }

  const name = profile?.name?.trim()
  const headline = profile?.headline?.trim()
  const location = profile?.location?.trim()
  const portrait = Boolean(
    (profile?.profileImage?.alt?.trim() || name) &&
    getImageUrl(profile?.profileImage, {width: 960, height: 1200}),
  )
  const published = new Set(skills.map((skill) => skill.name?.trim()).filter(Boolean))
  const toolGroups = TOOL_GROUPS.map((group) => ({
    ...group,
    tools: group.tools.filter((tool) => published.has(tool)).map((tool) => TOOL_LABELS[tool] ?? tool),
  })).filter((group) => group.tools.length > 0)

  return (
    <main id="main-content" tabIndex={-1} className="site-container site-section">
      <div className={styles.page}>
        <section
          className={[styles.intro, portrait ? styles.withPortrait : ''].join(' ')}
          aria-label="Introduction"
        >
          <div className={styles.identity}>
            <SectionHeading
              as="h1"
              eyebrow="About"
              title="The person behind the work"
              description={'Saad Kabeer is an automation practice led by ' + (name || 'Saad Kabeer') + (headline ? ', ' + headline : ', an AI Automation Engineer') + ' based in Islamabad, Pakistan. When you work with us, you work directly with Saad, from the first call to handover.'}
            />
            {location && <p className={styles.meta}>{location}</p>}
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

        {hasRichText(profile?.bio) && (
          <section className={styles.section} aria-labelledby="about-focus">
            <h2 id="about-focus" className={styles.heading}>What we work on</h2>
            <div className={styles.prose}>
              <RichText value={profile?.bio} />
            </div>
          </section>
        )}

        <section className={styles.section} aria-labelledby="about-approach">
          <h2 id="about-approach" className={styles.heading}>How we approach automation</h2>
          <ul className={about.principles}>
            <li>
              <div className={about.visual} aria-hidden="true">
                <div className={about.flow}>
                  <span className={about.node}>New lead</span>
                  <span className={about.arrow} />
                  <span className={about.branches}>
                    <span className={about.ok}>Routed</span>
                    <span className={about.hold}>Held for review</span>
                  </span>
                </div>
              </div>
              <h3>Design for the failure case</h3>
              <p>We plan for incomplete details, duplicates and failed steps before the happy path. Unclear cases go to a person with a reason.</p>
            </li>
            <li>
              <div className={about.visual} aria-hidden="true">
                <ul className={about.rules}>
                  <li><span>Qualified</span><span>Sales team</span></li>
                  <li><span>Not ready</span><span>Follow-up</span></li>
                  <li><span>Unclear</span><span>Review</span></li>
                </ul>
              </div>
              <h3>Agree the rules first</h3>
              <p>Qualification, routing and follow-up rules are agreed with you. The automation does not invent business decisions.</p>
            </li>
            <li>
              <div className={about.visual} aria-hidden="true">
                <div className={about.tools}>
                  <span className={about.toolRow}>
                    <span>Forms</span><span>Gmail</span><span>Sheets</span><span>CRM</span>
                  </span>
                  <span className={about.join} />
                  <span className={about.node}>One reliable workflow</span>
                </div>
              </div>
              <h3>Keep the tools you have</h3>
              <p>We connect the forms, inboxes, sheets and CRMs you already use instead of replacing them.</p>
            </li>
          </ul>
        </section>

        <section id="experience" className={styles.section} aria-labelledby="about-experience">
          <h2 id="about-experience" className={styles.heading}>Practical experience</h2>
          <ul className={about.experience}>
            {EXPERIENCE.map((item) => (
              <li key={item.key} data-variant={item.focus.length ? undefined : 'compact'}>
                <p className={about.experienceLabel}>{item.label}</p>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                {item.focus.length > 0 && (
                  <ul className={about.focus} aria-label={item.title + ' focus areas'}>
                    {item.focus.map((tag) => <li key={tag}>{tag}</li>)}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </section>

        {toolGroups.length > 0 && (
          <section className={styles.section} aria-labelledby="about-tools">
            <h2 id="about-tools" className={styles.heading}>Tools we work with</h2>
            <p className={about.toolsNote}>Chosen to fit the tools a business already uses, not the other way round.</p>
            <ul className={about.toolGroups}>
              {toolGroups.map((group) => (
                <li key={group.title}>
                  <h3>{group.title}</h3>
                  <ul aria-label={group.title}>
                    {group.tools.map((tool) => <li key={tool}>{tool}</li>)}
                  </ul>
                </li>
              ))}
            </ul>
          </section>
        )}

        <aside className={styles.aboutCta} aria-labelledby="about-cta">
          <h2 id="about-cta">Want to talk about your lead handling?</h2>
          <Link className="site-button site-button-primary" href="/contact">Contact us</Link>
        </aside>
      </div>
    </main>
  )
}
