import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RequestCta } from "@/components/home/RequestCta";
import { PageIntro } from "@/components/site/PageIntro";
import { ClosingBlock } from "@/components/site/ClosingBlock";
import { ServiceGrid } from "@/components/site/ServiceGrid";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { ADDRESS, PHONE, SERVICE_AREA, TOWNS, townBySlug } from "@/lib/site";

/*
 * One short page per town on the old site's service-area list. There is nothing town-specific in
 * the inventory beyond the office being in San Marcos, so these stay short on purpose (Q5).
 */

export function generateStaticParams() {
  return TOWNS.map((t) => ({ town: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/areas/[town]">): Promise<Metadata> {
  const town = townBySlug((await params).town);
  if (!town) return {};
  return {
    title: `In-home care in ${town.name}, CA`,
    description: `CareMesa provides in-home care in ${town.name}: companionship, daily living support, dementia care, recovery care, live-in care and transportation. Call ${PHONE.display}.`,
    alternates: { canonical: `/areas/${town.slug}` },
  };
}

export default async function TownPage({ params }: PageProps<"/areas/[town]">) {
  const town = townBySlug((await params).town);
  if (!town) notFound();
  const home = town.name === ADDRESS.city;

  return (
    <>
      <SiteHeader />
      <main id="main">
        <PageIntro
          title={
            <>
              Care at home in <em>{town.name}.</em>
            </>
          }
        >
          {home ? (
            <p>
              CareMesa is based in {town.name}. Our office is at {ADDRESS.street}, and our caregivers help families here and across {SERVICE_AREA}.
            </p>
          ) : (
            <p>
              CareMesa caregivers help families in {town.name} and across {SERVICE_AREA}, from our office in {ADDRESS.city}. Every caregiver is background-checked, bonded and
              insured, and you can interview them before you choose.
            </p>
          )}
        </PageIntro>
        <div id="after-intro" />

        <section aria-labelledby="town-services" className="section">
          <div className="wrap">
            <h2 id="town-services" className="display h2 text-deep">
              Care in {town.name}
            </h2>
            <div className="mt-10">
              <ServiceGrid />
            </div>
            <p className="mt-8">
              <Link href="/areas" className="text-link text-deep">
                All the areas we serve
              </Link>
            </p>
          </div>
        </section>

        <ClosingBlock title={`Let us help in ${town.name}.`} />
      </main>
      <RequestCta afterId="after-intro" />
      <SiteFooter />
    </>
  );
}
