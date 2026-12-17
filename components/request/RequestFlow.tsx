"use client";

import { useEffect, useRef, useState } from "react";
import { useFigureJob } from "@/components/figure-layer/jobs";
import { useRouter } from "next/navigation";
import { PHONE, SERVICES, type ServiceId } from "@/lib/site";
import { Field, FieldError, Honeypot, honeypotValue, useFormErrors } from "@/components/forms/Field";
import { ResponsePromise } from "@/components/site/ResponsePromise";
import { failureMessage, submitForm } from "@/lib/submit";
import { track } from "@/lib/track";
import { DAYS, validateStep, type CareRequest, type Day, type Errors } from "@/lib/request-schema";

const STEPS = ["What kind of help", "When", "Contact"] as const;
type Step = 0 | 1 | 2;

const EMPTY: CareRequest = {
  services: [],
  days: [],
  start: "09:00",
  end: "13:00",
  name: "",
  phone: "",
  email: "",
  patientName: "",
  message: "",
};

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export function RequestFlow() {
  const [step, setStep] = useState<Step>(0);
  const [data, setData] = useState<CareRequest>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");
  const [failure, setFailure] = useState("");
  const router = useRouter();
  const started = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const { report, clear, region } = useFormErrors();

  // Carry over a selection from an inline step one or a service page: ?services=a,b&step=2.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const picked = (q.get("services") ?? "").split(",").filter((id): id is ServiceId => SERVICES.some((s) => s.id === id));
    if (!picked.length) {
      track("request_step", { step: 1, source: "request_page" });
      return;
    }
    started.current = true; // request_start already fired where the services were picked
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the query string is only readable after hydration
    setData((d) => ({ ...d, services: picked }));
    if (q.get("step") === "2") {
      setStep(1);
      track("request_step", { step: 2, source: "inline" });
      // Arriving mid-flow is a step change too: focus and announce the step heading.
      requestAnimationFrame(() => headingRef.current?.focus());
    } else {
      // Arrived from a service page's "Request ..." button: the flow starts here.
      track("request_start", { source: "service_page", service: picked[0] });
      track("request_step", { step: 1, source: "service_page" });
    }
  }, []);

  const update = <K extends keyof CareRequest>(key: K, value: CareRequest[K]) => {
    setData((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const go = (next: Step) => {
    if (next > step) track("request_step", { step: (next + 1) as 2 | 3 });
    setStep(next);
    setErrors({});
    // Move focus to the new step's heading so screen readers and keyboards follow along.
    requestAnimationFrame(() => {
      headingRef.current?.focus();
      headingRef.current?.scrollIntoView({ block: "nearest" });
    });
  };

  const next = async () => {
    const e = validateStep(step, data);
    if (Object.keys(e).length) {
      setErrors(e);
      report(formRef.current, e);
      return;
    }
    clear();
    if (step < 2) return go((step + 1) as Step);

    setStatus("sending");
    const result = await submitForm("/api/request", {
      ...data,
      website: honeypotValue(formRef.current),
    });
    if (result.kind === "ok") {
      track("request_submit", {
        services: data.services.join(","),
        count: data.services.length,
      });
      // Only the service id travels in the URL: never anything personal.
      router.push(`/request/thanks?service=${data.services[0]}`);
      return;
    }
    if (result.kind === "invalid") {
      // The server disagreed with the client checks: show its messages on the step they belong to.
      const errs = result.errors as Errors;
      const at: Step = errs.services ? 0 : errs.days || errs.start || errs.end ? 1 : 2;
      setStatus("idle");
      if (at !== step) setStep(at);
      setErrors(errs);
      report(formRef.current, errs);
      return;
    }
    setFailure(failureMessage(result.reason, PHONE.display));
    setStatus("failed");
  };

  const toggleService = (id: ServiceId) => {
    if (!started.current) {
      started.current = true;
      track("request_start", { source: "request_page", service: id });
    }
    update("services", toggle<ServiceId>(data.services, id));
  };

  return (
    <form
      ref={formRef}
      className="mt-[72px] min-w-0"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        next();
      }}
    >
      {region}
      <Honeypot />
      <Progress step={step} />

      <h2 ref={headingRef} tabIndex={-1} className="display h3 mt-8">
        {STEPS[step]}
      </h2>

      <div className="mt-6">
        {step === 0 && (
          <fieldset aria-describedby={errors.services ? "err-services" : undefined} data-invalid={errors.services ? "true" : undefined}>
            <legend className="mb-4 text-[18px] text-ink">Choose everything that applies.</legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {SERVICES.map((s) => {
                const on = data.services.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleService(s.id)}
                    className={`flex min-h-24 flex-col items-start rounded-2xl border-2 p-5 text-left transition-colors duration-(--dur-fast) ease-(--ease-out) ${
                      on ? "border-deep bg-deep text-cream" : "border-deep/25 bg-white text-ink hover:border-deep"
                    }`}
                  >
                    <span className="flex w-full items-center justify-between gap-3 text-lg font-semibold">
                      {s.name}
                      <span
                        className={`grid size-6 shrink-0 place-items-center rounded-md border-2 ${on ? "border-cream bg-cream text-deep" : "border-deep/40"}`}
                        aria-hidden="true"
                      >
                        {on && (
                          <svg width="14" height="14" viewBox="0 0 14 14" focusable="false">
                            <path d="M2 7.5l3.5 3.5L12 3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </span>
                    </span>
                    <span className={`mt-1 text-[18px] leading-normal ${on ? "text-cream" : "text-muted"}`}>{s.blurb}</span>
                  </button>
                );
              })}
            </div>
            <FieldError id="err-services" message={errors.services} />
          </fieldset>
        )}

        {step === 1 && (
          <div className="space-y-8">
            <fieldset aria-describedby={errors.days ? "err-days" : undefined} data-invalid={errors.days ? "true" : undefined}>
              <legend className="mb-3 text-[18px] font-semibold text-ink">Which days?</legend>
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                {DAYS.map((d) => {
                  const on = data.days.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={on}
                      onClick={() => update("days", toggle<Day>(data.days, d))}
                      className={`h-12 rounded-xl border-2 text-sm font-semibold transition-colors duration-(--dur-fast) ease-(--ease-out) sm:h-14 sm:text-base ${
                        on ? "border-deep bg-deep text-cream" : "border-deep/25 bg-white text-ink hover:border-deep"
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
              <FieldError id="err-days" message={errors.days} />
            </fieldset>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Start time" error={errors.start}>
                {(p) => <input {...p} type="time" step={900} value={data.start} onChange={(e) => update("start", e.target.value)} />}
              </Field>
              <Field label="End time" error={errors.end}>
                {(p) => <input {...p} type="time" step={900} value={data.end} onChange={(e) => update("end", e.target.value)} />}
              </Field>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Your name" error={errors.name} className="sm:col-span-2">
              {(p) => <input {...p} autoComplete="name" value={data.name} onChange={(e) => update("name", e.target.value)} />}
            </Field>
            <Field label="Phone" error={errors.phone}>
              {(p) => (
                <input {...p} type="tel" autoComplete="tel" inputMode="tel" value={data.phone} onChange={(e) => update("phone", e.target.value)} />
              )}
            </Field>
            <Field label="Email" error={errors.email}>
              {(p) => <input {...p} type="email" autoComplete="email" value={data.email} onChange={(e) => update("email", e.target.value)} />}
            </Field>
            <Field label="Who is the care for?" hint="Optional" error={errors.patientName} className="sm:col-span-2">
              {(p) => <input {...p} value={data.patientName} onChange={(e) => update("patientName", e.target.value)} />}
            </Field>
            <Field label="Anything we should know?" hint="Optional" error={errors.message} className="sm:col-span-2">
              {(p) => <textarea {...p} rows={4} value={data.message} onChange={(e) => update("message", e.target.value)} />}
            </Field>
          </div>
        )}
      </div>

      {status === "failed" && (
        <p role="alert" className="mt-6 rounded-[var(--r)] bg-sand px-4 py-3 font-semibold text-[18px] text-ink">
          {failure}
        </p>
      )}

      {/* On mobile the controls stay in reach at the bottom of the screen. */}
      <div className="sticky bottom-0 -mx-[var(--pad)] mt-10 flex gap-3 border-t border-deep/15 bg-cream/95 px-[var(--pad)] pt-4 pb-[max(16px,env(safe-area-inset-bottom))] backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:backdrop-blur-none">
        {step > 0 && (
          <button type="button" onClick={() => go((step - 1) as Step)} className="btn btn-ghost text-deep">
            Back
          </button>
        )}
        <button type="submit" className="btn ml-auto min-w-40 text-base" disabled={status === "sending"}>
          {step < 2 ? "Next" : status === "sending" ? "Sending..." : "Send request"}
        </button>
      </div>
      {step === 2 && <ResponsePromise className="mt-3 text-right" />}
    </form>
  );
}

/**
 * "Step N of 3" and the bar. A small caregiver stands on the bar over the current step and walks
 * to the next one when the step changes (figure job walkSteps), in the normal gap under the intro.
 */
function Progress({ step }: { step: Step }) {
  const bar = useRef<HTMLOListElement>(null);
  useFigureJob(bar, { type: "walkSteps", step, steps: STEPS.length });
  return (
    <div>
      <ol ref={bar} className="grid grid-cols-3 gap-2" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined}>
            <span className={`block h-1.5 rounded-sm ${i <= step ? "bg-deep" : "bg-deep/15"}`} />
            <span className={`mt-2 hidden text-[16px] sm:block ${i === step ? "font-semibold text-deep" : "text-muted"}`}>{s}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 font-semibold text-deep" aria-live="polite">
        Step {step + 1} of {STEPS.length}
      </p>
    </div>
  );
}

export default RequestFlow;
