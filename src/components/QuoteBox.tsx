import { Box, Text } from "ink";
import { ink } from "../theme/index.js";
import { wrapText } from "../utils/wrap.js";

interface QuoteBoxProps {
  text: string;
  author: string;
  /** Total box width. */
  width: number;
}

/**
 * A framed quote card — borders always align:
 *   ╭─────────────────────╮
 *   │ " text               │
 *   │        — author      │
 *   ╰─────────────────────╯
 */
export function QuoteBox({ text, author, width }: QuoteBoxProps) {
  const boxWidth = Math.max(width, 16);
  const inner = boxWidth - 2; // chars between the vertical borders

  // First line carries `" `; continuation lines carry `  `.
  const wrapWidth = Math.max(inner - 2, 8);
  const lines = wrapText(text, wrapWidth);
  const textWidth = Math.max(...lines.map((l) => l.length), author.length + 2);
  const contentWidth = Math.min(textWidth, inner - 2);

  const edge = (left: string, right: string) => (
    <Text color={ink.borderStrong}>
      {left}
      {"─".repeat(inner)}
      {right}
    </Text>
  );

  const body = (content: string) => (
    <Text>
      <Text color={ink.borderStrong}>│</Text>
      <Text>{content.padEnd(inner)}</Text>
      <Text color={ink.borderStrong}>│</Text>
    </Text>
  );

  return (
    <Box flexDirection="column">
      {edge("╭", "╮")}
      {lines.map((line, i) => (
        <Box key={i}>{body(`${i === 0 ? '"' : " "} ${line.padEnd(contentWidth)}`)}</Box>
      ))}
      <Box>{body(`— ${author}`.padStart(contentWidth + 4))}</Box>
      {edge("╰", "╯")}
    </Box>
  );
}
