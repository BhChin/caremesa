/*
 * Figure jobs: what the caregiver does on the page. A page registers a job on one of its own
 * elements with useFigureJob() (through slots.tsx); the FigureLayer, mounted once in the root layout,
 * does the rest. The layer never changes a page's markup or layout.
 *
 * Scroll moments, pure functions of scroll progress (moments.ts):
 *   walkPath     home How it works: walks the tip of the S-curve drawn down between the steps
 *   setButton    the closing block on home and the service pages: from 1024px wide, walks in along the
 *                form card's top edge, sets its button into the form, and steps back out to the corner;
 *                narrower, walks in along the edge to the corner (as standOn)
 *   standOn      home's cost band: walks in along the band's top edge to its right end and stands
 * Timed:
 *   walkSteps    /request: a small caregiver walks along the progress bar to the current step
 *
 * Rules for every moment: the whole caregiver shows, at most 170px tall (120 on phones), on a line or
 * edge the visitor can see, and over no heading, card or paragraph. The layer takes their height from
 * the room the layout has anyway, and leaves a moment out where there is too little (layer.ts).
 */
import { useEffect, useRef, type RefObject } from "react";

export type JobSpec =
  | { type: "walkPath" }
  | { type: "setButton" }
  | { type: "standOn" }
  | { type: "walkSteps"; step: number; steps: number };

export type Job = { id: number; el: HTMLElement; spec: JobSpec };

type Listener = { add(job: Job): void; remove(job: Job): void; update(job: Job): void };

const jobs = new Set<Job>();
let listener: Listener | null = null;
let nextId = 1;

export function registerJob(el: HTMLElement, spec: JobSpec): Job {
  const job = { id: nextId++, el, spec };
  jobs.add(job);
  listener?.add(job);
  return job;
}

export function unregisterJob(job: Job) {
  if (!jobs.delete(job)) return;
  listener?.remove(job);
}

export function updateJob(job: Job, spec: JobSpec) {
  job.spec = spec;
  if (jobs.has(job)) listener?.update(job);
}

/** The layer attaches here. Jobs registered before it mounted are handed over at once. */
export function attachLayer(l: Listener) {
  listener = l;
  jobs.forEach((j) => l.add(j));
  return () => {
    if (listener === l) listener = null;
  };
}

/** Register a figure job on the element in `ref` for as long as the component is mounted. Null: none. */
export function useFigureJob(ref: RefObject<HTMLElement | null>, spec: JobSpec | null) {
  const job = useRef<Job | null>(null);
  const key = JSON.stringify(spec);

  useEffect(() => {
    const el = ref.current;
    if (!el || key === "null") return;
    const j = registerJob(el, JSON.parse(key) as JobSpec);
    job.current = j;
    return () => {
      unregisterJob(j);
      job.current = null;
    };
    // Registered once per element; later changes go through updateJob below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);

  useEffect(() => {
    if (job.current && JSON.stringify(job.current.spec) !== key) updateJob(job.current, JSON.parse(key) as JobSpec);
  }, [key]);
}
