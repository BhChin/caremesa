/*
 * Service page content. Facts come from the old services page and FAQ (content-inventory P2, P3.8),
 * rewritten. Nothing here is new information: gaps are TODO(client) notes in `visitTodo`.
 */
import type { ServiceId } from "./site";

export type Faq = { q: string; a: string };

export type ServiceContent = {
  title: string;
  /** The page's h1: the words, then the one accent word set in script. */
  h1: readonly [string, string];
  description: string;
  intro: string;
  included: string[];
  whoFor: string[];
  /** What we still need from the client to describe a typical visit (Q16 and friends). */
  visitTodo: string;
  faq: Faq[];
};

/* Answers shared by several services. Each is one of the old FAQ answers, rewritten. */
export const FAQ = {
  checks: {
    q: "Who will come to my home?",
    a: "A CareMesa caregiver. Every caregiver passes a background check and is bonded and insured, and they keep training while they work with us.",
  },
  interview: {
    q: "Can I choose my caregiver?",
    a: "Yes. We suggest caregivers who fit your needs and budget, and we encourage you to interview them before you decide. Once you have chosen, we take care of the paperwork.",
  },
  changes: {
    q: "What if our needs change?",
    a: "Tell us and we adjust the plan: more hours, different help, or a different kind of care.",
  },
  away: {
    q: "What happens if my caregiver is unavailable?",
    a: "We arrange a qualified replacement so care continues.",
  },
  shortNotice: {
    q: "Can care start at short notice?",
    a: "We do our best to help with urgent and short-notice requests. Call us and we will tell you what we can do.",
  },
  pricing: {
    q: "How much does it cost?",
    a: "Our caregivers set their own hourly rates. Tell us your budget and we will introduce you to caregivers whose rates fit it.",
  },
} satisfies Record<string, Faq>;

export const SERVICE_CONTENT: Record<ServiceId, ServiceContent> = {
  companionship: {
    title: "Companionship",
    h1: ["Company that feels like", "friendship."],
    description:
      "Companionship care in San Diego County: conversation, hobbies, meals and rides with a CareMesa caregiver, for seniors who want to stay independent without being alone.",
    intro:
      "Companionship is for seniors who value their independence but feel lonely, or simply like knowing someone is there. A CareMesa caregiver brings company, a hand with the day and real connection.",
    included: [
      "Conversation and sharing stories",
      "Hobbies and activities you enjoy",
      "Preparing meals together",
      "Driving to appointments",
      "A friendly, familiar presence through the week",
    ],
    whoFor: [
      "Seniors who live alone and want more company",
      "People who are independent but like the reassurance of someone there",
      "Families who worry about a parent feeling isolated",
    ],
    visitTodo: "how long a companionship visit usually lasts, and what a typical visit includes from arrival to leaving (Q16).",
    faq: [FAQ.interview, FAQ.checks, FAQ.away, FAQ.pricing],
  },
  "daily-living": {
    title: "Daily living support",
    h1: ["A hand with the", "everyday."],
    description:
      "Non-medical help at home in San Diego County with meals, bathing, medication reminders and everyday tasks, from a few hours a week to around the clock.",
    intro:
      "Daily living support is practical, non-medical help at home with the everyday tasks that have become harder, so you can stay independent and keep your dignity. It also gives family caregivers a reliable break.",
    included: [
      "Help with eating and mealtimes",
      "Help with bathing",
      "Medication reminders",
      "Company, conversation and activities that keep the mind busy",
      "Respite for family members who usually provide care",
    ],
    whoFor: [
      "Seniors who want to stay at home but need a little extra help",
      "Family caregivers who need time off",
      "Anyone who needs anything from a few hours a week to support around the clock",
    ],
    visitTodo: "the tasks a daily living visit covers (groceries, laundry, light housekeeping?), the minimum visit length, and how a visit runs (Q16, Q17).",
    faq: [
      { q: "How many hours can I book?", a: "Care plans range from a few hours a week to support around the clock, and they can change as your needs do." },
      FAQ.pricing,
      FAQ.interview,
      FAQ.checks,
    ],
  },
  dementia: {
    title: "Dementia care",
    h1: ["Care that stays", "patient."],
    description:
      "Dementia care at home in San Diego County: patient help with bathing, grooming and dressing from caregivers trained in dementia care, with support for the whole family.",
    intro:
      "As dementia progresses, memory, thinking and everyday tasks get harder. A CareMesa caregiver helps with personal care, and with the emotional changes that come with it, so your loved one stays comfortable and keeps their dignity.",
    included: [
      "Help with bathing, grooming and dressing",
      "Patient support through emotional and behavior changes",
      "A nurturing, familiar setting: their own home",
      "Support and respite for the family",
    ],
    whoFor: [
      "People living with dementia or memory loss",
      "Families caring for a parent or partner with dementia",
    ],
    visitTodo: "what a typical dementia care visit looks like and which dementia training your caregivers have (Q16, Q18).",
    faq: [
      { q: "Are your caregivers trained in dementia care?", a: "Yes. Caregivers who support clients with dementia are trained in dementia care, so the help is patient and informed." },
      FAQ.changes,
      FAQ.interview,
      FAQ.checks,
    ],
  },
  recovery: {
    title: "Recovery care",
    h1: ["Get your strength back at", "home."],
    description:
      "Recovery care at home in San Diego County after illness, injury or a hospital stay: help moving, bathing and eating, plus housekeeping, from a CareMesa caregiver.",
    intro:
      "Recovering from an illness, an injury or a hospital stay is easier at home, with someone beside you. In recovery care, a CareMesa caregiver helps with the everyday while you get your strength back, and takes some of the load off your family.",
    included: [
      "Help getting up, walking and moving around",
      "Help with eating and bathing",
      "Housekeeping support",
      "A plan that changes as you recover",
    ],
    whoFor: [
      "People coming home after a hospital stay",
      "Anyone recovering from illness or injury",
      "Families who want help so a parent can recover at home",
    ],
    visitTodo: "how soon recovery care can start after a discharge, a typical visit length and what a visit includes (Q16, Q21).",
    faq: [FAQ.shortNotice, FAQ.changes, FAQ.interview, FAQ.checks],
  },
  "live-in": {
    title: "Live-in care",
    h1: ["Help that is always", "there."],
    description:
      "Live-in care in San Diego County: a CareMesa caregiver in your home full time for companionship, meals, medication reminders and household tasks, short term or long term.",
    intro:
      "When someone needs help through the whole day, a live-in caregiver means support is always there. You stay in the home you know, keep your independence and stay connected to your community.",
    included: [
      "Full-time support in your own home",
      "Companionship",
      "Meals and nutrition",
      "Medication reminders",
      "Household tasks",
    ],
    whoFor: [
      "People who need help through the day and night",
      "People who want full-time help without leaving their own home",
      "Short stays, such as after a hospital visit, or longer arrangements",
    ],
    visitTodo: "how live-in care is arranged: one caregiver or a rotation, sleep and break time, relief cover, minimum length (Q19).",
    faq: [
      { q: "Is live-in care short term or long term?", a: "Either. Live-in care can be arranged for a short period or for as long as it is needed." },
      FAQ.away,
      FAQ.pricing,
      FAQ.checks,
    ],
  },
  transportation: {
    title: "Transportation",
    h1: ["A ride to wherever you need to", "go."],
    description:
      "Transportation for seniors in San Diego County: reliable, safe rides to medical appointments, errands and social events with CareMesa.",
    intro:
      "Getting to a doctor's appointment, the shops or lunch with friends should not depend on finding a ride. CareMesa provides reliable, safe transportation so you can keep living an active life.",
    included: [
      "Rides to medical appointments",
      "Errands and shopping trips",
      "Social events and visits",
    ],
    whoFor: [
      "Seniors who cannot drive or prefer not to",
      "People who need a hand getting to and from appointments",
      "Families who cannot always be there to drive",
    ],
    visitTodo: "who drives and in whose car, whether the caregiver stays during the appointment, and any mileage charge or distance limit (Q20).",
    faq: [
      { q: "Where can you take me?", a: "Medical appointments, errands and social events: wherever you need to go in your day." },
      { q: "Can rides be part of a companionship visit?", a: "Yes. Driving to appointments is one of the things companionship caregivers do." },
      FAQ.checks,
    ],
  },
};
