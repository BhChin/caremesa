import { ServiceCard } from "@/components/site/ServiceGrid";
import { SERVICES } from "@/lib/site";

/**
 * Home services. In the server markup and with motion off: the headline and its line, then the six
 * cards as a 3 x 2 grid. With motion on (components/motion/pins.ts):
 * - 900px and up: a pinned track. The headline stays in the left third with a counter, a thin progress
 *   line and two buttons under it, while vertical scroll moves the six cards left in one row.
 * - Under 900px: the same row as a native swipe carousel with scroll-snap and the counter.
 * The counter and buttons only mean something then, so CSS shows them only in those two modes. The six
 * cards are real links in DOM order either way.
 */
export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="section tint-sand">
      <div className="svc-pin">
        <div className="svc-stage">
          <div className="wrap svc-layout">
            <div className="svc-head">
              <div className="top svc-top">
                <h2 id="services-title" className="display h2 text-deep">
                  What do you need help with?
                </h2>
                <p>Each one has its own page with the details, the questions families ask, and a way to get started.</p>
              </div>
              <div className="svc-nav">
                <p className="svc-count" aria-live="polite">
                  <span className="svc-count-n">1</span> of {SERVICES.length}
                </p>
                <div className="svc-bar" aria-hidden="true">
                  <i />
                </div>
                <div className="svc-btns">
                  <button type="button" className="svc-arrow" data-svc-prev="" aria-label="Previous service">
                    <span aria-hidden="true">&larr;</span>
                  </button>
                  <button type="button" className="svc-arrow" data-svc-next="" aria-label="Next service">
                    <span aria-hidden="true">&rarr;</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="svc-viewport">
              <ul className="svc-track">
                {SERVICES.map((s) => (
                  <li key={s.id} className="min-w-0">
                    <ServiceCard s={s} level={3} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Services;
