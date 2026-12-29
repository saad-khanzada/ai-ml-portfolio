export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2026-09-09'

/*
 * The services website has its own Sanity project, separate from the personal
 * portfolio. NEXT_PUBLIC_SANITY_PROJECT_ID is deliberately not read here: in
 * Vercel that variable is shared with the live portfolio and holds its project.
 * These values are public, so the defaults are safe to keep in the code.
 */
const PORTFOLIO_PROJECT_ID = 'smoxl14u'

export const dataset =
  process.env.NEXT_PUBLIC_SERVICES_SANITY_DATASET || 'production'

export const projectId = notPortfolio(
  process.env.NEXT_PUBLIC_SERVICES_SANITY_PROJECT_ID || 'u5jaooze'
)

function notPortfolio(id: string): string {
  if (id === PORTFOLIO_PROJECT_ID) {
    throw new Error('The services website must not use the Sanity project of the personal portfolio.')
  }
  return id
}
