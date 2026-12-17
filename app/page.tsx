import type { Metadata } from "next";
import { CallBand } from "@/components/home/CallBand";
import { CostBrief } from "@/components/home/CostBrief";
import { Hero } from "@/components/home/Hero";
import { HomeFaq } from "@/components/home/HomeFaq";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Model } from "@/components/home/Model";
import { RequestCta } from "@/components/home/RequestCta";
import { Reviews } from "@/components/home/Reviews";
import { Services } from "@/components/home/Services";
import { ClosingBlock } from "@/components/site/ClosingBlock";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SkipSection } from "@/components/site/SkipSection";
import "./home-scroll.css";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/*
 * Home. The live caregiver has two moments (figure layer), driven by the scroll: the walk along the line
 * in How it works, and setting the button into the closing block's form (desktop). Everything else that
 * moves follows the scroll too (components/motion/ScrollMotion.tsx). Two moments pin, on wide screens
 * only, each with a "Skip this section" link before it (components/motion/pins.ts):
 * 1. hero: its own entrance; then (pinned, 86vh) the film hands over into a window beside the
 *    partnership headline (phones: the video, the copy and the cream curve separate)
 * 2. built on partnership: the trust facts, then the block settles, the embrace draws, the four points rise
 * 3. six ways to help: (pinned, 150vh) the six cards move left in one row, each tile's figures acting
 *    as it crosses the middle (phones: a swipe carousel)
 * 4. talk to a person: one line, the phone number
 * 5. how it works: the line draws with the caregiver walking it, the numbers and steps come in
 * 6. cost in brief: one sand band, a caregiver walking in along its top edge, brush underline
 * 7. questions families ask: under the band, rows rise
 * 8. let us help: the block widens, its content rises, then the caregiver sets the button
 * Every h1 and h2 rises line by line. Reviews (hidden until real ones exist) sit between 5 and 6. The
 * caregiver cards are on /caregivers.
 */
export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <SkipSection to="trust" scene="hero_handoff" />
        <Hero />
        <div id="after-hero" />
        <Model />
        <SkipSection to="call-us" scene="services_track" />
        <Services />
        <CallBand />
        <HowItWorks />
        <Reviews />
        {/* The cost band, then the questions under it. */}
        <div className="cost-faq">
          <CostBrief />
          <HomeFaq />
        </div>
        <ClosingBlock figure bleed />
      </main>
      <RequestCta afterId="after-hero" />
      <SiteFooter />
    </>
  );
}
