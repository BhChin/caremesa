import Link from "next/link";
import { FAQ } from "@/lib/services";
import { ALL_FAQ } from "@/lib/faq";

/*
 * Questions families ask: the top four from /faq, as a plain accordion of <details> rows. The dot is
 * the open and close mark, and an answer opens to its height smoothly (CSS). The first is open. Wide,
 * the heading and its link in a 400px column at the left, the accordion beside it (no box around it);
 * narrow, the heading above it (home-scroll.css).
 */
const TOP = [ALL_FAQ.find((f) => f.q === "How do I get started?")!, FAQ.pricing, FAQ.interview, FAQ.checks];

export function HomeFaq() {
  return (
    <section id="questions" aria-labelledby="questions-title" className="section">
      <div className="wrap faq-cols">
        <div>
          <h2 id="questions-title" className="display h2 text-deep">
            Questions families ask.
          </h2>
          <p className="mt-5">
            <Link href="/faq" className="text-link text-deep">
              See all the questions
            </Link>
          </p>
        </div>
        <div className="faq home-faq border-t border-deep/15 text-ink" data-bm="rise">
          {TOP.map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary>
                {f.q}
                <span aria-hidden="true" className="acc-mark" />
              </summary>
              <p className="max-w-[65ch] pb-5">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HomeFaq;
