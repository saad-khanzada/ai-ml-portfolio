// Detail content of the service pages, keyed by the service slug in Sanity.
// Sanity holds the short facts (title, problem, what we build, outcomes); this
// file holds the longer explanations. A service without an entry here still
// gets a page from its Sanity content.
// Keep it honest: no prices, clients or results that do not exist.

export type ServiceDetail = {
  /** Used in menus, the footer and the contact form. */
  shortName: string
  heading: string
  seoTitle: string
  seoDescription: string
  example: {title: string; steps: string[]; held: string}
  goodFit: string[]
  notFit: string[]
  needs: string[]
  questions: {q: string; a: string}[]
  /** Article slugs; only published ones are shown. */
  articles: string[]
}

const COST_QUESTION = {
  q: 'What does it cost?',
  a: 'That depends on how many tools are involved, how many special cases there are, and who checks the results. We agree the scope and the price in writing before work starts. Fees for tools, messages or AI models come on top, and we estimate them with your own numbers first.',
}

export const SERVICE_DETAILS: Record<string, ServiceDetail> = {
  'lead-management-automation': {
    shortName: 'Lead management',
    heading: 'Lead management automation, from the form to a clear owner',
    seoTitle: 'Lead Management Automation for Agencies | Saad Kabeer',
    seoDescription:
      'What happens to a lead after it arrives: checks, routing, first reply, follow-up and CRM, with a review queue for cases that do not fit the rules.',
    example: {
      title: 'What happens to one lead',
      steps: [
        'Somebody sends the form on a landing page.',
        'Email address and phone number are checked. The same person wrote two days ago, so the message joins the existing record.',
        'The rules you agreed decide: right region, a service you offer, enough details.',
        'The customer gets a short reply with a name and a time. The responsible person gets the lead, including the campaign it came from.',
        'Nobody has reacted within the agreed time? The deputy is told.',
      ],
      held: 'Details are missing, or no rule fits: the lead waits for a person, with the reason next to it.',
    },
    goodFit: [
      'You run campaigns for several clients, and leads arrive through more than one channel',
      'Somebody copies leads by hand into a sheet or a CRM',
      'Clients ask what happened to their leads, and the answer takes time',
    ],
    notFit: [
      'There are only a few leads a month, and one person handles all of them',
      'Nobody has decided who answers which lead. We can help you decide, but a workflow cannot do it for you',
      'The real problem is too few inquiries. That is a question for your campaigns',
    ],
    needs: [
      'A list of the places where leads arrive today',
      '20 to 30 old leads for the test, without names if you prefer',
      'One person who can decide on the rules',
      'Access to the tools through an account that you can switch off again',
    ],
    questions: [
      {
        q: 'Can each of our clients have different rules?',
        a: 'Yes. The workflow stays the same, and each client gets their own entry with region, recipient, deputy and times. A change for one client then does not touch the others.',
      },
      {
        q: 'What happens if the CRM is not available?',
        a: 'The lead is saved first and sent to the CRM again later. If that still fails after several attempts, a person is told. We test this case before handover.',
      },
      COST_QUESTION,
    ],
    articles: [
      'agency-lead-routing-ads-forms',
      'ai-lead-qualification-model-reads-rules-decide',
      'automate-first-reply-to-new-leads',
      'prevent-duplicate-leads-crm-automation',
      'lead-automation-failure-cases-checklist',
    ],
  },
  'ai-chatbots': {
    shortName: 'AI chatbots',
    heading: 'An AI chatbot that knows when to stop',
    seoTitle: 'AI Chatbots for Customer Inquiries | Saad Kabeer',
    seoDescription:
      'A website chatbot that answers from content you approve, says when it does not know, and hands over to a person. When it fits and when it does not.',
    example: {
      title: 'What happens in one conversation',
      steps: [
        'A visitor asks whether you also repair older models.',
        'The assistant looks in the documents you have approved and answers in plain words.',
        'The visitor asks for a price. Prices are on your list of topics for people, so the assistant says so and asks for a contact address.',
        'Your team receives the conversation with a short summary and can answer without asking everything again.',
      ],
      held: 'No document contains the answer: the assistant says that it does not know and offers a person.',
    },
    goodFit: [
      'The same questions come up every week',
      'The answers are already written down somewhere, and they are correct',
      'Somebody can take over when the assistant stops',
    ],
    notFit: [
      'Most questions need a look at the individual case',
      'Prices or terms differ from one document to the next. They have to be tidied up first',
      'You want to hide the way to a person. We do not build that',
    ],
    needs: [
      'The documents or pages the assistant may use',
      'A list of topics that always go to a person',
      'Real questions from your inbox for the test',
      'A name for the handover, and a second one for holidays',
    ],
    questions: [
      {
        q: 'Can it give wrong answers?',
        a: 'Yes, every language model can. We lower the risk: the assistant may only use approved documents, it says when it finds nothing, and we test it with real questions and with some that it should refuse. Sensitive topics go to a person from the start.',
      },
      {
        q: 'Do visitors have to know that it is an AI?',
        a: 'We say it clearly at the start of the chat. In the EU, telling people that they are talking to an AI is a legal duty in most cases. Elsewhere it is still the fair way.',
      },
      {
        q: 'Who keeps the answers up to date?',
        a: 'Somebody in your team owns the documents. When a price or an opening hour changes, you change the document, and the assistant uses the new version. We agree how often old documents are checked.',
      },
      COST_QUESTION,
    ],
    articles: [
      'website-chatbot-human-handover',
      'keep-chatbot-knowledge-base-up-to-date',
      'tell-customers-ai-chatbot-disclosure-rules',
      'customer-complaints-ai-workflow',
      'customer-data-ai-apis-training-retention',
    ],
  },
  'whatsapp-automation': {
    shortName: 'WhatsApp automation',
    heading: 'WhatsApp automation that stays within the rules',
    seoTitle: 'WhatsApp Business Automation and Chatbots | Saad Kabeer',
    seoDescription:
      'Quick first answers, saved inquiries and a clear list of open chats on WhatsApp. What the platform changes, and when the free app is enough.',
    example: {
      title: 'What happens to one message',
      steps: [
        'A customer writes on Saturday evening: "Do you have time next week?"',
        'They get an answer at once: what has arrived, and when a person will write.',
        'Two questions follow: what is it about, and where?',
        'The answers are saved as an inquiry, together with the number.',
        'On Monday, the right person finds the conversation in the list of open inquiries.',
      ],
      held: 'A complaint or an unclear message: nothing automatic beyond the confirmation, and a person is told.',
    },
    goodFit: [
      'Several people have to answer the same number',
      'Inquiries get lost in the chat history of one phone',
      'You want to see at a glance who is still waiting',
    ],
    notFit: [
      'One person answers a few chats a day. The free WhatsApp Business app is probably enough',
      'You want to write to a bought list. WhatsApp requires consent, and we do not build this',
      'Your customers prefer the phone or email anyway',
    ],
    needs: [
      'A phone number for the business, and a decision about the app you use now',
      'A Meta business account in your own name',
      'Your texts for the first answer and for follow-ups',
      'A note of how customers agree to receive messages',
    ],
    questions: [
      {
        q: 'What does Meta charge?',
        a: 'Meta charges for certain messages. The price depends on the type of message and the country of the customer. You pay these costs directly to Meta or to your provider. We estimate them with your numbers before you decide.',
      },
      {
        q: 'Can we keep using the app on the phone?',
        a: 'Sometimes. Meta lets some numbers use the app and the platform together, with limits. We check this for your number before anything is moved, because a mistake here affects the chats you already have.',
      },
      {
        q: 'When may a business write first?',
        a: 'You can answer freely for 24 hours after the customer last wrote. After that, WhatsApp only allows message templates that Meta has approved, and the customer must have agreed to be contacted.',
      },
      COST_QUESTION,
    ],
    articles: [
      'whatsapp-lead-follow-up-cloud-api',
      'whatsapp-business-api-cost-per-message-calculate',
      'one-opt-out-list-email-whatsapp-crm',
      'missed-call-text-back-automation',
      'customer-writes-email-whatsapp-form-answer-once',
    ],
  },
  'custom-automation': {
    shortName: 'Custom automation',
    heading: 'Custom automation for the task that fits no standard tool',
    seoTitle: 'Custom Business Automation | Saad Kabeer',
    seoDescription:
      'A workflow built around one task: weekly reports, copied data, approvals by email. An example, when it is worth it, and when it is not.',
    example: {
      title: 'What happens to one weekly report',
      steps: [
        'Until now, somebody collected numbers from three systems every Friday.',
        'The workflow fetches them at a fixed time and notes where each one came from.',
        'It compares them with the week before and marks everything that looks unlikely.',
        'The table is ready before the meeting. A person reads it and adds the explanation.',
      ],
      held: 'One system does not answer: the report says which numbers are missing and does not fill in old ones.',
    },
    goodFit: [
      'The task comes back every week and follows similar steps',
      'You could explain to a new colleague how it is done',
      'A mistake can be seen and corrected',
    ],
    notFit: [
      'The process changes every few weeks',
      'A standard tool already does it. Then we tell you what kind to look for',
      'You need a complete software application. We do not build those',
    ],
    needs: [
      'The person who does the task today, for one hour',
      'Ten real cases, two of them difficult',
      'The time it takes now, so that you can measure the result',
      'Access to the tools involved',
    ],
    questions: [
      {
        q: 'What if one of our tools has no interface for automation?',
        a: 'Often there is another way, such as an export, an email or a shared file. If the only way is to click on the screen automatically, we tell you how fragile that is before you decide.',
      },
      {
        q: 'Who repairs it when something changes?',
        a: 'We agree that before the start. You receive documentation in plain language, so another person can understand the workflow and take it over.',
      },
      COST_QUESTION,
    ],
    articles: [
      'is-automation-worth-it-calculation',
      'questions-before-automation-is-built',
      'automation-handover-freelancer-who-owns-workflows',
      'automate-software-without-api',
      'first-week-after-automation-goes-live',
    ],
  },
  'business-process-automation': {
    shortName: 'Business processes',
    heading: 'Business process automation for everyday office work',
    seoTitle: 'Business Process Automation for Small Teams | Saad Kabeer',
    seoDescription:
      'Documents, approvals and data between tools, handled the same way every time, with a person for unclear cases. See an example, the limits and where to start.',
    example: {
      title: 'What happens to one invoice',
      steps: [
        'An invoice arrives by email as a PDF.',
        'Supplier, amount and due date are read from it.',
        'The amount is compared with the order.',
        'A person approves the payment, and the file goes into the right folder.',
      ],
      held: 'Amount and order do not match: nothing is approved, and the difference is shown.',
    },
    goodFit: [
      'Documents or data go through the same steps again and again',
      'The same information is typed into two systems',
      'Approvals wait in somebody\'s inbox',
    ],
    notFit: [
      'Every case is different and needs experience',
      'The process exists only in one person\'s head. Writing it down is the first step',
      'It happens twice a month. Our calculator will probably advise against it',
    ],
    needs: [
      'One process to start with, described by the person who does it',
      'Sample documents, including bad scans and exceptions',
      'A decision about who approves what, and up to which amount',
      'Access to the tools involved',
    ],
    questions: [
      {
        q: 'Where should we start?',
        a: 'With one process that is frequent, dull and easy to check. When it runs reliably, the next one follows.',
      },
      {
        q: 'Does it have to use AI?',
        a: 'No. Many steps work better with fixed rules. We use AI where text has to be read or sorted, and a person checks uncertain results.',
      },
      {
        q: 'What happens to our data?',
        a: 'Before the start, we agree which data leaves your systems, which providers receive it and how long they keep it. Where possible, everything runs in accounts that belong to you.',
      },
      COST_QUESTION,
    ],
    articles: [
      'what-to-automate-first-small-business',
      'human-in-the-loop-automation',
      'ai-agent-or-simple-workflow',
      'ai-email-triage-shared-inbox',
      'estimate-llm-token-costs-automation',
    ],
  },
}

export function serviceDetail(slug: string | null | undefined): ServiceDetail | null {
  return slug && Object.hasOwn(SERVICE_DETAILS, slug) ? SERVICE_DETAILS[slug] : null
}

export function serviceHref(slug: string | null | undefined): string {
  return slug ? '/services/' + slug : '/services'
}

const SERVICE_BY_CATEGORY: Record<string, string> = {
  'lead-management': 'lead-management-automation',
  'marketing-agency-automation': 'lead-management-automation',
  'ai-inquiry-handling': 'ai-chatbots',
  'workflow-reliability': 'custom-automation',
  'business-automation': 'custom-automation',
  'practical-ai-applications': 'business-process-automation',
}

/** The service that fits an article: listed by the service first, then by category. */
export function serviceForArticle(slug: string | null, category?: string | null): string | null {
  const listed = slug &&
    Object.keys(SERVICE_DETAILS).find((key) => SERVICE_DETAILS[key].articles.includes(slug))
  return listed || (category ? SERVICE_BY_CATEGORY[category] ?? null : null)
}

/** Choices in the contact form. */
export const INQUIRY_TOPICS = [
  ...Object.entries(SERVICE_DETAILS).map(([value, detail]) => ({value, label: detail.shortName})),
  {value: 'not-sure', label: 'Not sure yet'},
]
