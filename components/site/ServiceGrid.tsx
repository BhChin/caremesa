import type { ReactNode } from "react";
import Link from "next/link";
import { ServiceTile } from "@/components/figure/tiles";
import { SERVICES, serviceHref, type Service, type ServiceId } from "@/lib/site";

/** One service card: the rig-drawn tile, name, one line, and a text link. The whole card is the link. */
export function ServiceCard({ s, level }: { s: Service; level: 2 | 3 }) {
  const Title = level === 2 ? "h2" : "h3";
  const body: ReactNode = (
    <>
      <ServiceTile id={s.id} />
      <div className="flex flex-1 flex-col px-6 pt-5 pb-6">
        <Title className="t-h3 text-deep">{s.name}</Title>
        <p className="mt-1.5 text-[18px] leading-normal text-muted">{s.blurb}</p>
        <span className="svc-link">
          About {s.name.toLowerCase()}
          <span aria-hidden="true" className="arrow">
            &rarr;
          </span>
        </span>
      </div>
    </>
  );
  return (
    <Link href={serviceHref(s)} className="svc card">
      {body}
    </Link>
  );
}

/** Service cards in a plain grid. `exclude` drops the current service. */
export function ServiceGrid({ exclude, headingLevel = 3 }: { exclude?: ServiceId; headingLevel?: 2 | 3 }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-bm="rise">
      {SERVICES.filter((s) => s.id !== exclude).map((s) => (
        <li key={s.id} className="min-w-0">
          <ServiceCard s={s} level={headingLevel} />
        </li>
      ))}
    </ul>
  );
}

export default ServiceGrid;
