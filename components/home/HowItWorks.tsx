import Link from "next/link";
import { StepPath } from "@/components/figure-layer/slots";

/* From the current site's How it works and FAQ 6 (content-inventory P2.9, P3.8), rewritten. */
const STEPS = [
  { title: "Tell us what you need", text: "A short form or a phone call: the help, the days and times, and your budget." },
  { title: "Meet your caregiver", text: "We suggest caregivers who fit. You interview them and choose." },
  { title: "Care begins", text: "On your schedule. We review the plan with you as your needs change." },
] as const;

/**
 * How it works: the headline, the three steps and one link. At rest (no JavaScript, reduced motion,
 * paused) the steps are stacked, joined by a plain line through their numbers. With motion on, the
 * steps stand a little over a quarter of a screen apart, alternating right, left, right, and an S-curve path is drawn down
 * between them as the page scrolls, never past the middle of the screen, with the caregiver walking
 * its tip. At its end they open their arms in the logo's pose (figure job walkPath, figure-layer/).
 */
export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="section tint-green">
      <div className="wrap how">
        <h2 id="how-title" className="display h2 text-deep">
          How it works
        </h2>
        <StepPath className="steps-line">
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="step">
                <span className="step-badge" data-fig-badge aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3 className="t-h3 text-deep">{s.title}</h3>
                  <p className="mt-2 max-w-[34ch] text-ink">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </StepPath>
        <p className="how-more">
          <Link href="/caregivers#choose" className="text-link text-deep">
            See how matching works
          </Link>
        </p>
      </div>
    </section>
  );
}

export default HowItWorks;
