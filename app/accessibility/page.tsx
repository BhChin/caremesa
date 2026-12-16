import type { Metadata } from "next";
import { MotionToggle } from "@/components/site/MotionToggle";
import { PageIntro } from "@/components/site/PageIntro";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Todo } from "@/components/site/Todo";
import { EMAIL, HOURS, PHONE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Accessibility",
  description: `How caremesa.com is built to be easy to use, and how to get help. Call ${PHONE.display} if anything on the site is hard to use.`,
  alternates: { canonical: "/accessibility" },
};

const REVIEWED = "December 14, 2026";

export default function AccessibilityPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <PageIntro
          title={
            <>
              A site for <em>everyone.</em>
            </>
          }
        >
          <p>
            Many of the people who use this site are older adults and their families. We want every part of it to be easy to read and easy to use,
            with any device and any assistive technology.
          </p>
        </PageIntro>

        <div className="wrap section section-last">
          <div className="prose-c">
            <section aria-labelledby="help-title" className="card px-[clamp(24px,4vw,44px)] py-8">
              <h2 id="help-title" className="display h3 text-deep">
                Need help now?
              </h2>
              <p className="mt-4">
                If anything on this site is hard to use, call us at{" "}
                <a href={PHONE.href} data-track-location="accessibility" className="text-link text-deep">
                  {PHONE.display}
                </a>
                . We can take your request for care over the phone and answer your questions. You can also email{" "}
                <a href={`mailto:${EMAIL}`} className="text-link text-deep">
                  {EMAIL}
                </a>
                .
              </p>
              <p className="mt-3">
                Office hours: {HOURS.map((h) => `${h.days}, ${h.time.toLowerCase()}`).join("; ")}.
              </p>
            </section>

            <h2 className="display h3 mt-14 text-deep">Our goal</h2>
            <p>We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.1 at level AA.</p>

            <h2 className="display h3 mt-14 text-deep">What we have done</h2>
            <ul className="rule-list">
              <li>Body text is at least 18 pixels, with good line spacing and short lines.</li>
              <li>Text and buttons meet the contrast levels in WCAG 2.1 AA.</li>
              <li>Everything works with a keyboard, with a clear outline around whatever has focus, and a link to skip straight to the content.</li>
              <li>Pages work when zoomed to 200% and on screens 320 pixels wide, without scrolling sideways.</li>
              <li>Forms have visible labels, and errors are explained in words next to the field.</li>
              <li>
                A small drawn caregiver sometimes helps out on the page. It is decoration only: nothing depends on it, and it never moves anything
                you are using.
              </li>
              <li>
                You can stop all animation with the Pause animations button below. It is also at the start of the footer on every page, and the
                second stop with the Tab key, right after Skip to content. If your device is set to reduce motion, animation is off already.
              </li>
            </ul>
            <MotionToggle className="mt-2 font-semibold text-deep" />

            <h2 className="display h3 mt-14 text-deep">Known limits</h2>
            <ul className="rule-list">
              <li>We test with automated tools and by hand with a keyboard. We are still testing with more screen readers and devices.</li>
              <li>Some links lead to other websites, such as Google Maps, Facebook and Instagram, which we do not control.</li>
            </ul>

            <h2 className="display h3 mt-14 text-deep">Tell us</h2>
            <p>
              If something does not work for you, please tell us by phone or email, so we can help and put it right.
            </p>
            <p className="text-muted">Last reviewed {REVIEWED}.</p>
            <Todo q="Q29">confirm who answers accessibility questions, and that this statement can be published in your name.</Todo>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
