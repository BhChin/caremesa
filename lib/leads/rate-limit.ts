/*
 * Basic rate limit for form posts: 5 per minute per IP and form.
 * On Cloudflare it uses the Workers Rate Limiting binding LEADS_LIMITER (wrangler.jsonc), which is
 * shared across isolates in a location. Without the binding (next dev) it falls back to an
 * in-memory window, which is per-isolate and only best effort.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";

type Limiter = { limit(opts: { key: string }): Promise<{ success: boolean }> };

const LIMIT = 5;
const WINDOW_MS = 60_000;
const memory = new Map<string, number[]>();

export function clientIp(request: Request) {
  return request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export async function allow(request: Request, form: string): Promise<boolean> {
  const key = `${form}:${clientIp(request)}`;
  try {
    const binding = (getCloudflareContext().env as unknown as Record<string, unknown>).LEADS_LIMITER as Limiter | undefined;
    if (binding) return (await binding.limit({ key })).success;
  } catch {
    /* no Cloudflare context: fall through */
  }
  const now = Date.now();
  const hits = (memory.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= LIMIT) return false;
  hits.push(now);
  memory.set(key, hits);
  if (memory.size > 5000) memory.clear(); // never grow without bound
  return true;
}
