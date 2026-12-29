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
| AI Automation services website (V2) | `rebuild/v2` | Vercel Preview only; intended: Cloudflare Pages at a subdomain | In preparation, not launched |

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

### Sanity content

- Since 29 December 2026 the content is **separate**. `main` and `personal/v3`
  read Sanity project `smoxl14u`. `rebuild/v2` reads `u5jaooze`, set in
  `sanity/env.ts`, and refuses to start with the portfolio project. Both use
  the dataset `production`.
- `u5jaooze` began as a full copy of `smoxl14u` (December 2026), so document
  IDs are the same in both. Always check the project before editing.
- Older `rebuild/v2` Previews, built before this change, still read `smoxl14u`.
- Keep the personal articles in `smoxl14u` and the agency articles in
  `u5jaooze`. See [Article standards](ARTICLE_STANDARDS.md).
- Site Settings (`site-profile`) in `smoxl14u` hold the **personal** wording.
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
  needs `SANITY_API_READ_TOKEN` (personal) or `SERVICES_SANITY_READ_TOKEN`
  (services; a Viewer token of `u5jaooze`, not created yet).

### Contact form

- `/api/contact` (on `rebuild/v2`: `lib/contact/handleContact.ts`) checks a hidden
  honeypot field, a minimum fill time, a rate
  limit and duplicate messages, then sends two emails through Gmail SMTP
  (`lib/email/send.ts`): a notification to you and a confirmation to the
  sender. Nothing is stored in a database.
- On `rebuild/v2`, a message that looks automated is not dropped. It arrives
  with "[Possible spam]" in the subject, and the sender gets no confirmation.
  At most about 20 such messages per hour are delivered per server instance.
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
| `SERVICES_SANITY_READ_TOKEN` | Viewer token for draft preview on `rebuild/v2` | Not set yet; draft preview answers 503 until then |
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

## Launching the services website

The owner's decisions (December 2026): the brand stays Saad Kabeer, the site uses a
subdomain of `saadkabeer.online`, and free hosting on Cloudflare Pages is intended.
No new domain, no fixed prices yet. Terms, technical checks and the launch
checklist: [Cloudflare Pages](CLOUDFLARE.md).

- The address `https://services.saadkabeer.online` is confirmed and set in one
  place, `lib/site.ts`. Metadata, sitemap, emails and legal pages
  use it.
- The selected article drafts in `u5jaooze` link to the services address. Older
  published versions still link to `https://saadkabeer.online/articles/...`;
  `lib/links.ts` opens those on the services website.
- The agency wording of Site Settings is published in `u5jaooze`. The booking URL is
  empty, so the booking button stays hidden.

## Never

- Merge `rebuild/v2` with `main` or `personal/v3`.
- Put passwords, tokens or secrets in code, docs, screenshots or `NEXT_PUBLIC_`
  variables.
- Edit content without checking which Sanity project is open.
- Add services, pricing or booking to the personal site while it is on Vercel
  Hobby.
