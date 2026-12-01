import type {PROFILE_QUERY_RESULT} from '@/types/sanity.generated'
import {SITE_ORIGIN} from '@/lib/metadata'
import {safeHttpsUrl} from '@/lib/contact'

/** Factual JSON-LD for the homepage: the person and the professional service. */
export function StructuredData({profile}: {profile: PROFILE_QUERY_RESULT}) {
  const name = profile?.name?.trim() || 'Saad Kabeer'
  const sameAs = [profile?.linkedinUrl, profile?.githubUrl]
    .map((url) => safeHttpsUrl(url))
    .filter((url): url is string => Boolean(url))

  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': SITE_ORIGIN + '/#person',
        name,
        jobTitle: profile?.headline?.trim() || 'AI Automation Engineer',
        url: SITE_ORIGIN,
        ...(sameAs.length ? {sameAs} : {}),
        address: {'@type': 'PostalAddress', addressLocality: 'Islamabad', addressCountry: 'PK'},
      },
      {
        '@type': 'ProfessionalService',
        '@id': SITE_ORIGIN + '/#service',
        name,
        url: SITE_ORIGIN,
        description:
          'Lead management automation for marketing agencies, plus AI chatbots, WhatsApp automation and custom business automation.',
        founder: {'@id': SITE_ORIGIN + '/#person'},
        address: {'@type': 'PostalAddress', addressLocality: 'Islamabad', addressCountry: 'PK'},
      },
    ],
  }

  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is escaped for "<" to keep the script block safe.
      dangerouslySetInnerHTML={{__html: JSON.stringify(data).replace(/</g, '\\u003c')}}
    />
  )
}
