"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useFigureJob } from "@/components/figure-layer/jobs";
import { Field, Honeypot, honeypotValue, useFormErrors } from "@/components/forms/Field";
import { validateCallback, type Callback } from "@/lib/request-schema";
import { PHONE, type ServiceId } from "@/lib/site";
import { failureMessage, submitForm } from "@/lib/submit";
import { track } from "@/lib/track";
import { ResponsePromise } from "./ResponsePromise";

/**
 * The closing block's short form: name, phone, and what is going on if they want to say. It posts to
 * the request route as a callback request and ends on the same thank-you page. A service page notes
 * its service in a hidden field. With `figure` the caregiver sets its button in (figure job setButton).
 */
export function CallbackForm({ service, figure = false }: { service?: ServiceId; figure?: boolean }) {
  const [data, setData] = useState<Callback>({ name: "", phone: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof Callback, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");
  const [failure, setFailure] = useState("");
  const card = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const started = useRef(false);
  const router = useRouter();
  const { report, clear, region } = useFormErrors();
  useFigureJob(card, figure ? { type: "setButton" } : null);

  const source = service ? "service_page" : "inline";
  const update = (key: keyof Callback, value: string) => {
    if (!started.current) {
      started.current = true;
      track("request_start", { source, service, form: "callback" });
    }
    setData((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = async () => {
    const errs = validateCallback(data);
    if (Object.keys(errs).length) {
      setErrors(errs);
      report(form.current, errs);
      return;
    }
    clear();
    setStatus("sending");
    const picked = String(new FormData(form.current!).get("service") ?? "");
    const result = await submitForm("/api/request", {
      type: "callback",
      ...data,
      ...(picked ? { service: picked } : {}),
      website: honeypotValue(form.current),
    });
    if (result.kind === "ok") {
      track("request_submit", { services: service ?? "unspecified", count: service ? 1 : 0, form: "callback" });
      // Only the service id travels in the URL: never anything personal.
      router.push(`/request/thanks${service ? `?service=${service}` : ""}`);
    } else if (result.kind === "invalid") {
      setStatus("idle");
      setErrors(result.errors);
      report(form.current, result.errors);
    } else {
      setFailure(failureMessage(result.reason, PHONE.display));
      setStatus("failed");
    }
  };

  return (
    <div ref={card} className="callback-card on-light">
      <form
        ref={form}
        noValidate
        aria-label="Request a call"
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {region}
        <Honeypot />
        {service && <input type="hidden" name="service" value={service} />}
        <Field label="Name" error={errors.name}>
          {(p) => <input {...p} autoComplete="name" value={data.name} onChange={(e) => update("name", e.target.value)} />}
        </Field>
        <Field label="Phone" error={errors.phone}>
          {(p) => <input {...p} type="tel" inputMode="tel" autoComplete="tel" value={data.phone} onChange={(e) => update("phone", e.target.value)} />}
        </Field>
        <Field label="What&rsquo;s going on?" hint="Optional" error={errors.message}>
          {(p) => <textarea {...p} rows={3} value={data.message} onChange={(e) => update("message", e.target.value)} />}
        </Field>
        {status === "failed" && (
          <p role="alert" className="rounded-xl bg-sand px-4 py-3 text-[18px] font-semibold text-ink">
            {failure}
          </p>
        )}
        <div>
          <span className="fig-slot" data-fig-button="">
            <button type="submit" className="btn" disabled={status === "sending"}>
              {status === "sending" ? "Sending..." : "Request a call"}
            </button>
          </span>
          <ResponsePromise className="mt-3 text-ink" />
        </div>
        <p className="text-[18px] leading-normal text-ink">
          Prefer to give details now?{" "}
          <Link href={service ? `/request?services=${service}` : "/request"} className="text-link text-deep">
            Start a full request
          </Link>
        </p>
      </form>
    </div>
  );
}

export default CallbackForm;
