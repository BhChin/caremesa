import { HOURS, PHONE } from "@/lib/site";

/** One plain line in the middle of the home page: the phone number, and when the office is open. Wide: set to the right, as the sections alternate. */
export function CallBand() {
  return (
    <section id="call-us" aria-label="Call us" className="section">
      <div className="wrap call-band">
        <p className="t-h3 text-deep">
          Talk to a person today:{" "}
          <a href={PHONE.href} data-track-location="mid_page" className="text-link inline-block whitespace-nowrap">
            {PHONE.display}
          </a>
        </p>
        <p className="mt-2 text-muted">
          Office hours: {HOURS[0].days}, {HOURS[0].time}.
        </p>
      </div>
    </section>
  );
}

export default CallBand;
