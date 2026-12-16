import type { ReactNode } from "react";

/** Top of a content page: the h1 (one accent word in <em>, the page's only one) and an intro. */
export function PageIntro({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <div className="wrap pt-[calc(var(--header-space)+clamp(32px,5vw,72px))] text-deep">
      <h1 className="display h1">{title}</h1>
      {children && <div className="lede prose-c mt-6 text-ink">{children}</div>}
    </div>
  );
}

export default PageIntro;
