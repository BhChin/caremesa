import { ADDRESS, HOURS, MAP_URL, PHONE, type ServiceId } from "@/lib/site";
import { CallbackForm } from "./CallbackForm";

/**
 * The closing block on every page that ends in a request: one green block in two columns. Left: the
 * phone number, large, with the office hours and address. Right: a short callback form on a cream
 * card. `figure`: the caregiver sets the form's button in (home and the service pages, on desktop).
 * `bleed` (home): the block runs the full width of the page; with motion on it opens to that from an
 * inset card (88% wide, 32px corners) as it comes in, then its content rises (ScrollMotion.tsx).
 */
export function ClosingBlock({
  title = "Let us help.",
  lede = "Tell us what you need, and we will talk it through with you.",
  service,
  figure,
  bleed,
}: {
  title?: string;
  /** The line under the heading. */
  lede?: string;
  service?: ServiceId;
  figure?: boolean;
  bleed?: boolean;
}) {
  const content = (
    <>
      <div>
        <h2 id="start-title" className="display h2">
          {title}
        </h2>
        <p className="lede mt-5 max-w-[34ch]">{lede}</p>
        <a href={PHONE.href} data-track-location="closing_block" aria-label={`Call ${PHONE.display}`} className="closing-phone">
          {PHONE.display}
        </a>
        <dl className="mt-5">
          {HOURS.map((h) => (
            <div key={h.days}>
              <dt className="inline">{h.days}: </dt>
              <dd className="inline">{h.time}</dd>
            </div>
          ))}
        </dl>
        <address className="mt-4 not-italic">
          <a href={MAP_URL} className="inline-block min-h-11 underline-offset-4 hover:underline">
            {ADDRESS.street}
            <br />
            {ADDRESS.city}, {ADDRESS.region} {ADDRESS.zip}
          </a>
        </address>
      </div>
      <CallbackForm service={service} figure={figure} />
    </>
  );
  return (
    <section id="start" aria-labelledby="start-title" className={`section section-last${bleed ? " closing-section" : ""}`}>
      {bleed ? (
        <div className="panel-green on-dark closing closing-bleed" data-fig-block>
          {/* The block's green, on its own layer so it can open from an inset card (ScrollMotion.tsx). Shown only then. */}
          <div className="closing-bg" aria-hidden="true" />
          <div className="wrap closing-grid">{content}</div>
        </div>
      ) : (
        <div className="wrap">
          <div className="panel panel-green on-dark closing closing-grid" data-fig-block>
            <div className="closing-bg" aria-hidden="true" />
            {content}
          </div>
        </div>
      )}
    </section>
  );
}

export default ClosingBlock;
