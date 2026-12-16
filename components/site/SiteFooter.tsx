import Link from "next/link";
import { ScrollMotion } from "@/components/motion/ScrollMotion";
import { Logo } from "@/components/brand/Logo";
import {
  ADDRESS,
  EMAIL,
  FOOTER_LINKS,
  HOURS,
  LEGAL_NAME,
  LICENSE,
  MAP_URL,
  PHONE,
  SERVICES,
  SERVICE_AREA,
  SOCIAL,
  FOOTER_TOWNS,
  serviceHref,
} from "@/lib/site";
import { CookieSettingsButton } from "./CookieBanner";
import { MotionToggle } from "./MotionToggle";

const link = "underline-offset-4 hover:underline";
const heading = "mb-3 text-[18px] font-semibold text-deep";

export function SiteFooter() {
  return (
    <footer id="contact" className="border-t border-deep/15 pt-6 pb-32 text-ink md:pb-10">
      {/* Last on every page, so it starts once the page it styles has hydrated. */}
      <ScrollMotion />
      <div className="wrap">
        <MotionToggle className="mb-6 font-medium" />
        <div className="footer-grid">
          <div>
            <Link href="/" aria-label="CareMesa home" className="inline-block rounded-sm">
              <Logo title="CareMesa" className="w-[150px]" />
            </Link>
            <p className="mt-4 max-w-[34ch] leading-relaxed">In-home care from San Marcos, for families across {SERVICE_AREA}.</p>
            <p className="mt-4 text-[18px] leading-relaxed">
              <a href={PHONE.href} data-track-location="footer" className={`text-xl font-semibold ${link}`}>
                {PHONE.display}
              </a>
              <br />
              <a href={`mailto:${EMAIL}`} className={link}>
                {EMAIL}
              </a>
            </p>
            <address className="mt-4 text-[18px] leading-relaxed not-italic">
              <a href={MAP_URL} className={link}>
                {ADDRESS.street}
                <br />
                {ADDRESS.city}, {ADDRESS.region} {ADDRESS.zip}
              </a>
            </address>
            <dl className="mt-4 text-[18px] leading-relaxed">
              {HOURS.map((h) => (
                <div key={h.days}>
                  <dt className="inline">{h.days}: </dt>
                  <dd className="inline">{h.time}</dd>
                </div>
              ))}
            </dl>
          </div>

          <nav aria-labelledby="footer-services">
            <h2 id="footer-services" className={heading}>
              Services
            </h2>
            <ul className="space-y-1 text-[18px] leading-relaxed">
              {SERVICES.map((s) => (
                <li key={s.id}>
                  <Link href={serviceHref(s)} className={link}>
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-towns">
            <h2 id="footer-towns" className={heading}>
              Where we care
            </h2>
            <ul className="space-y-1 text-[18px] leading-relaxed">
              {FOOTER_TOWNS.map((t) => (
                <li key={t.slug}>
                  <Link href={`/areas/${t.slug}`} className={link}>
                    {t.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/areas" className={`${link} font-semibold`}>
                  All areas we serve
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-labelledby="footer-site">
            <h2 id="footer-site" className={heading}>
              CareMesa
            </h2>
            <ul className="columns-2 gap-6 space-y-1 text-[18px] leading-relaxed *:break-inside-avoid">
              {FOOTER_LINKS.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className={link}>
                    {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <CookieSettingsButton className={`text-left ${link}`} />
              </li>
            </ul>
            <ul className="mt-6 flex gap-4 text-[18px]">
              {SOCIAL.map((s) => (
                <li key={s.href}>
                  <a href={s.href} className={`font-semibold ${link}`}>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-10 flex flex-wrap justify-between gap-4 border-t border-deep/15 pt-6 text-[16px] text-muted">
          <p>&copy; {LEGAL_NAME}</p>
          <p>
            {LICENSE.label} #{LICENSE.number}
          </p>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
