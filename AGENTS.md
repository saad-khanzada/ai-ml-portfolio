# Project instructions

Read [START_HERE.md](START_HERE.md) first and follow its task-specific reading
order. Preserve unrelated behavior, inspect the relevant source, and update
affected documentation with meaningful changes. Follow the owner's authorized
scope for commits, publishing and production changes.

## Article writing standards

These rules apply to every article and draft for the AI automation services
website, new or edited. Read
[docs/ARTICLE_STANDARDS.md](docs/ARTICLE_STANDARDS.md) before writing,
improving or reviewing one; it has the full rules and the review checklist.

- **Voice:** write as a professional agency and prefer "we", "our" and "us"
  where they fit. Do not just swap "I" for "we"; improve the sentence.
- **Style:** natural, clear and professional. Explain hard ideas in plain
  words. No robotic or generic AI wording.
- **Honesty:** no exaggerated claims, invented clients, results or abilities.
  No sales pitch inside an educational article.
- **Depth:** be technically correct and practical. Cover what goes wrong and
  how to recover, not only the case where everything works.
- **Preserve:** useful examples, working code, references, search intent and
  the URL (slug). Leave good sections alone.
- **Review:** no article is ready to publish until it has passed the critical
  technical review in the standards file.
- **Publishing:** save work as unpublished drafts. The owner publishes.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
