/*
 * The rounded car from the prototype's Transportation service tile, in tile units (the tile is
 * 400 x 300). The service tile draws it as is; the Transportation scene scales it up and opens
 * its rear door, which hinges on its front (left) edge at x 268.
 */
import { C } from "@/lib/brand";

export const CAR_DOOR = {
  /** Hinge (front edge) and handle, in tile units. */
  hinge: 268,
  handle: [313, 188] as const,
  /** Bottom of the door opening: the sill. */
  sill: 220,
  /** The opening, also the door's outline. */
  outline: "M268 142H292C306 142 320 152 326 170V214Q326 220 320 220H274Q268 220 268 214Z",
  /** The door window, cut out of the door so whoever sits inside shows through. */
  window: "M274 148H290C302 148 312 156 316 170H274Z",
} as const;

/** Body, cabin and front window; `glass` is the panel color seen through the window. */
export function CarBody({ glass }: { glass: string }) {
  return (
    <>
      <rect x="150" y="176" width="210" height="62" rx="24" fill={C.cream} />
      <path d="M196 180c8-34 26-46 62-46h30c26 0 40 16 46 46z" fill={C.cream} />
      <path d="M214 176c6-20 18-28 40-28h8v28z" fill={glass} />
    </>
  );
}

export function CarWheels() {
  return (
    <>
      <circle cx="202" cy="240" r="22" fill={C.deep} />
      <circle cx="312" cy="240" r="22" fill={C.deep} />
      <circle cx="202" cy="240" r="8" fill={C.sand} />
      <circle cx="312" cy="240" r="8" fill={C.sand} />
    </>
  );
}

/** The door, closed, with its window cut out and a handle. */
export function CarDoor() {
  return (
    <>
      <path d={CAR_DOOR.outline + CAR_DOOR.window} fill={C.cream} fillRule="evenodd" stroke={C.creamFar} strokeWidth="1.2" />
      <rect x="306" y="186" width="14" height="4" rx="2" fill={C.deep} />
    </>
  );
}

/** The whole car as the service tile shows it: door closed, glass in `glass`. */
export function CarTile({ glass }: { glass: string }) {
  return (
    <>
      <CarBody glass={glass} />
      <path d="M274 148h14c16 0 26 10 30 28h-44z" fill={glass} />
      <CarWheels />
    </>
  );
}
