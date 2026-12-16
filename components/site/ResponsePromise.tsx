import { RESPONSE_PROMISE } from "@/lib/site";

/**
 * The response promise shown beside every request button, from the single RESPONSE_PROMISE
 * constant. It is a TODO(client) (Q13) until confirmed, and renders nothing until then.
 */
export function ResponsePromise({ className }: { className?: string }) {
  if (!RESPONSE_PROMISE) return null;
  return <p className={`text-[18px] leading-normal ${className ?? ""}`}>{RESPONSE_PROMISE}</p>;
}

export default ResponsePromise;
