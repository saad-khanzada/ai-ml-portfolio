// The public address of this website. It is separate from the personal portfolio,
// which lives at https://saadkabeer.online, so both never claim the same pages
// in Google. Change it here, or set NEXT_PUBLIC_SITE_ORIGIN at build time.
export const SITE_ORIGIN =
  (process.env.NEXT_PUBLIC_SITE_ORIGIN || 'https://services.saadkabeer.online').replace(/\/+$/, '')

export const SITE_HOST = new URL(SITE_ORIGIN).host

/** True while building the static version for Cloudflare Pages (npm run build:cloudflare). */
export const STATIC_EXPORT = process.env.STATIC_EXPORT === '1'

/** Named in the privacy policy. */
export const HOSTING_PROVIDER = STATIC_EXPORT ? 'Cloudflare' : 'Vercel'
