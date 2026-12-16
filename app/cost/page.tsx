import type { Metadata } from "next";
import Link from "next/link";
import { RequestCta } from "@/components/home/RequestCta";
import { PageIntro } from "@/components/site/PageIntro";
import { ClosingBlock } from "@/components/site/ClosingBlock";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Todo } from "@/components/site/Todo";
import { PHONE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cost of in-home care and ways to pay",
  description:
    "How CareMesa pricing works: caregivers set their own hourly rates, you tell us your budget, and we introduce caregivers whose rates fit. Care plans from a few hours a week to around the clock.",
  alternates: { canonical: "/cost" },
};

/*
 * Cost and ways to pay. Only what the current site says (content-inventory P1.2, P2.4, P3.2, FAQ 4
 * and 6). Typical rates, ways to pay and the consultation fee are TODO(client): Q7, Q27, Q21.
 */
export default function CostPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <PageIntro
          title={
            <>
              What care <em>costs.</em>
            </>
          }
        >
          <p>
            At CareMesa, caregivers set their own hourly rates. You tell us your budget, and we introduce you to caregivers whose rates fit it. You
            choose who you hire.
          </p>
        </PageIntro>
        <div id="after-intro" />

        <section aria-labelledby="rates-title" className="section">
          <div className="wrap">
            <div className="panel panel-sand">
              <h2 id="rates-title" className="display h2 text-deep">
                How rates work
              </h2>
              <ol className="mt-8 grid gap-8 md:grid-cols-3">
                {[
                  ["Tell us your budget", "With the help you need and the days and hours, tell us what you would like to spend per hour."],
                  ["Meet caregivers who fit", "We suggest caregivers whose skills, personality and rates match your family."],
                  ["Choose, and agree the rate", "You interview them and choose. You know each caregiver’s rate before you decide."],
                ].map(([t, d], i) => (
                  <li key={t}>
                    <h3 className="t-h3 text-deep">
                      {i + 1}. {t}
                    </h3>
                    <p className="mt-2 max-w-[34ch] text-ink">{d}</p>
                  </li>
                ))}
              </ol>
              <Todo q="Q7" className="mt-10 max-w-[65ch] text-ink">
                a typical hourly range or a starting rate we can publish, and any minimum (for example California minimum wage, live-in rules).
              </Todo>
            </div>
          </div>
        </section>

        <section aria-labelledby="changes-title" className="section">
          <div className="wrap grid gap-10 md:grid-cols-2">
            <div>
              <h2 id="changes-title" className="display h2 text-deep">
                What changes the cost.
              </h2>
            </div>
            <ul className="rule-list prose-c">
              <li>The caregiver you choose, since each one sets their own rate.</li>
              <li>How many hours you need. Care plans range from a few hours a week to support around the clock.</li>
              <li>The kind of help. Live-in care, for example, means a caregiver in the home full time.</li>
              <li>Changes over time. Tell us when your needs change and we adjust the plan with you.</li>
            </ul>
          </div>
        </section>

        <section aria-labelledby="pay-title" className="section">
          <div className="wrap">
            <h2 id="pay-title" className="display h2 text-deep">
              Ways to pay
            </h2>
            <p className="prose-c mt-6">
              Questions about paying for care? Call us at{" "}
              <a href={PHONE.href} data-track-location="cost_page" className="text-link text-deep">
                {PHONE.display}
              </a>{" "}
              and we will talk it through. You can also read the{" "}
              <Link href="/faq" className="text-link text-deep">
                questions families ask
              </Link>
              .
            </p>
            <Todo q="Q27" className="mt-6 max-w-[65ch]">
              how families pay: private pay, long-term care insurance, VA benefits or others; when you bill (weekly, monthly) and how (card, check, bank
              transfer); any deposit.
            </Todo>
            <Todo q="Q21" className="mt-3 max-w-[65ch]">
              is the first consultation or in-home assessment free? The current contact page says &ldquo;free consultation&rdquo;.
            </Todo>
          </div>
        </section>

        <ClosingBlock />
      </main>
      <RequestCta afterId="after-intro" />
      <SiteFooter />
    </>
  );
}
