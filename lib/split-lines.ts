/*
 * Split a headline into its rendered lines, each in a mask, for the line-by-line rise
 * (components/motion/ScrollMotion.tsx). Client only.
 *
 * - The lines are found from the layout as it is (fonts loaded, `text-wrap: balance` applied), so the
 *   split headline wraps exactly as the whole one did. Split again after a resize.
 * - The full headline stays the heading's accessible name (aria-label); the split pieces are hidden
 *   from screen readers.
 * - An element inside the headline (the script accent <em>) is kept whole, as one word.
 * - `undo` puts the heading's own original nodes back, so React's references stay valid.
 */
export type Split = {
  /** The rising part of each line (inside its mask). */
  lines: HTMLElement[];
  /** The script accent, if any, and the index of its line. */
  em: HTMLElement | null;
  emLine: number;
  undo(): void;
};

export function splitLines(h: HTMLElement): Split | null {
  const original = [...h.childNodes];
  const label = (h.textContent ?? "").replace(/\s+/g, " ").trim();
  if (!label) return null;

  // 1. Words as spans (elements whole), spaces as text, to read which line each lands on.
  const tokens: (Node | " ")[] = [];
  for (const n of original) {
    if (n.nodeType === Node.TEXT_NODE) {
      for (const part of (n.textContent ?? "").split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) tokens.push(" ");
        else {
          const w = document.createElement("span");
          w.textContent = part;
          tokens.push(w);
        }
      }
    } else if (n.nodeType === Node.ELEMENT_NODE) tokens.push(n);
  }
  h.replaceChildren(...tokens.map((t) => (t === " " ? document.createTextNode(" ") : t)));

  // A word starts a new line when its middle is below the current line's box. (The script accent is
  // an inline-block of another size: its top is not the line's top, but its middle is on the line.)
  const lines: Node[][] = [];
  let bottom = -Infinity;
  for (const t of tokens) {
    if (t === " ") continue;
    const r = (t as HTMLElement).getBoundingClientRect();
    const mid = (r.top + r.bottom) / 2;
    if (!lines.length || mid > bottom) {
      lines.push([]);
      bottom = r.bottom;
    } else bottom = Math.max(bottom, r.bottom);
    lines[lines.length - 1].push(t);
  }

  // 2. One mask per line, the words back in it as text (the accent stays an element).
  const inner: HTMLElement[] = [];
  let em: HTMLElement | null = null;
  let emLine = 0;
  const masks = lines.map((words, i) => {
    const mask = document.createElement("span");
    mask.className = "split-line";
    mask.setAttribute("aria-hidden", "true");
    const rise = document.createElement("span");
    rise.className = "split-inner";
    words.forEach((w, j) => {
      if (j) rise.append(" ");
      const el = w as HTMLElement;
      if (el.tagName === "SPAN" && !el.className && !el.children.length && !original.includes(el)) rise.append(el.textContent ?? "");
      else {
        rise.append(el);
        if (el.tagName === "EM") {
          em = el;
          emLine = i;
        }
      }
    });
    // A trailing space (it hangs, so it takes no room): copying or finding the headline still reads as words.
    if (i < lines.length - 1) rise.append(" ");
    mask.append(rise);
    inner.push(rise);
    return mask;
  });
  h.replaceChildren(...masks);
  const hadLabel = h.hasAttribute("aria-label");
  if (!hadLabel) h.setAttribute("aria-label", label);
  h.dataset.split = String(lines.length);

  return {
    lines: inner,
    em,
    emLine,
    undo() {
      h.replaceChildren(...original);
      if (!hadLabel) h.removeAttribute("aria-label");
      delete h.dataset.split;
    },
  };
}
