import Link from "next/link";
import { BrushUnderline } from "@/components/motion/Brand";
import { StandOn } from "@/components/figure-layer/slots";
import { Todo } from "@/components/site/Todo";

/*
 * Cost, in brief. Only what /cost says (content-inventory P1.2, P2.4, P3.2, FAQ 4 and 6). A typical
 * rate is TODO(client) Q7. The key fact's underline and the facts follow the scroll (components/motion/ScrollMotion.tsx).
 *
 * One wide sand band across the content column (the owner's mockup "B, cost band on top"): the heading
 * with the See costs button beside it, the three facts under them in three columns, each under a green
 * rule. Narrow, the facts stack and the button comes after them (CSS grid areas; in the markup it is
 * last, after the facts, as before). A caregiver walks in along the band's top edge and stands near its
 * right end (figure job standOn); the section's tall top padding is their room.
 */
const FACTS = [
  <>
    Caregivers <BrushUnderline>set their own hourly rates.</BrushUnderline>
  </>,
  "Tell us your budget, and we introduce you to caregivers whose rates fit it.",
  "Care plans range from a few hours a week to support around the clock.",
];

export function CostBrief() {
  return (
    <section id="cost" aria-labelledby="cost-title" className="section cost-sec">
      <div className="wrap">
        <StandOn className="panel panel-sand cost-band">
          <h2 id="cost-title" className="display h2 text-deep cost-title">
            What care costs.
          </h2>
          <ul className="cost-facts text-ink" data-bm="rise">
            {FACTS.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
          <Todo q="Q7" className="cost-todo max-w-[60ch] text-ink">
            a typical hourly range or a starting rate we can publish.
          </Todo>
          <Link href="/cost" className="btn arrow-btn cost-btn">
            See costs
            <span aria-hidden="true" className="arrow">
              &rarr;
            </span>
          </Link>
        </StandOn>
      </div>
    </section>
  );
}

export default CostBrief;
