import { IS_PROD, REVIEWS } from "@/lib/site";
import { Todo } from "@/components/site/Todo";

/** Reviews. Renders nothing in production until real ones exist (Q12). */
export function Reviews() {
  if (!REVIEWS.length && IS_PROD) return null;
  return (
    <section aria-labelledby="reviews-title" id="reviews" className="section text-deep">
      <div className="wrap">
        <div className="top">
          <h2 id="reviews-title" className="display h2">
            Families, in their words.
          </h2>
        </div>
        {REVIEWS.length ? (
          <ul className="grid gap-6 md:grid-cols-3">
            {REVIEWS.map((r) => (
              <li key={r.name + r.town} className="card">
                <figure className="h-full px-6 pt-6 pb-7">
                  <blockquote className="text-[20px] leading-normal text-ink">&ldquo;{r.quote}&rdquo;</blockquote>
                  <figcaption className="mt-3.5 text-muted">
                    {r.name}, {r.town}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        ) : (
          <Todo q="Q12" className="max-w-[65ch] text-ink">
            three to six real reviews with first name, last initial and town, used with permission. This section is hidden in production until then.
          </Todo>
        )}
      </div>
    </section>
  );
}

export default Reviews;
