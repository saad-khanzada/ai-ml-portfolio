# Services website on Cloudflare Pages

**Live since 30 December 2026** at https://services.saadkabeer.online, on the Pages
project `saad-kabeer-services` (Free plan). Every push to `rebuild/v2` and every
published change in Sanity `u5jaooze` updates the live website after the build, so
test code changes before pushing. The address https://saad-kabeer-services.pages.dev
shows the same website and asks search engines not to index it.

## The plan

| Item | Decision |
| --- | --- |
| Hosting | Cloudflare Pages, Free plan |
| Address | `https://services.saadkabeer.online` (confirmed by the owner on 29 December 2026; set in `lib/site.ts`) |
| Brand | Saad Kabeer |
| Portfolio | Stays at `https://saadkabeer.online` on Vercel, unchanged |

A subdomain needs one CNAME record at the current DNS provider. The nameservers
stay where they are. The main address `saadkabeer.online` itself would need a
move of all DNS to Cloudflare, and it is in use by the portfolio.

## Commercial use (checked on 29 December 2026)

- The [Self-Serve Subscription Agreement](https://www.cloudflare.com/terms/) and
  the [Developer Platform terms](https://www.cloudflare.com/service-specific-terms-developer-platform/)
  contain no ban on commercial use of free services. Section 2.2.1 (h) forbids
  processing or collecting credit card information on a website that uses them.
  This website does not take payments; keep it that way on the Free plan.
- The [plans page](https://www.cloudflare.com/plans/) describes Free as "for
  personal or hobby projects that aren't business-critical". That is a
  recommendation on a sales page, not a rule in the agreement. Free services
  have no support or uptime promise and can be ended by Cloudflare.
- Check these pages again shortly before the launch.

## How it works

Cloudflare Pages supports Next.js as a **static export** only. The older adapter
for server rendering on Pages is discontinued.

- `npm run build:cloudflare` builds every page into `out/` and writes `_redirects`
  and `_headers`. If Sanity cannot be reached, the build fails on purpose, and the
  last good version stays online.
- `functions/api/contact.ts` handles the contact form. It shares its code with the
  Vercel preview (`lib/contact/handleContact.ts`).
- Files named `route.server.ts` need a Next.js server and are left out.
- `wrangler.jsonc` holds the runtime settings (`nodejs_compat`).
- `lib/email/cloudflareSocket.ts` opens the encrypted mail connection with
  Cloudflare's own API. Pages bundles functions with an old Wrangler version (3.x)
  that replaces `node:tls` with an empty stub. A test with a newer Wrangler on a
  computer does not show this problem, so always send one real message after
  changing the mail code.

What is different from the Vercel preview:

| Topic | On Cloudflare Pages |
| --- | --- |
| Publishing in Sanity | A webhook starts a new build. The change is online after the build, a few minutes later |
| Draft preview in Studio | Not available; use the Vercel preview or `npm run dev` |
| Studio | Works at `/studio`; the address must be allowed in Sanity (CORS) |

Free limits that matter: 500 builds a month, 20 minutes per build, 20,000 files,
25 MiB per file, 100,000 function requests a day and 10 ms of computing time per
request. Static pages are unlimited. Measured on 29 December 2026: 452 files, and
about 2 ms per contact message in the local Cloudflare runtime.

## Test it on a computer

```sh
npm run build:cloudflare
npx wrangler pages dev out
```

## Launch checklist (each step only after approval)

1. Owner: create a free Cloudflare account. Stay on the Free plan and do not enter
   payment details.
2. Create a Pages project connected to this repository:
   production branch `rebuild/v2`, build command `npm run build:cloudflare`,
   output directory `out`, variable `NODE_VERSION` = `22`. Switch off automatic
   builds for all other branches, so the portfolio is never built there.
3. Owner: enter `SMTP_USER` and `SMTP_PASS` as encrypted variables in the project.
   Optional: `CONTACT_TO_EMAIL`, `CONTACT_FROM_NAME`.
4. Test on the `*.pages.dev` address: all pages, and one real contact message.
   Check that both emails arrive. This is the first test with the real Gmail server.
5. Done on 29 December 2026: 24 launch articles are published in Sanity project
   `u5jaooze`, and four copies of portfolio articles went back to drafts. The WhatsApp
   cost article (`whatsapp-business-api-cost-per-message-calculate`) stays a draft
   until its prices and rules are checked on Meta's own pages.
6. Sanity (`u5jaooze`): done. The new address is in CORS with credentials, so that
   Studio works there. The webhook "Rebuild services website" exists since 29 December 2026.
   It calls the Pages deploy hook "Sanity publish" when a published document is
   created, updated or deleted; drafts do not start a build. Each published change
   uses one of the 500 builds a month. The deploy hook address is a secret.
7. Done on 30 December 2026: add the custom domain in the Pages project first, then the CNAME record
   `services` pointing to `<project>.pages.dev` at the DNS provider. The other order
   gives error 522.
8. Done on 30 December 2026: check the live address, HTTPS, `sitemap.xml` and the
   contact form. Still open for the owner: sign in to Studio once, and submit the
   sitemap in Google Search Console.

To go back: remove the CNAME record, or choose an earlier deployment in the Pages
project ("Rollback"). The portfolio is not affected by either.
