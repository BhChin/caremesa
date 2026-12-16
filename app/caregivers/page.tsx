import type { Metadata } from "next";
import Link from "next/link";
import { Caregivers } from "@/components/home/Caregivers";
import { RequestCta } from "@/components/home/RequestCta";
import { PageIntro } from "@/components/site/PageIntro";
import { ClosingBlock } from "@/components/site/ClosingBlock";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Todo } from "@/components/site/Todo";

export const metadata: Metadata = {
  title: "How we choose and check caregivers",
  description:
    "Every CareMesa caregiver is an employee, passes a criminal background check and a TB test, and is bonded and insured. You interview caregivers and choose.",
  alternates: { canonical: "/caregivers" },
};

/*
 * How caregivers are vetted. From the current careers page (P5.4, P5.7), about page (P3.2) and FAQ
 * (2, 3, 9, 10). Training details and the check process are TODO(client): Q18, Q28.
 */
const CHECKS = [
  ["A criminal background check", "Every caregiver passes a full criminal background check before they work with a client."],
  ["A TB test", "Caregivers pass a tuberculosis test."],
  ["The right to work", "Every caregiver is eligible to work in the United States."],
  ["Clear communication", "Caregivers read, write and speak English well enough to communicate clearly with you and our team."],
  ["Experience and heart", "Caregiving experience and certifications such as CNA or CHHA count, along with good references. What matters most is a real commitment to caring well."],
  ["A safe driver, for rides", "Caregivers who drive clients have a valid license, current registration and the right insurance."],
] as const;

export default function CaregiversPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <PageIntro
          title={
            <>
              Who comes to your <em>door.</em>
            </>
          }
        >
          <p>
            Every CareMesa caregiver is our employee, not a contractor. Each one is checked before they start, bonded and insured, and keeps
            training while they work with us.
          </p>
        </PageIntro>
        <div id="after-intro" />

        <Caregivers />

        <section aria-labelledby="checks-title" className="section">
          <div className="wrap">
            <div className="panel panel-deep on-dark">
              <h2 id="checks-title" className="display h2">
                Before anyone starts
              </h2>
              <ul className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
                {CHECKS.map(([t, d]) => (
                  <li key={t} className="max-w-[46ch]">
                    <h3 className="t-h3">{t}</h3>
                    <p className="mt-2">{d}</p>
                  </li>
                ))}
              </ul>
              <Todo q="Q28" className="mt-10 max-w-[65ch]">
                which background check you use (Live Scan through the Home Care Services registry?), and whether it is repeated.
              </Todo>
            </div>
          </div>
        </section>

        <section aria-labelledby="covered-title" className="section">
          <div className="wrap grid gap-10 md:grid-cols-2">
            <div>
              <h2 id="covered-title" className="display h2 text-deep">
                Employed, bonded and insured
              </h2>
            </div>
            <div className="prose-c">
              <p>
                Many home care agencies work with contractors. CareMesa employs its caregivers directly, and every one is bonded and insured. That
                protects your family and the caregiver.
              </p>
              <p>
                Caregivers keep training while they work with us. Those who support clients living with dementia are trained in dementia care.
              </p>
              <Todo q="Q18">which training caregivers receive, how often, and which dementia care course or certificate.</Todo>
            </div>
          </div>
        </section>

        <section id="choose" aria-labelledby="choose-title" className="section">
          <div className="wrap grid gap-10 md:grid-cols-2">
            <div>
              <h2 id="choose-title" className="display h2 text-deep">
                Then you choose.
              </h2>
            </div>
            <div className="prose-c">
              <p>
                We suggest caregivers whose skills, personality and rates fit your family. You interview them before you decide, and once you choose,
                we handle the paperwork.
              </p>
              <p>
                If your caregiver is ever unavailable, we arrange a qualified replacement so care continues.{" "}
                <Link href="/faq" className="text-link text-deep">
                  More questions
                </Link>
              </p>
              <p>
                Are you a caregiver?{" "}
                <Link href="/caregivers/join" className="text-link text-deep">
                  Work with CareMesa
                </Link>
              </p>
            </div>
          </div>
        </section>

        <ClosingBlock />
      </main>
      <RequestCta afterId="after-intro" />
      <SiteFooter />
    </>
  );
}
