import type { Metadata } from "next";
import Link from "next/link";
import { RequestCta } from "@/components/home/RequestCta";
import { PageIntro } from "@/components/site/PageIntro";
import { ClosingBlock } from "@/components/site/ClosingBlock";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Todo } from "@/components/site/Todo";
import { ADDRESS, PHONE, SERVICE_AREA, TOWNS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Areas we serve in San Diego County",
  description: `CareMesa provides in-home care across ${SERVICE_AREA} from our office in ${ADDRESS.city}: ${TOWNS.map((t) => t.name).join(", ")}.`,
  alternates: { canonical: "/areas" },
};

/* The 18 towns on the current site's "Serving San Diego County" band (content-inventory S4). */
export default function AreasPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <PageIntro
          title={
            <>
              Care across San Diego <em>County.</em>
            </>
          }
        >
          <p>
            Our office is in {ADDRESS.city}, and our caregivers help families in these towns. Not sure if we cover your area? Call{" "}
            <a href={PHONE.href} data-track-location="areas_page" className="text-link text-deep">
              {PHONE.display}
            </a>
            .
          </p>
        </PageIntro>
        <div id="after-intro" />
        <section aria-labelledby="towns-title" className="section">
          <div className="wrap">
            <h2 id="towns-title" className="display h2 text-deep">
              Towns we visit.
            </h2>
            <ul className="mt-10 grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
              {TOWNS.map((t) => (
                <li key={t.slug} className="border-b border-deep/15">
                  <Link href={`/areas/${t.slug}`} className="flex min-h-14 items-center justify-between gap-4 text-[20px] font-semibold text-deep hover:underline">
                    {t.name}
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Todo q="Q5" className="mt-8 max-w-[65ch]">
              confirm every town is actively served today, and any to add or drop.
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
