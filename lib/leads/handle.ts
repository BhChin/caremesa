/*
 * The one pipeline every form route uses: parse JSON, rate limit, honeypot, validate with zod,
 * deliver to the owner. Responses:
 *   200 { ok: true }                accepted (also returned, silently, for honeypot hits)
 *   400 { ok: false, error }        not JSON
 *   422 { ok: false, errors }       field errors, keyed like the form's fields
 *   429 { ok: false, error }        too many submissions
 *   503 { ok: false, error }        delivery not configured or failed: the visitor is told to call
 */
import type { z } from "zod";
import { allow } from "./rate-limit";
import { deliver, DeliveryError, type Lead } from "./deliver";

export async function handleLead<S extends z.ZodType>(
  request: Request,
  form: Lead["kind"],
  schema: S,
  toLead: (data: z.infer<S>) => Lead,
): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  if (!(await allow(request, form))) {
    return Response.json({ ok: false, error: "Too many submissions. Please wait a minute, or call us." }, { status: 429 });
  }

  // Honeypot filled: look successful, send nothing. Checked before validation so bots learn nothing.
  const trap = (body as { website?: unknown } | null)?.website;
  if (typeof trap === "string" && trap.trim()) {
    console.warn(`[leads] ${form} honeypot hit, dropped.`);
    return Response.json({ ok: true });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      errors[key] ??= issue.message;
    }
    return Response.json({ ok: false, errors }, { status: 422 });
  }

  try {
    await deliver(toLead(parsed.data));
  } catch (e) {
    if (e instanceof DeliveryError) return Response.json({ ok: false, error: e.message }, { status: 503 });
    throw e;
  }
  return Response.json({ ok: true });
}
