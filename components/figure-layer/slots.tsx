"use client";

/*
 * The piece a page uses to give the caregiver a job. It renders ordinary markup in its final place;
 * the figure layer may draw over it (see jobs.ts and layer.ts), and nothing is lost if it never does.
 * The closing block's form registers its own job (components/site/CallbackForm.tsx).
 */
import { useRef, type ReactNode } from "react";
import { useFigureJob } from "./jobs";

/**
 * Steps along a path. With motion on (html.cm-path), the figure layer draws an S-curve down through
 * this box, between the steps, and the caregiver walks its tip (see layer.ts). The curve is decorative
 * and empty in the markup; without it the steps are a plain stack (globals: .steps-line).
 */
export function StepPath({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useFigureJob(ref, { type: "walkPath" });
  return (
    <div ref={ref} className={className}>
      <svg className="how-curve" aria-hidden="true" focusable="false">
        <path className="how-curve-path" data-fig-curve="" />
      </svg>
      {children}
    </div>
  );
}
