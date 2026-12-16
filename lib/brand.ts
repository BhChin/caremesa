/** Brand colors, for SVG fills and strokes. Keep in step with the @theme tokens in app/globals.css. */
export const C = {
  orange: "#F2961F",
  green: "#039146",
  deep: "#064d2a",
  cream: "#FFF6E8",
  sand: "#F3DDB8",
  peach: "#F7C98B",
  ink: "#1f2a24",
  /* Slightly darker shades for a figure's far-side limbs, from the prototype. */
  greenFar: "#027a3b",
  deepFar: "#043d21",
  creamFar: "#EADFCB",
  peachFar: "#E9B777",
  /* Green for panels that carry body text: cream on it is 4.7:1 (on brand green 3.8:1). */
  greenPanel: "#02803d",
  /* Scene props, from the prototype. */
  greenProp: "#02803d",
  deepProp: "#0b6b3a",
  deepShadow: "#053f22",
} as const;
