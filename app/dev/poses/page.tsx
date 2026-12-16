import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { C } from "@/lib/brand";
import { POSE_SPECS, S, walk, type PoseName } from "@/components/figure/poses";
import { carryStand, walkCarry, walkPull } from "@/components/figure/rig";
import { StillFigure } from "@/components/figure/Still";
import type { Pose } from "@/components/figure/poses";

export const metadata: Metadata = {
  title: "Pose contact sheet",
  robots: { index: false },
};

/** Development only: every pose in the table, and the walking variants the figure layer uses. */
const EXTRA: [string, Pose][] = [
  ["walk(0)", walk(0)],
  ["walk(PI/2)", walk(Math.PI / 2)],
  ["walkCarry(0)", walkCarry(0)],
  ["walkPull(0)", walkPull(0)],
  ["carryStand", carryStand],
];

function Frame({ name, pose }: { name: string; pose: Pose }) {
  return (
    <figure className="overflow-hidden rounded-[20px] bg-white">
      <svg viewBox="-260 -330 520 580" className="block w-full bg-cream" aria-hidden="true">
        <line x1="-260" x2="260" y1="215" y2="215" stroke={C.deep} strokeOpacity=".2" strokeWidth="3" />
        <StillFigure pose={pose} x={0} y={0} sc={1} col={{ body: C.green, far: C.greenFar }} />
      </svg>
      <figcaption className="px-4 py-3 font-mono text-[16px] font-semibold text-ink">{name}</figcaption>
    </figure>
  );
}

export default function PoseSheet() {
  if (process.env.NODE_ENV === "production") notFound();
  const names = Object.keys(POSE_SPECS) as PoseName[];
  return (
    <main id="main" className="wrap py-16">
      <h1 className="display h2 text-deep">Pose contact sheet</h1>
      <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
        {names.map((n) => (
          <li key={n}>
            <Frame name={n} pose={S[n]} />
          </li>
        ))}
        {EXTRA.map(([n, p]) => (
          <li key={n}>
            <Frame name={n} pose={p} />
          </li>
        ))}
      </ul>
    </main>
  );
}
