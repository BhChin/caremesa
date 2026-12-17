/*
 * The site's three typefaces, named in this file and nowhere else. To swap one, change its import
 * and its call here; nothing else in the project names a font.
 *
 *   heading  every h1, h2 and h3, and the large phone number in the closing block
 *   body     everything else: running text, the nav, buttons, labels, forms
 *   accent   one script word per page, in its main heading
 *
 * Each is self-hosted by next/font (no request to Google at run time) and exposed as a CSS variable
 * that app/globals.css maps onto the type system (--font-display, --font-sans, --font-script).
 */
import { Figtree, Kaushan_Script, Young_Serif } from "next/font/google";

/** Young Serif (OFL): one weight. Headings are set at 400 and never synthesized bolder. */
const heading = Young_Serif({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

/** Figtree (OFL), variable: 400 for text, 500 for the nav, 600 for buttons and labels. */
const body = Figtree({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

/** Kaushan Script: the accent word. */
const accent = Kaushan_Script({
  variable: "--font-accent",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

/** The class names that put the three variables on <html>. */
export const FONT_VARIABLES = `${heading.variable} ${body.variable} ${accent.variable}`;
