import type React from "react";
import Link from "next/link";
import { Todo } from "@/components/site/Todo";
import { TrustRow } from "./TrustStrip";

/*
 * Built on partnership: what is different about the model. Every point is from the current site
 * (content-inventory P3.2, P5.4, P5.5, FAQ 3, 4, 5, 6 and the How it works step "Caregiver Match").
 * How CareMesa's own fee relates to the caregiver's rate is not stated anywhere: Q6.
 *
 * The headline and its line open the section on the cream. On wide screens with motion on, they are
 * the hero hand-off's other half: they rise in on the left while the film settles into the window
 * slot beside them (components/motion/pins.ts). Without that, the slot is not shown and this is a
 * plain section top. The trust facts sit directly under it, then the four points.
 *
 * No people here. The four points are cards: a 2 x 2 grid at rest (no JavaScript, reduced motion,
 * paused); with motion on they stack as the page scrolls, each settling just below the one before
 * (components/motion/stack.ts). Not pinned: the stack adds no scroll of its own.
 */
const POINTS = [
  {
    title: "Caregivers are our employees",
    text: "Many agencies use contractors. CareMesa employs its caregivers directly, and each one is bonded and insured.",
  },
  {
    title: "We match on more than skills",
    text: "You tell us your schedule and budget. We suggest caregivers whose skills, personality and rates fit your family.",
  },
  {
    title: "Caregivers set their own hours and rates",
    text: "We think happier caregivers give better care, so each caregiver chooses when they work and what they charge.",
  },
  {
    title: "You interview and choose",
    text: "Meet the caregivers we suggest before you decide. Once you choose, we handle the paperwork.",
  },
] as const;

function Point({ p, i }: { p: (typeof POINTS)[number]; i: number }) {
  return (
    <li className="point-card" style={{ "--i": i } as React.CSSProperties}>
      <h3 className="t-h3 text-deep">{p.title}</h3>
      <p className="mt-2 max-w-[44ch] text-ink">{p.text}</p>
    </li>
  );
}

export function Model() {
  return (
    <section id="how-caremesa-works" aria-labelledby="model-title" className="section">
      <div className="wrap handoff-intro">
        <div className="top handoff-text" data-handoff-text="">
          <h2 id="model-title" className="display h2 text-deep">
            Built on partnership.
          </h2>
          <p className="text-deep">At CareMesa, families and caregivers both get a say.</p>
        </div>
        {/* Where the hero's film comes to rest in the hand-off. Decorative, and only shown for it. */}
        <div className="handoff-slot" aria-hidden="true" />
      </div>
      <div className="wrap partners-trust">
        <TrustRow headingLevel={3} />
      </div>
      <div className="wrap">
        <div className="panel panel-sand">
          <ul className="partners" data-stack="">
            {POINTS.map((p, i) => (
              <Point key={p.title} p={p} i={i} />
            ))}
          </ul>
          <p className="mt-10 max-w-[65ch] text-ink">
            Every CareMesa caregiver has passed a background check and a TB test, and keeps training while they work with us.{" "}
            <Link href="/caregivers" className="text-link text-deep">
              How we choose caregivers
            </Link>
          </p>
          <Todo q="Q6" className="mt-8 max-w-[65ch] text-ink">
            how CareMesa&rsquo;s own fee relates to the rate a caregiver sets, in one plain sentence for families.
          </Todo>
        </div>
      </div>
    </section>
  );
}

export default Model;
