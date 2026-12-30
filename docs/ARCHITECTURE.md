# Architecture

Current implementation map for the baseline identified in [START_HERE](../START_HERE.md).
Exact dependency versions are recorded in package.json and package-lock.json.

## Stack and boundaries

Next.js 16.3.6 App Router, React 19.2.8, TypeScript, Tailwind CSS 4 and CSS
Modules; Sanity 6.13.0 with next-sanity. npm is the package manager.
Public pages use Server Components and server-only content helpers. Navbar is
an interactive client component; Studio configuration is client-side.
The contact form posts to `/api/contact`, which sends email through Gmail SMTP (App Password in server-only env vars); there is no database, booking backend or runtime LLM integration. Booking links to a hosted Cal.com page; WhatsApp uses wa.me links.
n8n, Gemini and Supabase belong to the showcased RAG project, not this website's
content-serving infrastructure.

## Source map

| Location | Responsibility |
| --- | --- |
| `app/layout.tsx`, `app/globals.css` | Root layout/fonts and shared CSS foundations |
| `app/(site)/layout.tsx` | Public shell; header, footer and content area |
| `app/(site)/page.tsx`, `components/home/` | Homepage orchestration and sections |
| `app/(site)/services/`, `lib/serviceDetails.ts` | Overview plus one page per Sanity `service` document. Short facts come from Sanity; the example, limits, needs and questions of each service are in `lib/serviceDetails.ts`, which also links articles to services |
| `app/(site)/articles/category/` , `components/articles/ArticleIndex.tsx` | Topic pages for article categories with published articles. `/articles/page/2` and so on hold older articles |
| `lib/site.ts`, `scripts/build-cloudflare.mjs`, `wrangler.jsonc` | Public address, and the static build for Cloudflare Pages ([guide](CLOUDFLARE.md)). `route.server.ts` files are only used where a Next.js server runs |
| `app/(site)/tools/automation-cost-calculator/`, `lib/calculator.ts` | Free calculator, runs only in the browser. Same method and example as the article `is-automation-worth-it-calculation`; change both together |
| `app/(site)/about/`, `contact/` | About (brand introduction: intro, approach principles, two experience entries, contact prompt; bio, education, certifications and skills are not rendered) and Contact; `/experience` redirects to `/about#experience` |
| `app/(site)/projects/`, `articles/` | Work and Insights listings with dynamic `[slug]` detail routes; local CSS and not-found views. `/blog` URLs redirect to `/articles` (next.config.ts) |
| `components/articles/`, `lib/articles.ts` | Article cards, article body renderer (tables, code with Copy, prompts, click-to-load YouTube, dividers), contents tracker, social links and helpers (reading time, headings/TOC, YouTube IDs) |
| `components/icons/BrandIcons.tsx`, `lib/clipboard.ts` | Shared brand icons (Contact page and articles) and the clipboard helper |
| `app/api/draft-mode/`, `sanity/lib/preview.ts`, `sanity/presentation/`, `components/preview/` | Signed draft preview (Presentation tool), draft-aware article reads and the preview banner |
| `app/api/revalidate/route.server.ts` | Signed Sanity webhook that expires the `articles` cache tag and article paths |
| `app/studio/[[...tool]]/page.tsx` | Embedded Studio, outside the public shell |
| `components/ProjectCard.tsx`, `components/ui/ContentCard.*`, `components/ui/CardImage.*` | Shared card system and 16:9 card images |
| `lib/contact/handleContact.ts`, `app/api/contact/route.server.ts`, `functions/api/contact.ts`, `lib/contactForm.ts`, `lib/email/` | Contact form API (validation, honeypot, timing check, per-instance rate limit, duplicate guard) and Gmail SMTP sending of the inquiry notification and visitor confirmation |
| `components/contact/ContactForm.*` | Client contact form with loading, success and error states |
| `components/ContactActions.*`, `lib/contact.ts` | WhatsApp / booking / email buttons and safe link builders |
| `components/StructuredData.tsx` | Homepage JSON-LD (Person, ProfessionalService) |
| `components/ProfileImage.*` | Portrait presentation |
| `components/content/` | Portable Text, code blocks and shared content images |
| `components/ui/`, `components/info/` | UI primitives, information styling and CMS-unavailable UI |
| `lib/navigation.ts` | Enabled public navigation |
| `lib/metadata.ts`, `app/sitemap.ts`, `app/robots.ts` | Canonicals, social metadata (default image `public/images/og-default.png`) and crawler endpoints |
| `app/(site)/privacy-policy/`, `app/(site)/terms/`, `components/legal/` | Legal pages; keep the Privacy Policy in step with the contact form, email and analytics setup |
| `app/not-found.tsx` | Branded 404 for unmatched URLs, rendered inside the site layout |
| `lib/contentDate.ts` | Shared UTC date formatting |
| `sanity/schemaTypes/` | Editable CMS schema definitions |
| `sanity/constants.ts`, `sanity/structure.ts`, `sanity.config.ts` | Profile singleton identity and Studio configuration |
| `sanity/env.ts`, `sanity/lib/client.ts` | Public CMS configuration/client |
| `sanity/lib/queries.ts`, `content.ts`, `fetch.ts` | GROQ queries, typed helpers and published fetch boundary |
| `sanity/lib/image.ts`, `sanity/lib/imageLoader.ts` | Sanity image URLs, cropped dimensions and the custom next/image loader |
| `sanity/schema.json`, `types/sanity.generated.ts` | Generated schema snapshot and query types; not CMS backups |
| `sanity.cli.ts` | Schema/TypeGen configuration |
| `next.config.ts` | Image-origin restriction and response headers |
| `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.mjs` | Dependencies, scripts, TypeScript and lint configuration |

Use `git ls-files` for the complete current inventory. Do not maintain a duplicate
handwritten list of every file. `public/` contains tracked static assets; Sanity
hosts CMS images and optional uploaded files.

## Rendering and data flow

Public route -> `sanity/lib/content.ts` -> centralized GROQ query ->
`fetchPublishedQuery` -> Sanity published dataset -> typed props -> components.
Metadata uses the same content helpers. React `cache` shares repeated calls
within a server render. Fetching uses `perspective: published`, `useCdn: false`,
no private token, a 10-second timeout and Next revalidation of 60 seconds.
Revalidation is request-driven, not an exact publishing deadline.
`sanity/lib/live.ts` exists but is not wired into the website.

Article data is fetched with the `articles` cache tag. A signed Sanity webhook
(`/api/revalidate`, secret `SANITY_REVALIDATE_SECRET`) expires that tag and the
Insights, article, homepage and sitemap paths immediately; the 60-second
revalidation remains the fallback. Draft Mode is enabled only through the
Presentation tool's signed secret (`/api/draft-mode/enable`, server-only
`SERVICES_SANITY_READ_TOKEN`); while it is on, article reads use the drafts
perspective without caching and a banner offers Exit preview. Other content
always reads published data.

Missing detail data returns null and routes use not-found behavior. Invalid slugs
are rejected before fetching. Fetch failures throw `CmsFetchError`; they must
not masquerade as empty collections or genuine missing documents. Homepage
currently uses an all-or-nothing availability fallback if its content fetches fail.

The Work page lists every published project. Articles have topic pages and a
paginated list (`/articles`, `/articles/page/2`). All of them are pre-built.

## CMS relationships

| Schema | Purpose / relationship |
| --- | --- |
| `profile` | Profile / Site Settings singleton, including optional links and SEO |
| `projectCategory` | CMS-managed project categories |
| `skill` | Skills used by profile presentation and referenced content |
| `project` | Case study, category/skill references, resources, metrics and imagery |
| `experience` | Professional records; explicit homepage selection |
| `certification` | Credentials and optional supporting links |
| `articleCategory` | CMS-managed Insights categories (title, slug, description, display order) |
| `blogPost` | Article (titled "Article" in Studio); required category, profile author, hand-picked `relatedProjects` and `relatedArticles` (weak references, published items only), legacy `relatedProject` kept for V1, `articleBody` content |
| `contentImage`, `richText`, `articleBody` | Shared image and Portable Text structures; `articleBody` adds tables, code, YouTube and dividers |

The authoritative profile ID is `site-profile`. Studio hides duplicate creation
and delete controls; this is an editor convenience, not an API permission boundary.
Queries must retain fixed-ID selection. Optional values and unresolved references
can be null. Hide unusable links, images and sections without empty gaps.
A project may appear without a detail link if its slug is absent.

## Change map and conventions

| Requested change | Inspect first |
| --- | --- |
| Homepage section | Homepage route, corresponding home component and its query |
| Card redesign | ProjectCard variants/CSS and each caller |
| Case-study/article body images | ContentImage, RichText, Content.module.css, contentImage schema |
| New CMS field | Schema -> query projection -> generated types -> consuming component |
| New public route | Route, navigation, metadata, sitemap and required empty/error states |
| Domain/security/image host | Metadata origin, next.config.ts and Operations |

Use existing typed helpers and `@/` imports. Follow neighboring formatting rather
than reformatting unrelated files. Keep browser-only behavior in narrow client
components and server-only imports out of client bundles. Reuse UI primitives.
Resource URL validation rejects unsupported protocols and embedded credentials;
rich-text links additionally allow mailto. Preserve that boundary.
Generate schema/types with the commands in Operations; never hand-edit them.

## Image sharpness

Pictures come from Sanity's CDN through `sanity/lib/imageLoader.ts`. Browsers soften
small text when a picture is only slightly larger than its place, or more than twice
as large. `lib/imageSizes.ts` therefore asks for about 1.6 times the displayed width
on ordinary screens; phones and Retina screens already ask for more. Wrap every
`sizes` value of a Sanity image in `sharpSizes()`. Covers narrower than 1200 px are
shown at their own size instead of being stretched. Upload screenshots at least
1600 px wide.

## Booking call

"Booking page URL" and "Booking details" in Site Settings (`profile.bookingUrl`,
`profile.bookingDetails`) are the only source; the code holds no address.
`lib/booking.ts` returns null for an empty or unsafe address. Then every booking
button is hidden and the header button leads to Contact. The link opens the hosted
page (Cal.com) in a new tab: no embed, no script, no extra request.

## Videos and live demos on project pages

- `project.videoUrl`: a YouTube link becomes `components/media/VideoPlayer.tsx`. The
  page loads one picture. The player (youtube-nocookie.com) loads after a click, and
  leaving the page removes it. Other video links open on their own site.
- `project.liveDemoUrl`: the button "Try the live demo", opened in a new tab.
- Host chatbot, voice or HTML demos at their own address, for example a second free
  Cloudflare Pages project. Never store HTML in Sanity to run it inside this website:
  the demo could read or change the page, and a broken demo would break the site.

## Cost calculator

`lib/calculator.ts` holds the method, shared with the article "Is This Automation
Worth It?". The component asks four questions; the other five numbers are assumptions
that are shown in one sentence and can be changed. The careful second calculation is
always shown, and the set-up cost is marked as an example, not as our price.
