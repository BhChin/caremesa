import type { Metadata } from "next";
import { Preloader } from "@/components/brand/Preloader";
import { SKIP_SCRIPT } from "@/components/brand/preloader-store";
import { PreloaderReplay } from "@/components/dev/PreloaderReplay";
import { FigureLayer } from "@/components/figure-layer/FigureLayer";
import { RouteWipe } from "@/components/motion/RouteWipe";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Analytics } from "@/components/site/Analytics";
import { CONSENT_SCRIPT, CookieBanner } from "@/components/site/CookieBanner";
import { JsonLd } from "@/components/site/JsonLd";
import { FocusClear } from "@/components/site/FocusClear";
import { MotionToggle } from "@/components/site/MotionToggle";
import { MOTION_CSS } from "@/lib/motion";
import { STILL_SCRIPT } from "@/lib/motion-script";
import { localBusiness } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";
import { FONT_VARIABLES } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "CareMesa | In-home care in San Diego County",
    template: "%s | CareMesa",
  },
  description:
    "CareMesa provides in-home care from San Marcos, CA, serving families across San Diego County: companionship, daily living support, dementia care, recovery care, live-in care and transportation.",
  openGraph: { type: "website", siteName: "CareMesa", locale: "en_US" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The inline scripts may add `cm-skip` and `cm-still` to <html> before hydration.
    <html lang="en" className={`${FONT_VARIABLES} antialiased`} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: MOTION_CSS }} />
        <script dangerouslySetInnerHTML={{ __html: SKIP_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: STILL_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: CONSENT_SCRIPT }} />
        <noscript>
          <style>{`.cm-preloader{display:none!important}.site-header .cm-logo{visibility:visible!important}[data-enter]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="min-h-dvh bg-cream font-sans text-ink">
        {/* First focusable element on every page. Every page's <main> has id="main". */}
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {/* Second, and like it seen only with keyboard focus. Also at the start of the footer and on /accessibility. */}
        <MotionToggle className="skip-link" />
        <Preloader />
        <SmoothScroll />
        <RouteWipe />
        {children}
        {/* The caregiver lives here, above the page and below the header. Decorative only. */}
        <FigureLayer />
        <CookieBanner />
        <FocusClear />
        <Analytics />
        <JsonLd data={localBusiness()} />
        {process.env.NODE_ENV !== "production" && <PreloaderReplay />}
      </body>
    </html>
  );
}
