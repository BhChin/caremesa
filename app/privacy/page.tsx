import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageIntro } from "@/components/site/PageIntro";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Todo } from "@/components/site/Todo";
import { PRIVACY_POLICY } from "@/lib/privacy-text";
import { ADDRESS, EMAIL, LEGAL_NAME, PHONE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy and cookies",
  description: "How CareMesa handles information collected through caremesa.com, the cookies the site uses, and how to ask about your data.",
  alternates: { canonical: "/privacy" },
};

const URL_RE = /(https?:\/\/[^\s]+)/g;

/** Bare URLs in the policy text become links; everything else stays as written. */
function linkify(text: string): ReactNode[] {
  return text.split(URL_RE).map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <a key={i} href={part} className="break-all underline underline-offset-4">
        {part}
      </a>
    ) : (
      part
    ),
  );
}

const h2 = "display h3";

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="text-deep">
        <PageIntro
          title={
            <>
              Privacy and <em>cookies.</em>
            </>
          }
        />
        <div className="wrap section section-last">
          <div className="max-w-[65ch] space-y-14 text-ink">
            <Todo q="Q24">
              the policy below is the client&rsquo;s current text, carried over word for word. It describes advertising cookies this site does not use
              and does not cover the request and application forms. It needs review before launch.
            </Todo>

            <section aria-labelledby="policy-title">
              <h2 id="policy-title" className={`${h2} text-deep`}>
                Privacy policy
              </h2>
              {PRIVACY_POLICY.map((s, i) => (
                <div key={i} className="mt-8">
                  {s.heading && <h3 className="text-xl font-semibold text-deep">{s.heading}</h3>}
                  {s.paragraphs.map((p, j) => (
                    <p key={j} className="mt-3">
                      {linkify(p)}
                    </p>
                  ))}
                </div>
              ))}
            </section>

            <section id="cookies" aria-labelledby="cookies-title" className="scroll-mt-6">
              <h2 id="cookies-title" className={`${h2} text-deep`}>
                Cookies on this site
              </h2>
              <p className="mt-6">
                When you first visit, a banner asks whether you accept non-essential cookies. Until you choose Accept, only essential storage is used.
                You can change your choice at any time with the Cookie settings link at the bottom of every page.
              </p>
              <h3 className="mt-8 text-xl font-semibold text-deep">Essential</h3>
              <ul className="mt-3 list-disc space-y-2 pl-6">
                <li>
                  <code>cm_consent</code>: remembers your cookie choice. Stored in your browser until you clear it.
                </li>
                <li>
                  <code>caremesa_loaded</code>: remembers that you have seen the opening animation, so it is skipped for the rest of your visit.
                  Cleared when you close the tab.
                </li>
                <li>
                  <code>cm_motion</code>: remembers that you pressed Pause animations, so the site stays still on your next visit. Stored in your
                  browser until you press Play animations or clear it.
                </li>
              </ul>
              <h3 className="mt-8 text-xl font-semibold text-deep">Analytics</h3>
              <p className="mt-3">None at the moment. If we add analytics, it will only load after you choose Accept, and this list will name it.</p>
            </section>

            <section id="your-rights" aria-labelledby="rights-title" className="scroll-mt-6">
              <h2 id="rights-title" className={`${h2} text-deep`}>
                Your information
              </h2>
              <p className="mt-6">
                You can ask what information we hold about you, ask us to correct or delete it, ask for a copy, or object to how we use it. California
                residents can also ask us not to sell or share their personal information. To make a request, contact us:
              </p>
              <address className="mt-4 not-italic">
                {LEGAL_NAME}
                <br />
                {ADDRESS.street}, {ADDRESS.city}, {ADDRESS.region} {ADDRESS.zip}
                <br />
                <a href={`mailto:${EMAIL}`} className="text-link text-deep">
                  {EMAIL}
                </a>
                <br />
                <a href={PHONE.href} data-track-location="privacy" className="text-link text-deep">
                  {PHONE.display}
                </a>
              </address>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
