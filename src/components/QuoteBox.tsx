import { Box, Text } from "ink";
import { ink } from "../theme/index.js";
import { wrapText } from "../utils/wrap.js";

interface QuoteBoxProps {
  text: string;
  author: string;
  /** Content width. */
  width: number;
}

/**
 * A framed quote card:
 *   ╭───────────────────╮
 *   │ " text             │
 *   │        — author    │
 *   ╰───────────────────╯
 */
export function QuoteBox({ text, author, width }: QuoteBoxProps) {
  // Frame width = box width; interior (between │ borders) is frame - 2.
  const frame = Math.max(width - 2, 14);
  const interior = frame - 2;
  // First line carries `" `; continuation lines carry `  `.
  const wrapWidth = Math.max(interior - 2, 8);
  const lines = wrapText(text, wrapWidth);
  const textWidth = Math.max(...lines.map((l) => l.length), author.length + 2);
  const padTo = Math.min(textWidth, interior - 2);

  const edge = (left: string, right: string) => (
    <Text color={ink.borderStrong}>
      {left}
      {"─".repeat(frame)}
      {right}
    </Text>
  );

  const body = (content: string) => {
    const visible = content.length;
    const pad = Math.max(0, interior - 2 - visible);
    return (
      <Text>
        <Text color={ink.borderStrong}>│</Text>
        <Text> </Text>
        <Text>{content}</Text>
        <Text>{" ".repeat(pad)}</Text>
        <Text color={ink.borderStrong}> │</Text>
      </Text>
    );
  };

  return (
    <Box flexDirection="column">
      {edge("╭", "╮")}
      {lines.map((line, i) => (
        <Box key={i}>
          {body(i === 0 ? `" ${line.padEnd(padTo)}` : `  ${line.padEnd(padTo)}`)}
        </Box>
      ))}
      <Box>{body(`— ${author}`.padStart(padTo + 4))}</Box>
      {edge("╰", "╯")}
    </Box>
  );
}
