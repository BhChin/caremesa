import Link from "next/link";
import { Todo } from "@/components/site/Todo";

/*
 * Caregivers: who comes to the home, on /caregivers (moved off the home page, which keeps one line
 * and a link in the partnership section). The facts are from the current about and careers pages.
 * Until real caregivers are featured with consent (Q10), the cards are text only, never a placeholder
 * person.
 */
const FACTS = [
  { title: "Employed by CareMesa", text: "Our caregivers are CareMesa employees, not contractors." },
  { title: "Checked and covered", text: "Every caregiver passes a background check and a TB test, and is bonded and insured." },
  { title: "Always learning", text: "Caregivers keep training while they work with us." },
  { title: "Their own hours and rates", text: "Caregivers choose when they work and what they charge." },
] as const;

export function Caregivers() {
  return (
    <section id="caregivers" aria-labelledby="caregivers-title" className="people section">
      <div className="wrap">
        <div className="top">
          <h2 id="caregivers-title" className="display h2 text-deep">
            The people who show up.
          </h2>
          <p>
            Are you a caregiver?{" "}
            <Link href="/caregivers/join" className="text-link text-deep">
              Work with CareMesa
            </Link>
          </p>
        </div>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" data-bm="rise">
          {FACTS.map((f) => (
            <li key={f.title} className="card">
              <div className="px-6 pt-6 pb-7">
                <h3 className="t-h3 text-deep">{f.title}</h3>
                <p className="mt-2 text-muted">{f.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <Todo q="Q10" className="mt-10 max-w-[65ch] text-ink">
          three or four real caregivers to feature: first name, the care they focus on, a line in their own words and a photo, all with consent.
        </Todo>
      </div>
    </section>
  );
}

export default Caregivers;
