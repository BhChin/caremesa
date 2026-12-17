import Link from "next/link";
import { Todo } from "@/components/site/Todo";
import { TrustRow } from "./TrustStrip";

/*
 * Partnership ("Families and caregivers both get a say."): what is different about the model. Every point is from the current site
 * (content-inventory P3.2, P5.4, P5.5, FAQ 3, 4, 5, 6 and the How it works step "Caregiver Match").
 * How CareMesa's own fee relates to the caregiver's rate is not stated anywhere: Q6.
 *
 * The headline opens the section on the cream. On wide screens with motion on, it is
 * the hero hand-off's other half: it rises in on the left while the film settles into the window
 * slot beside them (components/motion/pins.ts). Without that, the slot is not shown and this is a
 * plain section top. The trust facts sit directly under it, then the four points.
 *
 * No people here, and no boxes: under the trust facts the section is plain text on the page. From
 * 1024px wide it is two columns, the paragraph about checks (with its link) on the left and the four
 * points as a list on the right; narrower, one under the other. Each point is its title in the heading
 * face over its text, 40px from the next. With motion on the points rise in turn as they scroll in.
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

export function Model() {
  return (
    <section id="how-caremesa-works" aria-labelledby="model-title" className="section">
      <div className="wrap handoff-intro">
        <div className="top handoff-text" data-handoff-text="">
          <h2 id="model-title" className="display h2 text-deep">
            Families and caregivers both get a say.
          </h2>
        </div>
        {/* Where the hero's film comes to rest in the hand-off. Decorative, and only shown for it. */}
        <div className="handoff-slot" aria-hidden="true" />
      </div>
      <div className="wrap partners-trust">
        <TrustRow headingLevel={3} />
      </div>
      <div className="wrap partners">
        <div className="partners-note">
          <p className="text-ink">
            Every CareMesa caregiver has passed a background check and a TB test, and keeps training while they work with us.{" "}
            <Link href="/caregivers" className="text-link text-deep">
              How we choose caregivers
            </Link>
          </p>
          <Todo q="Q6" className="mt-8 text-ink">
            how CareMesa&rsquo;s own fee relates to the rate a caregiver sets, in one plain sentence for families.
          </Todo>
        </div>
        <ul className="partners-points" data-bm="rise">
          {POINTS.map((p) => (
            <li key={p.title}>
              <h3 className="text-deep">{p.title}</h3>
              <p className="text-ink">{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default Model;
