"use client";

import { useRef, useState } from "react";
import { CheckGroup, Field, Honeypot, honeypotValue, useFormErrors } from "./Field";
import { failureMessage, submitForm } from "@/lib/submit";
import { track } from "@/lib/track";
import { CERTS, EMPTY_APPLICATION, validateApplication, type Application, type ApplicationErrors } from "@/lib/forms-schema";
import { DAYS } from "@/lib/request-schema";
import { PHONE, TOWNS } from "@/lib/site";

const TOWN_OPTIONS = TOWNS.map((t) => ({ value: t.slug, label: t.name }));
const DAY_OPTIONS = DAYS.map((d) => ({ value: d, label: d }));
const CERT_OPTIONS = CERTS.map((c) => ({ value: c, label: c }));

/** Caregiver application. Posts JSON to /api/apply, the same pattern as the care request. */
export function ApplyForm() {
  const [data, setData] = useState<Application>(EMPTY_APPLICATION);
  const [errors, setErrors] = useState<ApplicationErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const [failure, setFailure] = useState("");
  const { report, region } = useFormErrors();

  const update = <K extends keyof Application>(key: K, value: Application[K]) => {
    setData((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  if (status === "sent") {
    return (
      <div role="status" className="rounded-3xl bg-deep p-8 text-cream sm:p-12">
        <h2 className="display h3">Thank you, {data.name.split(" ")[0]}.</h2>
        <p className="mt-4 max-w-[48ch] text-[18px] leading-relaxed">
          We have your application and will be in touch at {data.phone} or {data.email}. Questions in the meantime? Call {PHONE.display}.
        </p>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      noValidate
      className="space-y-8"
      onSubmit={async (e) => {
        e.preventDefault();
        const errs = validateApplication(data);
        if (Object.keys(errs).length) {
          setErrors(errs);
          report(formRef.current, errs);
          return;
        }
        setStatus("sending");
        const result = await submitForm("/api/apply", {
          ...data,
          website: honeypotValue(formRef.current),
        });
        if (result.kind === "ok") {
          track("caregiver_apply_submit");
          setStatus("sent");
        } else if (result.kind === "invalid") {
          setStatus("idle");
          setErrors(result.errors as typeof errors);
          report(formRef.current, result.errors);
        } else {
          setFailure(failureMessage(result.reason, PHONE.display));
          setStatus("failed");
        }
      }}
    >
      {region}
      <Honeypot />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" error={errors.name} className="sm:col-span-2">
          {(p) => <input {...p} autoComplete="name" value={data.name} onChange={(e) => update("name", e.target.value)} />}
        </Field>
        <Field label="Phone" error={errors.phone}>
          {(p) => <input {...p} type="tel" inputMode="tel" autoComplete="tel" value={data.phone} onChange={(e) => update("phone", e.target.value)} />}
        </Field>
        <Field label="Email" error={errors.email}>
          {(p) => <input {...p} type="email" autoComplete="email" value={data.email} onChange={(e) => update("email", e.target.value)} />}
        </Field>
      </div>

      <CheckGroup
        legend="Towns you can work in"
        options={TOWN_OPTIONS}
        value={data.towns}
        onChange={(v) => update("towns", v)}
        error={errors.towns}
        columns="grid-cols-2 lg:grid-cols-3"
      />

      <CheckGroup
        legend="Days you are available"
        options={DAY_OPTIONS}
        value={data.days}
        onChange={(v) => update("days", v)}
        error={errors.days}
        columns="grid-cols-3 sm:grid-cols-4 lg:grid-cols-7"
      />

      <Field label="Hours, or anything about your availability" hint="Optional" error={errors.hours}>
        {(p) => <input {...p} value={data.hours} onChange={(e) => update("hours", e.target.value)} placeholder="For example: mornings, or live-in" />}
      </Field>

      <Field label="Your caregiving experience" error={errors.experience}>
        {(p) => <textarea {...p} rows={4} value={data.experience} onChange={(e) => update("experience", e.target.value)} />}
      </Field>

      <CheckGroup
        legend="Certifications"
        hint="Optional"
        options={CERT_OPTIONS}
        value={data.certs}
        onChange={(v) => update("certs", v)}
        error={errors.certs}
        columns="grid-cols-2 sm:grid-cols-4"
      />

      <Field label="Anything else?" hint="Optional" error={errors.message}>
        {(p) => <textarea {...p} rows={3} value={data.message} onChange={(e) => update("message", e.target.value)} />}
      </Field>

      {status === "failed" && (
        <p role="alert" className="rounded-[var(--r)] bg-sand px-4 py-3 font-semibold text-[18px] text-ink">
          {failure}
        </p>
      )}
      <button type="submit" className="btn min-h-12 min-w-48 text-base" disabled={status === "sending"}>
        {status === "sending" ? "Sending..." : "Send application"}
      </button>
    </form>
  );
}

export default ApplyForm;
