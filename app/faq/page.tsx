import type { Metadata } from "next";
import { RequestCta } from "@/components/home/RequestCta";
import { Faq } from "@/components/site/Faq";
import { JsonLd } from "@/components/site/JsonLd";
import { PageIntro } from "@/components/site/PageIntro";
import { ClosingBlock } from "@/components/site/ClosingBlock";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { ALL_FAQ, FAQ_GROUPS } from "@/lib/faq";
import { faqPage } from "@/lib/schema";
import { PHONE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Questions about in-home care",
  description: "Answers to the questions families ask CareMesa: getting started, choosing a caregiver, background checks, cost and changing care plans.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <PageIntro
          title={
            <>
              Ask us <em>anything.</em>
            </>
          }
        >
          <p>
            The questions families ask us most. If yours is not here, call{" "}
            <a href={PHONE.href} data-track-location="faq_page" className="text-link text-deep">
              {PHONE.display}
            </a>
            .
          </p>
        </PageIntro>
        <div id="after-intro" />
        {FAQ_GROUPS.map((g, i) => (
          <section key={g.title} aria-labelledby={`faq-${i}`} className="section">
            <div className="wrap split lg-4-8">
              <h2 id={`faq-${i}`} className="display h3 text-deep">
                {g.title}
              </h2>
              <Faq items={g.items} />
            </div>
          </section>
        ))}
        <ClosingBlock />
      </main>
      <RequestCta afterId="after-intro" />
      <SiteFooter />
      <JsonLd data={faqPage(ALL_FAQ)} />
    </>
  );
}
