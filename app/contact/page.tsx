import type { Metadata } from "next";
import { RequestCta } from "@/components/home/RequestCta";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageIntro } from "@/components/site/PageIntro";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Todo } from "@/components/site/Todo";
import { ADDRESS, EMAIL, HOURS, MAP_URL, PHONE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact CareMesa",
  description: `Call CareMesa at ${PHONE.display}, email ${EMAIL} or visit us at ${ADDRESS.street}, ${ADDRESS.city}, CA. Office hours Monday to Friday, 9 am to 5 pm.`,
  alternates: { canonical: "/contact" },
};

const link = "text-link text-deep";

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <PageIntro
          title={
            <>
              Talk to <em>us.</em>
            </>
          }
        >
          <p>Call, email or send a message. If you are looking for care, the request form is the quickest way to tell us what you need.</p>
        </PageIntro>
        <div id="after-intro" />

        <section aria-label="Contact details and form" className="section section-last text-deep">
          <div className="wrap">
            <div className="split lg-5-7">
              <div className="space-y-8 text-ink">
                <div>
                  <h2 className="mb-1 t-h3 text-deep">Phone</h2>
                  <a href={PHONE.href} data-track-location="contact_page" className={`text-2xl ${link}`}>
                    {PHONE.display}
                  </a>
                </div>
                <div>
                  <h2 className="mb-1 t-h3 text-deep">Email</h2>
                  <a href={`mailto:${EMAIL}`} className={link}>
                    {EMAIL}
                  </a>
                </div>
                <div>
                  <h2 className="mb-1 t-h3 text-deep">Office</h2>
                  <address className="not-italic">
                    {ADDRESS.street}
                    <br />
                    {ADDRESS.city}, {ADDRESS.region} {ADDRESS.zip}
                  </address>
                  <a href={MAP_URL} className={`mt-2 inline-block ${link}`}>
                    Open in Google Maps
                  </a>
                </div>
                <div>
                  <h2 className="mb-1 t-h3 text-deep">Office hours</h2>
                  <dl>
                    {HOURS.map((h) => (
                      <div key={h.days}>
                        <dt className="inline">{h.days}: </dt>
                        <dd className="inline">{h.time}</dd>
                      </div>
                    ))}
                  </dl>
                  <Todo q="Q3" className="mt-4">
                    the old site says &ldquo;Call us 24/7&rdquo; but lists weekday office hours. Is the phone answered outside these hours?
                  </Todo>
                </div>
              </div>
              <div>
                <h2 className="display h3">Send a message</h2>
                <div className="mt-6">
                  <ContactForm />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <RequestCta afterId="after-intro" />
      <SiteFooter />
    </>
  );
}
