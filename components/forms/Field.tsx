"use client";

import { useId, useState, type ReactNode } from "react";

/* Labeled form controls shared by every form on the site. */

export type ControlProps = {
  id: string;
  name: string;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
  className: string;
};

export function Field({
  label,
  hint,
  error,
  className,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: (p: ControlProps) => ReactNode;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="flex items-baseline justify-between text-[18px] font-semibold text-ink">
        {label}
        {hint && <span className="text-[16px] font-normal text-muted">{hint}</span>}
      </label>
      {children({
        id,
        name: id,
        "aria-invalid": !!error,
        "aria-describedby": error ? `${id}-err` : undefined,
        className: `mt-1.5 block w-full rounded-xl border-2 bg-white px-4 py-3 text-[18px] text-ink focus:border-deep ${
          error ? "border-[#b3261e]" : "border-deep/25"
        }`,
      })}
      <FieldError id={`${id}-err`} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 text-[16px] font-medium text-[#b3261e]">
      {message}
    </p>
  );
}


/** A group of real checkboxes with a visible legend. Tap targets are at least 44px tall. */
export function CheckGroup<T extends string>({
  legend,
  hint,
  options,
  value,
  onChange,
  error,
  columns = "sm:grid-cols-2",
}: {
  legend: string;
  hint?: string;
  options: readonly { value: T; label: string }[];
  value: T[];
  onChange: (next: T[]) => void;
  error?: string;
  columns?: string;
}) {
  const id = useId();
  return (
    <fieldset aria-describedby={error ? `${id}-err` : undefined} data-invalid={error ? "true" : undefined}>
      <legend className="flex w-full items-baseline justify-between text-[18px] font-semibold text-ink">
        {legend}
        {hint && <span className="text-[16px] font-normal text-muted">{hint}</span>}
      </legend>
      <div className={`mt-2 grid gap-2 ${columns}`}>
        {options.map((o) => {
          const on = value.includes(o.value);
          return (
            <label
              key={o.value}
              className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 text-[18px] ${
                on ? "border-deep bg-deep text-cream" : "border-deep/25 bg-white text-ink hover:border-deep"
              }`}
            >
              <input
                type="checkbox"
                className="size-5 shrink-0 accent-orange"
                checked={on}
                onChange={() => onChange(on ? value.filter((v) => v !== o.value) : [...value, o.value])}
              />
              {o.label}
            </label>
          );
        })}
      </div>
      <FieldError id={`${id}-err`} message={error} />
    </fieldset>
  );
}

/**
 * Error handling every form shares: a polite live region announces how many fields need fixing
 * (the per-field messages are tied to their controls with aria-describedby), and focus moves to
 * the first invalid control.
 */
export function useFormErrors() {
  const [message, setMessage] = useState("");
  const report = (form: HTMLFormElement | null, errors: Record<string, string | undefined>) => {
    const n = Object.values(errors).filter(Boolean).length;
    // Change the text even when the count repeats, so a second failed submit is announced too.
    setMessage((m) => (n ? `${n === 1 ? "1 field needs" : `${n} fields need`} attention.${m.endsWith(" ") ? "" : " "}` : ""));
    if (!n || !form) return;
    requestAnimationFrame(() => {
      form.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"] input, [data-invalid="true"] button')?.focus();
    });
  };
  const clear = () => setMessage("");
  const region = (
    <p className="sr-only" role="status" aria-live="polite">
      {message}
    </p>
  );
  return { report, clear, region };
}

/**
 * Spam trap. Off-screen, hidden from assistive tech and inert, so people never fill it; form-filling
 * bots often do. The server drops any submission where it has a value (lib/leads/handle.ts).
 * Read it at submit time with `honeypotValue(form)`.
 */
export function Honeypot() {
  return (
    <div aria-hidden="true" inert className="absolute -left-[10000px] h-px w-px overflow-hidden">
      <label>
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

export const honeypotValue = (form: HTMLFormElement | null) => (form ? String(new FormData(form).get("website") ?? "") : "");
