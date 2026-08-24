import { Box, Text } from "ink";
import { useMemo } from "react";
import { parseMarkdown } from "../utils/markdown.js";
import { wrapText } from "../utils/wrap.js";
import { chalk, symbols } from "../theme/index.js";

export type LineKind =
  | "h1"
  | "h2"
  | "h3"
  | "body"
  | "bold"
  | "code"
  | "quote"
  | "bullet"
  | "detail"
  | "rule"
  | "meta";

export interface StyledLine {
  text: string;
  kind: LineKind;
  /** Optional two-tone rendering: label + value, like the rest of the UI. */
  label?: string;
  value?: string;
  /** Optional trailing hint (e.g. a key hint) rendered faint. */
  tail?: string;
}

export function blank(): StyledLine {
  return { text: "", kind: "body" };
}

interface LinesViewProps {
  lines: StyledLine[];
}

export function LinesView({ lines }: LinesViewProps) {
  return (
    <Box flexDirection="column" paddingLeft={1} paddingRight={1}>
      {lines.map((line, i) => {
        if (line.kind === "rule") {
          return (
            <Text key={i} color={chalk.border}>
              {line.text || "─".repeat(1)}
            </Text>
          );
        }
        const label = line.label ?? "";
        const value = line.value;
        if (value !== undefined || line.tail !== undefined) {
          return (
            <Text key={i}>
              {prefixFor(line)}
              {label !== "" ? <Text color={chalk.muted}>{label}</Text> : null}
              <Text color={colorFor(line)} bold={isBold(line)}>
                {value ?? line.text}
              </Text>
              {line.tail !== undefined ? <Text color={chalk.faint}>{`  ${line.tail}`}</Text> : null}
            </Text>
          );
        }
        return (
          <Text key={i} color={colorFor(line)} bold={isBold(line)}>
            {prefixFor(line)}
            {line.text}
          </Text>
        );
      })}
    </Box>
  );
}

function isBold(line: StyledLine): boolean {
  return (
    line.kind === "h1" ||
    line.kind === "h2" ||
    line.kind === "h3" ||
    line.kind === "bold" ||
    line.kind === "detail"
  );
}

function colorFor(line: StyledLine): string | undefined {
  switch (line.kind) {
    case "h1":
    case "h2":
    case "detail":
      return chalk.text;
    case "h3":
    case "code":
    case "quote":
      return chalk.secondary;
    case "meta":
      return chalk.muted;
    default:
      return chalk.text;
  }
}

/** Leading glyph, rendered as part of the line with the same color. */
function prefixFor(line: StyledLine): string {
  switch (line.kind) {
    case "code":
      return "│ ";
    case "quote":
      return `  ${symbols.ring} `;
    case "bullet":
      return `  ${symbols.dot} `;
    default:
      return "";
  }
}

/** Render markdown source into styled terminal lines wrapped to width. */
export function useMarkdownLines(source: string, width: number): StyledLine[] {
  return useMemo(() => buildMarkdownLines(source, width), [source, width]);
}

export function buildMarkdownLines(
  source: string,
  width: number,
  options?: { skipFirstHeading?: boolean },
): StyledLine[] {
  const contentWidth = Math.max(width - 6, 20);
  const out: StyledLine[] = [];
  let previous: LineKind | null = null;
  let skippedFirstHeading = false;

  const gap = () => {
    if (out.length > 0 && previous !== null) out.push(blank());
  };

  for (const block of parseMarkdown(source)) {
    if (
      options?.skipFirstHeading &&
      !skippedFirstHeading &&
      block.kind === "heading" &&
      block.level === 1
    ) {
      skippedFirstHeading = true;
      continue;
    }
    switch (block.kind) {
      case "heading": {
        gap();
        const kind = block.level === 1 ? "h1" : block.level === 2 ? "h2" : "h3";
        for (const text of wrapText(block.text, contentWidth)) {
          out.push({ text, kind });
        }
        break;
      }
      case "paragraph":
        gap();
        for (const text of wrapText(block.text, contentWidth)) {
          out.push({ text, kind: "body" });
        }
        break;
      case "code": {
        gap();
        for (const text of wrapText(block.text, contentWidth - 2)) {
          out.push({ text: `  ${text}`, kind: "code" });
        }
        break;
      }
      case "list":
        gap();
        for (const item of block.items) {
          const [first, ...rest] = wrapText(item, contentWidth - 4);
          if (first !== undefined) out.push({ text: first, kind: "bullet" });
          for (const text of rest) {
            out.push({ text: `    ${text}`, kind: "body" });
          }
        }
        break;
      case "quote":
        gap();
        for (const text of wrapText(block.text, contentWidth - 4)) {
          out.push({ text, kind: "quote" });
        }
        break;
      case "rule":
        gap();
        out.push({ text: "─".repeat(contentWidth), kind: "rule" });
        break;
      default:
        break;
    }
    previous = out.length > 0 ? (out[out.length - 1]?.kind ?? null) : null;
  }

  while (out.length > 0 && out[out.length - 1]?.text === "") out.pop();
  return out;
}
