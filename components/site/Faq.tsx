import type { Faq as FaqItem } from "@/lib/services";

/** Questions and answers as disclosure rows on a white card. The answers stay in the page for search and for find-in-page. */
export function Faq({ items, className = "" }: { items: readonly FaqItem[]; className?: string }) {
  return (
    <div className={`faq card max-w-[860px] divide-y divide-deep/15 px-[clamp(20px,3vw,36px)] text-ink ${className}`} data-bm="rise">
      {items.map((f) => (
        <details key={f.q}>
          <summary>
            {f.q}
            <span aria-hidden="true" className="acc-mark" />
          </summary>
          <p className="max-w-[65ch] pb-5">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export default Faq;
