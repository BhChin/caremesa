import type { Metadata } from "next";
import { PageIntro } from "@/components/site/PageIntro";
import { ResponsePromise } from "@/components/site/ResponsePromise";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { ThanksServiceLink } from "@/components/site/ThanksServiceLink";
import { PHONE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Request received",
  description: "Thank you for your request. Here is what happens next.",
  robots: { index: false },
};

/* What happens next, from the old FAQ "How do I get started" (content-inventory P3.8), rewritten. */
const NEXT = [
  {
    title: "We call you",
    text: "We get in touch to talk through the care you need, your schedule and your budget.",
  },
  {
    title: "You meet caregivers",
    text: "We suggest caregivers who fit, and you interview them before you decide.",
  },
  {
    title: "Care begins",
    text: "Once you choose, we take care of the paperwork and care starts on your schedule.",
  },
] as const;

export default function ThanksPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <PageIntro
          title={
            <>
              Thank <em>you.</em>
            </>
          }
        >
          <p>We have your request. Here is what happens next.</p>
          <ResponsePromise />
        </PageIntro>
        <section aria-labelledby="next-title" className="section">
          <div className="wrap">
            <div className="panel panel-deep on-dark">
              <h2 id="next-title" className="display h2">
                What happens next
              </h2>
              <ol className="mt-10 grid gap-8 md:grid-cols-3">
                {NEXT.map((n, i) => (
                  <li key={n.title} className="flex gap-4">
                    <span className="display text-[40px] text-peach" aria-hidden="true">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="t-h3">{n.title}</h3>
                      <p className="mt-1 max-w-[36ch]">{n.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
        <section aria-label="Questions" className="section section-last text-ink">
          <div className="wrap">
            <p className="lede">
              Questions in the meantime? Call us at{" "}
              <a href={PHONE.href} data-track-location="thanks" className="text-link text-deep">
                {PHONE.display}
              </a>
              .
            </p>
            <p className="mt-4">
              <ThanksServiceLink />
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
