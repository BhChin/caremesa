"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Field, Honeypot, honeypotValue, useFormErrors } from "./Field";
import { failureMessage, submitForm } from "@/lib/submit";
import { PHONE } from "@/lib/site";
import { EMPTY_CONTACT, validateContact, type ContactErrors, type ContactMessage } from "@/lib/forms-schema";

/** Short contact form. Care requests have their own flow at /request. */
export function ContactForm() {
  const [data, setData] = useState<ContactMessage>(EMPTY_CONTACT);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const [failure, setFailure] = useState("");
  const { report, region } = useFormErrors();

  const update = <K extends keyof ContactMessage>(key: K, value: string) => {
    setData((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  if (status === "sent") {
    return (
      <p role="status" className="rounded-2xl bg-deep p-6 text-[18px] leading-relaxed text-cream">
        Thanks, {data.name.split(" ")[0]}. We have your message and will reply soon.
      </p>
    );
  }

  return (
    <form
      ref={formRef}
      noValidate
      className="grid gap-5 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const errs = validateContact(data);
        if (Object.keys(errs).length) {
          setErrors(errs);
          report(formRef.current, errs);
          return;
        }
        setStatus("sending");
        const result = await submitForm("/api/contact", { ...data, website: honeypotValue(formRef.current) });
        if (result.kind === "ok") {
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
      <Field label="Your name" error={errors.name} className="sm:col-span-2">
        {(p) => <input {...p} autoComplete="name" value={data.name} onChange={(e) => update("name", e.target.value)} />}
      </Field>
      <Field label="Phone" error={errors.phone}>
        {(p) => <input {...p} type="tel" inputMode="tel" autoComplete="tel" value={data.phone} onChange={(e) => update("phone", e.target.value)} />}
      </Field>
      <Field label="Email" error={errors.email}>
        {(p) => <input {...p} type="email" autoComplete="email" value={data.email} onChange={(e) => update("email", e.target.value)} />}
      </Field>
      <Field label="Message" error={errors.message} className="sm:col-span-2">
        {(p) => <textarea {...p} rows={4} value={data.message} onChange={(e) => update("message", e.target.value)} />}
      </Field>
      {status === "failed" && (
        <p role="alert" className="rounded-[var(--r)] bg-sand px-4 py-3 font-semibold text-[18px] text-ink sm:col-span-2">
          {failure}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:col-span-2">
        <button type="submit" className="btn min-h-12 min-w-40 text-base" disabled={status === "sending"}>
          {status === "sending" ? "Sending..." : "Send message"}
        </button>
        <p className="text-[18px] text-ink">
          Looking for care?{" "}
          <Link href="/request" className="font-semibold text-deep underline underline-offset-4">
            Request care
          </Link>
        </p>
      </div>
    </form>
  );
}

export default ContactForm;
