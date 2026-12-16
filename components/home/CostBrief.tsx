import Link from "next/link";
import { BrushUnderline } from "@/components/motion/Brand";
import { Todo } from "@/components/site/Todo";

/*
 * Cost, in brief. Only what /cost says (content-inventory P1.2, P2.4, P3.2, FAQ 4 and 6). A typical
 * rate is TODO(client) Q7. The key fact's underline and the facts follow the scroll (components/motion/ScrollMotion.tsx).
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
    <section id="cost" aria-labelledby="cost-title" className="section">
      <div className="wrap">
        <div className="panel panel-sand cost-brief">
          <h2 id="cost-title" className="display h2 text-deep">
            What care costs.
          </h2>
          <div>
            <ul className="rule-list text-ink" data-bm="rise">
              {FACTS.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
            <Todo q="Q7" className="mt-6 max-w-[60ch] text-ink">
              a typical hourly range or a starting rate we can publish.
            </Todo>
            <Link href="/cost" className="btn arrow-btn mt-8">
              See costs
              <span aria-hidden="true" className="arrow">
                &rarr;
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CostBrief;
