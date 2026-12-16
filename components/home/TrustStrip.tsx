import { LICENSE, REVIEW_RATING, SERVICE_AREA, YEAR_STARTED } from "@/lib/site";
import { Todo } from "@/components/site/Todo";

/**
 * Proof, as one quiet row on the cream directly under the home hero's hand-off (the partnership
 * section's opening): four facts with thin dividers between them, all from the current site.
 * The year started and the review rating are TODO(client) and hidden in production.
 */
export function TrustRow({ className = "", headingLevel = 2 }: { className?: string; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const items = [
    `Licensed home care organization, ${LICENSE.label} #${LICENSE.number}`,
    "Caregivers employed by CareMesa, background-checked, bonded and insured",
    YEAR_STARTED ? `Serving ${SERVICE_AREA} since ${YEAR_STARTED}` : `Locally owned, based in San Marcos`,
    "You interview caregivers and choose",
  ];
  return (
    <div id="trust" className={className}>
      <Heading className="sr-only">Why families trust CareMesa</Heading>
      <ul className="trust-row">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
        {REVIEW_RATING && (
          <li>
            {REVIEW_RATING.value.toFixed(1)} out of 5 from {REVIEW_RATING.count} reviews on {REVIEW_RATING.source}
          </li>
        )}
      </ul>
      {!YEAR_STARTED && (
        <Todo q="Q11" className="mt-3">
          year CareMesa started serving {SERVICE_AREA}.
        </Todo>
      )}
      {!REVIEW_RATING && (
        <Todo q="Q12" className="mt-3">
          review rating and count.
        </Todo>
      )}
    </div>
  );
}

export default TrustRow;
