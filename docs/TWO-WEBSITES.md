# Two websites, one repository

Read this first when you come back to the project. It explains which branch is
which website, how to change one without affecting the other, what the two
share, and how to launch the services website on its own later.

Facts recorded on 2026-12-02. Check `git log` and the dashboards if much time
has passed.

## Quick answer

| Website | Branch | Where it runs | Status |
| --- | --- | --- | --- |
| Personal portfolio (non-commercial, educational) | Work on `personal/v3`, then merge into `main` | `main` deploys automatically to https://saadkabeer.online (Vercel Hobby) | Live |
| AI Automation services website (V2) | `rebuild/v2` | Vercel Preview only | Parked until it has its own domain and commercial hosting |

- `main` and `personal/v3` hold the same website. `main` is what the public sees.
- `rebuild/v2` is a separate website. **Never merge it into `main` or
  `personal/v3`, and never merge them into it.**
- Vercel Hobby is for personal or non-commercial use only. The services website
  must not go live on this Vercel project.

After this file, follow the reading order in [START_HERE.md](../START_HERE.md)
(architecture, design system, operations).

## Making a change to one website

1. Choose the website and switch to its branch:
   - personal site: `git switch personal/v3`
   - services site: `git switch rebuild/v2`
2. Make the change and run the checks in
   [Operations](OPERATIONS.md#validation-by-change-type)
   (`npm run lint`, `npm run build`).
3. Push the branch. Vercel creates a Preview deployment for it. Open the Preview
   from the Vercel dashboard; Previews require your Vercel login.
4. Personal site only, when the Preview looks right: merge `personal/v3` into
   `main` and push. Production redeploys automatically.
5. Services site: stop at the Preview. Nothing goes to production.

**A fix you want on both sites** (for example a security update): commit it on
one branch, then copy that single commit to the other with
`git cherry-pick <commit>`. Check both Previews.

## What the two websites share

### Sanity content (the main risk)

- Both branches read the **same** Sanity project (`smoxl14u`) and dataset
  (`production`). Editing Site Settings, projects, articles or categories in
  either Studio changes **both** websites.
- A **separate** Sanity project for the services website now exists:
  `u5jaooze`, dataset `production` (created December 2026 as a full copy of
  `smoxl14u`). No branch or deployment uses it yet. The agency versions of the
  articles are saved there as unpublished drafts, so they do not affect the
  personal site. Keep the personal articles in `smoxl14u` and the agency
  articles in `u5jaooze`. See [Article standards](ARTICLE_STANDARDS.md).
- Site Settings (`site-profile`) currently holds the **personal** wording.
- The five `service` documents still exist. The personal Studio hides them
  (`sanity/structure.ts`); the V2 branch shows them.
- Schemas are additive: no field used by either site has been removed.
- Studio: https://saadkabeer.online/studio (personal branch code).

### How content updates appear

- Pages are cached and refresh at most **60 seconds** after you publish.
- A signed Sanity webhook (`Vercel Preview Revalidation`) can refresh article
  pages instantly. It currently targets the **`personal/v3` Preview**, not
  production, so production uses the 60-second refresh. Production
  `/api/revalidate` answers "Revalidation is not configured" until a
  production secret is added; that is expected.
- Draft preview: Studio → Presentation uses `/api/draft-mode/enable`, which
  needs `SANITY_API_READ_TOKEN`.

### Contact form

- `/api/contact` checks a hidden honeypot field, a minimum fill time, a rate
  limit and duplicate messages, then sends two emails through Gmail SMTP
  (`lib/email/send.ts`): a notification to you and a confirmation to the
  sender. Nothing is stored in a database.
- It uses a Google **App Password**, not the Gmail account password. To replace
  it: Google Account → Security → App passwords, then update `SMTP_PASS` in
  Vercel and redeploy.

### Environment variables (names only; never put values in Git or chat)

| Name | Purpose | Vercel scope today |
| --- | --- | --- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity project | Production + Preview |
| `NEXT_PUBLIC_SANITY_DATASET` | Sanity dataset | Production + Preview |
| `NEXT_PUBLIC_SANITY_API_VERSION` | Sanity API version | Production + Preview |
| `SMTP_USER` | Gmail address that sends contact emails | Production + Preview |
| `SMTP_PASS` | Google App Password for that address | Production + Preview |
| `SANITY_API_READ_TOKEN` | Viewer token for draft preview | Production + Preview, plus a `rebuild/v2` copy |
| `SANITY_REVALIDATE_SECRET` | Webhook signing secret | `personal/v3` Preview only (the general Preview copy holds an unused random value) |

Optional, not set: `CONTACT_TO_EMAIL` (where notifications go; defaults to
`SMTP_USER`), `CONTACT_FROM_NAME`, `SMTP_HOST`, `SMTP_PORT`.

Where to find or replace values: Vercel → project `ai-ml-portfolio` →
Settings → Environment Variables (sensitive values cannot be read back; replace
them). Sanity tokens, webhooks and CORS origins: sanity.io/manage → project →
API. The Vercel Preview bypass secret used by the webhook: Vercel → Settings →
Deployment Protection.

### Studio CORS origins

Sanity allows Studio sign-in only from listed origins: `localhost:3000`,
`saadkabeer.online`, `ai-ml-portfolio-swart.vercel.app` and the two branch
Preview addresses. A new domain needs its own entry (with credentials).

## Launching the services website (V2) on its own

Do this only when you have budget for a domain and hosting that allows
commercial use. Nothing here affects the personal site if you follow the order.

1. **Hosting and domain.** Buy a new domain and a host that permits commercial
   use and runs Next.js with server routes (for example Vercel Pro, or a
   Node.js host). Create a **new** hosting project for `rebuild/v2`; do not
   reuse the personal Vercel project.
2. **Separate content.** Done: use Sanity project `u5jaooze` (see above). It
   was copied in December 2026, so later edits in `smoxl14u` are not in it.
   Many articles contain full links to `https://saadkabeer.online/...`; change
   them to the new domain before launch.
3. **Restore the V2 Site Settings wording** in the new dataset:
   - Hero label: `Business Automation`
   - Hero headline: `Inquiries, automated.`
   - Hero subheadline: `Automation for the work that happens after a lead arrives, and beyond.`
   - SEO description: `AI Automation Engineer helping businesses and agencies manage inquiries, automate follow-ups, and handle unusual leads.`
   - Footer tagline: `Lead response and follow-up automation for small businesses and agencies.`
   - WhatsApp message: `Hello Saad, I found your website and would like to discuss automating how we handle leads and inquiries.`
   - Booking URL: your Cal.com link, if you use one (the button is hidden when empty).
4. **Environment variables** on the new host: the same names as the table
   above, with new values (new project ID/dataset, a new Viewer token, a new
   random revalidate secret, and SMTP settings).
5. **Code updates on `rebuild/v2`:** replace the old domain everywhere it is
   written in code. Find every place with
   `git grep -n "saadkabeer.online" -- ':!sanity/schema.json'`. At the time of
   writing these are `lib/metadata.ts` (`SITE_ORIGIN`),
   `lib/email/contactEmails.ts` (links in the contact emails),
   `components/articles/ArticleBody.tsx` (internal-link check) and the
   Privacy Policy and Terms pages. Also regenerate
   `public/images/og-default.png`, which shows the domain as text.
6. **Sanity:** add the new domain to CORS, and create a new webhook pointing to
   `https://<new-domain>/api/revalidate` with the new secret (filter
   `_type in ["blogPost","articleCategory"]`).
7. **DNS:** point the new domain at the new host using the host's own records.
   Do not change saadkabeer.online's DNS.
8. **Test:** every page, Studio sign-in, publish → update, draft preview, and
   the contact form (both emails arrive).

## Never

- Merge `rebuild/v2` with `main` or `personal/v3`.
- Put passwords, tokens or secrets in code, docs, screenshots or `NEXT_PUBLIC_`
  variables.
- Edit shared Sanity content assuming only one website will change.
- Add services, pricing or booking to the personal site while it is on Vercel
  Hobby.
