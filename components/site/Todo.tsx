import type { ReactNode } from "react";
import { IS_PROD } from "@/lib/site";

/**
 * A TODO(client) marker for a fact we do not have yet (see docs/client-questions.md). Visible in
 * development, and never rendered in a production build: the page reads complete without it.
 * (`hideInProduction` is kept for older call sites; every marker is hidden in production now.)
 */
export function Todo({ q, children, className }: { q?: string; children: ReactNode; hideInProduction?: boolean; className?: string }) {
  if (IS_PROD) return null;
  return (
    <p
      data-todo="client"
      className={`rounded-xl border-2 border-dashed border-current px-4 py-3 text-[18px] leading-normal ${className ?? ""}`}
    >
      <strong className="font-semibold">TODO(client){q ? ` ${q}` : ""}:</strong> {children}
    </p>
  );
}

export default Todo;
