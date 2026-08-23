/** Word-wrap a plain-text string to `width` columns. */
export function wrapText(text: string, width: number): string[] {
  const w = Math.max(width, 10);
  const out: string[] = [];

  for (const rawLine of text.split("\n")) {
    if (rawLine.length === 0) {
      out.push("");
      continue;
    }

    let current = "";
    for (const word of rawLine.split(" ")) {
      let rest = word;
      // Hard-split words longer than the width.
      while (rest.length > w) {
        if (current) {
          out.push(current);
          current = "";
        }
        out.push(rest.slice(0, w));
        rest = rest.slice(w);
      }
      if (current.length === 0) {
        current = rest;
      } else if (current.length + 1 + rest.length <= w) {
        current += ` ${rest}`;
      } else {
        out.push(current);
        current = rest;
      }
    }
    out.push(current);
  }

  return out;
}
