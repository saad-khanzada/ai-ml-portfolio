# Design system

Current visual baseline: **V2, precise editorial minimalism** (light theme). This
supersedes the V1 "Premium Editorial AI" ivory/teal/gold baseline. The source of
exact behavior is `app/globals.css` plus component/route CSS Modules.

## Foundations

Tokens live inside `.site-shell` in `app/globals.css`, so website styling stays
separate from Studio.

| Token | Value | Use |
| --- | --- | --- |
| `--site-background` / `--site-background-warm` | `#ffffff` / `#f6faf8` | Page and all sections are white; the second value is only for image mats and small boxes |
| `--site-text` / `--site-text-muted` / `--site-text-subtle` | `#16181d` / `#4f545c` / `#6b7078` | Headings, body, meta |
| `--site-border` / `--site-border-strong` | `#e4e9e6` / `#c9d2cd` | Hairlines, hover and inputs |
| `--site-accent` / `-hover` / `-tint` / `-line` | `#12804a` / `#0d6439` / `#eaf6ef` / `#cfe8da` | The one brand colour: primary buttons, dots before section labels, ticks, step numbers, focus, active topics |
| `--site-shadow-card` | soft green-grey shadow | Only the main card of a page (example, primary service, calculator result) |
| `--site-ink` / `--site-ink-hover` | `#16181d` / `#2b2f36` | Text on light surfaces; no longer used for buttons |
| `--site-review` / `--site-review-tint` | `#8a5a12` / `#fbf2e2` | Only for "held for review" states |

Typography follows a clean single-family system (reference: blog.qoder.com):
Inter for all text (`--site-font-body` and `--site-font-display`), Geist Mono for
code only. Headings use weight 500, tight tracking (about -0.03em) and balanced
wrapping; paragraphs use `text-wrap: pretty`. Labels are sentence case, 0.875rem,
accent colour. Avoid weights above 500, uppercase tracked labels and extra fonts.

| Role | Size |
| --- | --- |
| Page / hero H1 (`.site-heading-lg`) | `clamp(2.25rem, 4.6vw, 3.5rem)`, line height 1.1 |
| Section H2 (`.site-heading-md`) | `clamp(1.625rem, 2.8vw, 2.25rem)` |
| Card titles | 1.25rem, line height 1.4 |
| Body | 1rem, line height 1.65 |

Container maximum 72rem with 2.5rem total gutter (4rem from 48rem). Section
padding `clamp(4rem, 8vw, 7rem)`; `.site-section-warm` is white with a hairline above
and below. Green stays small, except for the one closing panel of a page.
Buttons are pills with a 2.875rem minimum height. Cards use a 0.875rem radius,
1px border and no shadow.

## Layout and interaction rules

- Header: sticky, wordmark left, Home / Services / Work / About, Contact as the
  pill button. Desktop navigation from 64rem; below that the `<details>` menu.
  `lib/navigation.ts` controls items; `available: false` shows an item without a link.
- Shared section header: `SectionHeading` (eyebrow label, heading, description).
- Card system: `components/ui/ContentCard` for projects and articles (a resource
  variant can be added later). Anatomy: 16:9 image with optional chip, label,
  title, 3-line description, up to three tags (+N), action text. One stretched
  link per card; secondary controls must not overlap it.
- Card grid: `.site-card-grid` (1 / 2 / 3 columns at 0 / 48rem / 64rem).
- Filters: server-rendered pill links (`?category=`), horizontally scrollable.
- Contact options: `components/ContactActions` (WhatsApp, booking, email). The
  booking button appears only when Site Settings has a booking URL.
- Optional content disappears cleanly; never add placeholder content.

## Image contracts

- All Sanity images go through `sanity/lib/imageLoader.ts` (custom next/image
  loader): one encode at Sanity (`fit=max`, `auto=format`, q85–90), never wider
  than the source or saved crop. Do not reintroduce `/_next/image` for Sanity.
- `CardImage`: 16:9 frame; images within 10% of 16:9 fill it, others are shown
  whole on the warm mat so diagrams are never cropped.
- Portrait: 4:5 crop with saved crop/hotspot.
- Detail cover: 16:9 requested up to 1920x1080 within the source limit.
- Screenshots (ContentImage `projectScreenshot`): Auto/Compact/Standard/Wide sizes
  as before, requested up to 2400px for high-density screens; "View full image"
  opens the saved composition.
- Upload guidance: screenshots at 2x (2000px+ wide) as PNG. The site cannot
  restore detail missing from low-resolution uploads.

## Motion

CSS colour/border transitions only (150ms ease-out) when hover is supported and
reduced motion is not requested. No entrance animations, scroll effects or
animation libraries.

## Visual evidence and verification

Before visual changes, capture desktop (1440) and mobile (390) screenshots.
Check one H1 per page, no horizontal overflow, visible focus and 200% zoom.
