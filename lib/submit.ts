/** POST a form as JSON and sort the answer into what the form needs to show. */
export type SubmitResult =
  | { kind: "ok" }
  | { kind: "invalid"; errors: Record<string, string> }
  | { kind: "failed"; reason: "busy" | "unavailable" | "network" };

export async function submitForm(url: string, body: object): Promise<SubmitResult> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (res.ok) return { kind: "ok" };
    const data = (await res.json().catch(() => ({}))) as { errors?: Record<string, string> };
    if (res.status === 422 && data.errors) return { kind: "invalid", errors: data.errors };
    return { kind: "failed", reason: res.status === 429 ? "busy" : "unavailable" };
  } catch {
    return { kind: "failed", reason: "network" };
  }
}

export const failureMessage = (reason: "busy" | "unavailable" | "network", phone: string) =>
  reason === "busy"
    ? `Too many tries in a short time. Please wait a minute, or call us at ${phone}.`
    : reason === "network"
      ? `That didn't go through. Check your connection and try again, or call us at ${phone}.`
      : `We couldn't send that just now. Please call us at ${phone}, or try again in a few minutes.`;
