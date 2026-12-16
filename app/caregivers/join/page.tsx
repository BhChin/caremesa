import type { Metadata } from "next";
import { ApplyForm } from "@/components/forms/ApplyForm";
import { PageIntro } from "@/components/site/PageIntro";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { EMAIL, PHONE, SERVICE_AREA } from "@/lib/site";

export const metadata: Metadata = {
  title: "Caregiver jobs in San Diego County",
  description:
    "Work as a caregiver with CareMesa in San Diego County: employed, not contracted, bonded and insured, and free to set your own hours and rates. Apply online.",
  alternates: { canonical: "/caregivers/join" },
};

/* From the old careers page (content-inventory P5), rewritten. */
const WHY = [
  {
    title: "An employee, not a contractor",
    text: "You work for CareMesa directly, as a valued member of the team.",
  },
  {
    title: "Bonded and insured",
    text: "You are fully covered while you care for others.",
  },
  {
    title: "Your hours, your rates",
    text: "Set the hours you work and the rate you charge, so the job fits your life.",
  },
  {
    title: "Respected and supported",
    text: "We are a team where caregivers are valued, supported and treated with respect.",
  },
] as const;

const LOOK_FOR = [
  {
    title: "Experience and heart",
    text: "Caregiving experience and certifications such as CNA or CHHA are a plus. What matters most is a real commitment to caring well. Good references help.",
  },
  {
    title: "A car, for driving roles",
    text: "Roles that include transportation need a valid driver's license, current registration and the right insurance.",
  },
  {
    title: "Clear English",
    text: "You read, write and speak English well enough to communicate clearly with clients and the team.",
  },
  {
    title: "Health and safety checks",
    text: "You pass a TB test and a full criminal background check.",
  },
  {
    title: "The right to work",
    text: "You are eligible to work in the United States.",
  },
] as const;

export default function JoinPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <PageIntro
          title={
            <>
              Care is a <em>calling.</em>
            </>
          }
        >
          <p>
            CareMesa is looking for caring people across {SERVICE_AREA} who want to help clients live safely, comfortably and with dignity in their own
            homes. Experienced caregivers and people new to the work are both welcome.
          </p>
        </PageIntro>

        <section aria-labelledby="why-title" className="section">
          <div className="wrap">
            <div className="panel panel-deep on-dark">
              <h2 id="why-title" className="display h2">
                Why work with CareMesa
              </h2>
              <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {WHY.map((w) => (
                  <li key={w.title}>
                    <h3 className="t-h3">{w.title}</h3>
                    <p className="mt-2">{w.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="look-title" className="section">
          <div className="wrap">
            <div>
              <h2 id="look-title" className="display h2 text-deep">
                What we look for.
              </h2>
              <dl className="mt-10 grid max-w-5xl gap-x-12 gap-y-6 md:grid-cols-2">
                {LOOK_FOR.map((l) => (
                  <div key={l.title}>
                    <dt className="t-h3 text-deep">{l.title}</dt>
                    <dd className="mt-1 max-w-[52ch] text-ink">{l.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section aria-labelledby="apply-title" className="section section-last text-deep">
          <div className="wrap">
            <div className="split lg-4-8">
              <div className="stay">
                <h2 id="apply-title" className="display h2">
                  Apply
                </h2>
                <p className="mt-4 max-w-[36ch] text-ink">It takes a few minutes.</p>
                <p className="mt-4 text-ink">
                  Questions first? Call{" "}
                  <a href={PHONE.href} data-track-location="caregivers_join" className="text-link text-deep">
                    {PHONE.display}
                  </a>{" "}
                  or email{" "}
                  <a href={`mailto:${EMAIL}`} className="text-link text-deep">
                    {EMAIL}
                  </a>
                  .
                </p>
              </div>
              <ApplyForm />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
