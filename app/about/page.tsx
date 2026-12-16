import type { Metadata } from "next";
import Link from "next/link";
import { RequestCta } from "@/components/home/RequestCta";
import { PageIntro } from "@/components/site/PageIntro";
import { ClosingBlock } from "@/components/site/ClosingBlock";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Todo } from "@/components/site/Todo";
import { ADDRESS, LICENSE, SERVICE_AREA } from "@/lib/site";

export const metadata: Metadata = {
  title: "About CareMesa",
  description:
    "CareMesa is a locally owned in-home care provider in San Marcos, CA. We employ our caregivers directly and let clients and caregivers shape care together.",
  alternates: { canonical: "/about" },
};

/*
 * About: the people behind CareMesa. From the current about page (content-inventory P3.2 to P3.5),
 * rewritten. The founding story and the team are not on the current site: Q23.
 */
export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <PageIntro
          title={
            <>
              Care is a <em>partnership.</em>
            </>
          }
        >
          <p>
            CareMesa is a locally owned and operated home care provider based in {ADDRESS.city}, serving families across {SERVICE_AREA}. We bring
            clients and caregivers together and give both a real say in how care fits their lives.
          </p>
        </PageIntro>
        <div id="after-intro" />

        <section aria-labelledby="people-title" className="section">
          <div className="wrap grid gap-10 md:grid-cols-2">
            <h2 id="people-title" className="display h2 text-deep">
              The people behind it
            </h2>
            <div className="prose-c">
              <p>
                Our office is in {ADDRESS.city}. Being local means we care about the community our clients and caregivers share, not only the visits
                on the schedule.
              </p>
              <Todo q="Q23">
                a short founding story: who started CareMesa, when and why, and the people families will speak to (names, roles and photos, with
                consent).
              </Todo>
            </div>
          </div>
        </section>

        <section aria-labelledby="different-title" className="section">
          <div className="wrap">
            <div className="panel panel-deep on-dark">
              <h2 id="different-title" className="display h2">
                What makes us different.
              </h2>
              <div className="mt-10 grid gap-10 md:grid-cols-2">
                <div className="max-w-[48ch]">
                  <h3 className="t-h3">We employ our caregivers</h3>
                  <p className="mt-2">
                    Many home care agencies use contractors. CareMesa employs its caregivers directly, and every one is background-checked, bonded and
                    insured. That gives families and caregivers the same peace of mind.
                  </p>
                </div>
                <div className="max-w-[48ch]">
                  <h3 className="t-h3">Both sides shape the care</h3>
                  <p className="mt-2">
                    Caregivers choose their hours and set their rates. Families interview caregivers and choose the one who fits their needs, values and
                    budget. We think happier caregivers give better care.
                  </p>
                  <Todo q="Q6" className="mt-4">
                    confirm in one sentence how rates work between families, caregivers and CareMesa.
                  </Todo>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="aim-title" className="section">
          <div className="wrap grid gap-10 md:grid-cols-2">
            <h2 id="aim-title" className="display h2 text-deep">
              What we aim for.
            </h2>
            <div className="prose-c">
              <p>
                Care that feels personal, reliable and kind, so the people we serve can live safely, comfortably and with dignity at home. Care built
                around each person&rsquo;s schedule and needs, and work that is fair and fulfilling for the caregivers who give it.
              </p>
              <p>
                Licensed: {LICENSE.label} #{LICENSE.number}.{" "}
                <Link href="/#services" className="text-link text-deep">
                  See our services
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
