import type { Metadata } from "next";
import { RequestFlow } from "@/components/request/RequestFlow";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { HOURS, PHONE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Request care",
  description: "Tell CareMesa what kind of in-home care you need and when, in three short steps. We will get back to you to talk it through.",
  alternates: { canonical: "/request" },
};

/* Figure job: a small caregiver walks along the progress bar from step to step. */
export default function RequestPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="bg-cream text-deep">
        <div className="wrap split lg-4-8 gap-y-0 pt-[calc(var(--header-space)+24px)] pb-16">
          <div className="request-intro">
            <h1 className="display h1 text-deep lg:text-[length:var(--t-h2)]">
              Let&rsquo;s <em>talk.</em>
            </h1>
            <p className="lede mt-5 text-ink">Request care in three quick steps. Then we get in touch to talk it through.</p>
            <p className="mt-6 hidden text-ink lg:block">
              Rather talk now? Call{" "}
              <a href={PHONE.href} data-track-location="request_page" className="text-link text-deep">
                {PHONE.display}
              </a>
              <br />
              {HOURS[0].days}, {HOURS[0].time}.
            </p>
          </div>
          <RequestFlow />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
