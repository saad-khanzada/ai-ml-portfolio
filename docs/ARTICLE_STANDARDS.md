# Article standards

How to write, improve and review articles for the AI automation services
website. The rules apply to every article and draft, new or existing, and to
anyone who works on them, including AI assistants.

## Which website and which project

| Website | Sanity project | Voice |
| --- | --- | --- |
| AI automation services website | `u5jaooze`, dataset `production` | Agency: "we", "our", "us" |
| Personal portfolio (saadkabeer.online) | `smoxl14u`, dataset `production` | Personal and non-commercial |

Check the project ID before every write. Agency wording does not belong on the
personal site, which must stay non-commercial. Its technical and quality rules
are the same.

## Voice and positioning

- Write as a professional AI automation agency that has done this work and
  explains it openly.
- Prefer "we", "our" and "us" where a person would say it. Many sentences need
  neither "I" nor "we": address the reader or state the fact.
- Replacing "I" with "we" is not an improvement. "I would start with five
  percent" becomes "Five percent is a good start", not "We would start with
  five percent".
- Keep the first person where somebody else is speaking: a customer's message,
  a reader's question, a quote, a prompt, a form or an interface label.
- Teach first. A reader who never contacts us should still be able to use the
  article. No sales pitch, and no "contact us" in the middle of an explanation.
- Where our interest affects the advice, say so. An article about project
  prices, for example, should state that we sell such projects.

## Language

- Clear, natural and professional English for a business reader. Prefer short
  sentences and everyday words, and explain a technical term when it first
  appears.
- Start with the reader's problem and give the short answer early.
- Vary the rhythm. Read the text aloud and rewrite what nobody would say.
- Avoid generic AI wording: "in today's fast-paced world", "delve",
  "seamless", "unlock", "game-changer", "it's not X, it's Y", forced lists of
  three, dramatic one-line endings, vague "experts say", and many dashes.
- Avoid literal translations and odd idioms. Use "email" for an email, not
  "mail".

## Honesty

- Never invent clients, results, numbers, tests, features or experience.
  Describe demonstration projects as our own projects or demos, and name their
  known limits.
- No exaggerated claims such as "guaranteed", "fully automatic" or "never
  fails".
- Say what the method cannot do, what it costs, and when it is not worth it.
- Link every statistic, price, limit and legal rule to a primary source, and
  give the date it was checked. If something cannot be confirmed, leave it out
  or say so.
- Legal, tax and medical topics: describe the rule, name the source, and send
  the reader to a professional for a decision.

## Preserve what works

When improving an existing article:

- Read all of it first. Change the parts that need it and leave good sections
  alone.
- Keep useful examples, code, tables, images, references, internal links and
  the search intent of the title and headings.
- Do not change the slug. If a change is really needed, ask the owner and plan
  a redirect.
- Keep technical improvements that were added after reader feedback, and the
  credit for them.
- Set "Updated date" after a meaningful change to a published article.

## Critical technical review

Do this for every article before calling it ready. Read it as an experienced
engineer who wants to find the mistake.

1. **Accuracy.** Is each technical statement true for the current version of
   the tool? Do the settings, field names and limits still exist?
2. **Received is not finished.** Can the system tell "arrived" from
   "completed"? What happens to a job whose worker crashes halfway?
3. **Repeats.** What happens if the same event, form or run comes twice, or two
   copies come at the same moment? Can a retry send, charge or create twice?
4. **Retries and recovery.** Which errors are safe to retry? When does it stop,
   who is told, and how is lost work found again?
5. **Unclear results.** If a send or payment may or may not have happened, does
   a person check before it is repeated?
6. **Silent failure.** Which failure shows no error at all? How would anybody
   notice that the workflow, or its alert, has stopped?
7. **False positives.** Can a filter, spam check or AI step reject a real
   customer? Is every rejection saved with the rule that fired, and does
   somebody review it?
8. **Real people and data.** Empty fields, autofill, returning visitors, shared
   addresses, other languages and alphabets, time zones, old records.
9. **Security and privacy.** Untrusted text sent to a model, exposed keys,
   access rights, personal data in logs, how long data is kept.
10. **AI steps.** Can the model invent, omit or be instructed by a stranger? Is
    the result checked by code or a person before it has an effect?
11. **First day and bad day.** What happens on the first run with old data, after
    downtime, at the usage limit, or when an outside service is down?
12. **Proportion.** Is the solution as simple as the problem allows? Remove
    complexity that a small business does not need.

Fix a gap in the article itself, in a sentence or two where possible. Add a new
section only when the topic needs it.

### Code

- Run every code sample that is new or changed, with normal and awkward input.
- Write "tested" only for what was really run, and describe the test honestly.
- If code changes, check the text, tables and numbers that describe it.
- No real keys, addresses or customer data.

## Before publication

- [ ] Technical review done, and the gaps fixed
- [ ] Code tested, or clearly marked as an example
- [ ] Sources open and support the statement; prices, limits, model names and
      laws checked again on the day of publication
- [ ] Voice, language and honesty rules followed
- [ ] Links work, and linked articles are already published
- [ ] Images have alternative text
- [ ] SEO title up to 60 characters, meta description up to 160, excerpt up to
      300
- [ ] Slug unchanged, or approved by the owner
- [ ] Saved as an unpublished draft; the owner reviews and publishes it
