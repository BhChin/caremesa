/*
 * The questions families ask, from the current site's FAQ (content-inventory P3.8) and its
 * services page (P2.4 for respite), rewritten. Used by /faq (with FAQPage structured data) and,
 * in part, by the service pages.
 */
import { FAQ, type Faq } from "./services";

export const FAQ_GROUPS: { title: string; items: Faq[] }[] = [
  {
    title: "Getting started",
    items: [
      {
        q: "What services does CareMesa offer?",
        a: "Companionship, help with daily living, dementia care, recovery care after a hospital stay, live-in care, and transportation to appointments and errands.",
      },
      {
        q: "How do I get started?",
        a: "Tell us what you need, your schedule and your budget, by phone or with the request form. We suggest caregivers who fit. You interview them and choose, and we take care of the paperwork.",
      },
      FAQ.shortNotice,
    ],
  },
  {
    title: "Caregivers",
    items: [
      FAQ.checks,
      FAQ.interview,
      FAQ.away,
      {
        q: "How do you support clients with dementia?",
        a: "Caregivers who work with clients living with dementia are trained in dementia care, so the help is patient and informed.",
      },
    ],
  },
  {
    title: "Cost and care plans",
    items: [
      FAQ.pricing,
      {
        q: "What makes CareMesa different?",
        a: "Our caregivers are CareMesa employees who set their own schedules and rates. We believe caregivers who are happy in their work give better care.",
      },
      FAQ.changes,
      {
        q: "Can I get a break from caring for a family member?",
        a: "Yes. Daily living support gives family members who usually provide care a reliable break, for a few hours a week or more.",
      },
    ],
  },
];

export const ALL_FAQ: Faq[] = FAQ_GROUPS.flatMap((g) => g.items);
