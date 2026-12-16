import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { PHONE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

const LINKS = [
  ["/#services", "Our services"],
  ["/caregivers", "How we choose caregivers"],
  ["/cost", "What care costs"],
  ["/request", "Request care"],
] as const;

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="pt-[calc(var(--header-space)+clamp(48px,8vh,96px))] pb-[clamp(48px,8vh,96px)] text-deep">
        <div className="wrap split md-7-5">
          <div>
            <h1 className="display h1">
              Nothing <em>here.</em>
            </h1>
            <p className="lede mt-6 text-ink">
              We could not find that page. It has moved or never existed. The home page has everything, or call us on{" "}
              <a href={PHONE.href} data-track-location="not_found" className="text-link text-deep">
                {PHONE.display}
              </a>
              .
            </p>
            <Link href="/" className="btn mt-8">
              Back to the home page
            </Link>
          </div>
          <nav aria-label="Popular pages">
            <ul className="rule-list font-semibold">
              {LINKS.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
