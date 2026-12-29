# Project instructions

Read [START_HERE.md](START_HERE.md) first and follow its task-specific reading
order. Preserve unrelated behavior, inspect the relevant source, and update
affected documentation with meaningful changes. Follow the owner's authorized
scope for commits, publishing and production changes.

## Article writing standards

This repository holds two different websites. They share quality rules, but not
a voice. Check the branch and the Sanity project first, then read
[docs/ARTICLE_STANDARDS.md](docs/ARTICLE_STANDARDS.md) before writing,
improving or reviewing any article.

**Keep each website's own identity:**

- **`personal/v3` and `main`, personal AI automation portfolio:** one person
  sharing projects and lessons, in the first person ("I", "my"). Educational
  and non-commercial. Never make it sound like an agency.
- **`rebuild/v2`, commercial AI automation services website:** a professional
  agency writing for businesses, naturally preferring "we", "our" and "us".
  Never force personal portfolio wording into it.
- Do not copy wording, positioning or calls to action from one website to the
  other. Keep their existing content and branding differences.

**Shared by both websites:**

- **Style:** natural, clear and professional. Explain hard ideas in plain
  words. No robotic or generic AI wording.
- **Honesty:** no exaggerated claims, invented clients, results or abilities.
  No sales pitch inside an educational article.
- **Depth:** be technically correct and practical. Cover what goes wrong and
  how to recover, not only the case where everything works.
- **SEO:** keep the search intent, a clear title and description, and the URL
  (slug).
- **Preserve:** useful examples, working code and references. Leave good
  sections alone.
- **Review:** no article is ready to publish until it has passed the critical
  technical review in the standards file.
- **Publishing:** save work as unpublished drafts. The owner publishes.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
