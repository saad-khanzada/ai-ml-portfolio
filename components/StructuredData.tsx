import type {PROFILE_QUERY_RESULT} from '@/types/sanity.generated'
import {SITE_ORIGIN} from '@/lib/metadata'
import {safeHttpsUrl} from '@/lib/contact'

/** Factual JSON-LD for the homepage: the person and this personal website. */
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
        '@type': 'WebSite',
        '@id': SITE_ORIGIN + '/#website',
        name,
        url: SITE_ORIGIN,
        description: 'Personal portfolio of Saad Kabeer, AI Automation Engineer: projects, experiments and educational articles on AI automation.',
        author: {'@id': SITE_ORIGIN + '/#person'},
        inLanguage: 'en',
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
