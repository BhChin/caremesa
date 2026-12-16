import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ServiceTile } from "@/components/figure/tiles";
import { RequestCta } from "@/components/home/RequestCta";
import { Faq } from "@/components/site/Faq";
import { JsonLd } from "@/components/site/JsonLd";
import { ClosingBlock } from "@/components/site/ClosingBlock";
import { ResponsePromise } from "@/components/site/ResponsePromise";
import { ServiceGrid } from "@/components/site/ServiceGrid";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Todo } from "@/components/site/Todo";
import { faqPage, serviceSchema } from "@/lib/schema";
import { SERVICE_CONTENT } from "@/lib/services";
import { IS_PROD, PHONE, SERVICES, serviceBySlug, serviceHref } from "@/lib/site";

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const service = serviceBySlug((await params).slug);
  if (!service) return {};
  const c = SERVICE_CONTENT[service.id];
  return {
    title: service.id === "transportation" ? "Senior transportation in San Diego County" : `${c.title} at home in San Diego County`,
    description: c.description,
    alternates: { canonical: serviceHref(service) },
  };
}

/*
 * A service page. Its header illustration is static. One live figure moment, on desktop: the caregiver
 * sets the button into the closing block's form.
 */
export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const service = serviceBySlug((await params).slug);
  if (!service) notFound();
  const c = SERVICE_CONTENT[service.id];
  const path = serviceHref(service);

  return (
    <>
      <SiteHeader />
      <main id="main">
        <section aria-labelledby="service-title" className="pt-[calc(var(--header-space)+clamp(24px,5vw,64px))]">
          <div className="wrap split md-7-5 items-center">
            <div>
              <h1 id="service-title" className="display h1 text-deep">
                {c.h1[0]} <em>{c.h1[1]}</em>
              </h1>
              <p className="lede mt-6">{c.intro}</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Link href={`/request?services=${service.id}`} className="btn">
                  Request {service.name.toLowerCase()}
                </Link>
                <a href={PHONE.href} data-track-location="service_page" className="inline-flex min-h-11 items-center gap-1.5 text-deep">
                  or call <span className="text-link">{PHONE.display}</span>
                </a>
              </div>
              <ResponsePromise className="mt-3" />
            </div>
            <div className="card">
              <ServiceTile id={service.id} className="block aspect-[4/2.7] w-full" />
            </div>
          </div>
        </section>
        <div id="after-intro" />

        <section aria-label={`About ${service.name.toLowerCase()}`} className="section">
          <div className="wrap split md-6-6 gap-y-6">
            <div className="card p-[clamp(24px,3vw,40px)]">
              <h2 className="display h3 text-deep">What&rsquo;s included</h2>
              <List items={c.included} />
            </div>
            <div className="card p-[clamp(24px,3vw,40px)]">
              <h2 className="display h3 text-deep">Who it&rsquo;s for</h2>
              <List items={c.whoFor} />
            </div>
          </div>
          {/* Nothing to say yet (Q16): in production the heading is left out rather than shown empty. */}
          {!IS_PROD && (
            <div className="wrap mt-14">
              <h2 className="display h3 text-deep">How a visit goes</h2>
              <Todo q="Q16" className="mt-5 max-w-[65ch]">
                {c.visitTodo}
              </Todo>
            </div>
          )}
        </section>

        <section aria-labelledby="faq-title" className="section">
          <div className="wrap split lg-4-8">
            <div>
              <h2 id="faq-title" className="display h2 text-deep">
                Questions about {service.name.toLowerCase()}
              </h2>
              <p className="mt-5">
                <Link href="/faq" className="text-link text-deep">
                  More questions families ask
                </Link>
              </p>
            </div>
            <Faq items={c.faq} />
          </div>
        </section>

        <section aria-labelledby="more-title" className="section">
          <div className="wrap">
            <div className="top">
              <h2 id="more-title" className="display h2 text-deep">
                Other ways we help
              </h2>
            </div>
            <ServiceGrid exclude={service.id} />
          </div>
        </section>

        <ClosingBlock figure service={service.id} title={`Let us help with ${service.name.toLowerCase()}.`} />
      </main>
      <RequestCta afterId="after-intro" />
      <SiteFooter />
      <JsonLd data={faqPage(c.faq)} />
      <JsonLd data={serviceSchema(c.title, c.description, path)} />
    </>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="rule-list mt-4">
      {items.map((i) => (
        <li key={i}>{i}</li>
      ))}
    </ul>
  );
}
