import { Box, Text } from "ink";
import { ink, symbols } from "../theme/index.js";

export interface MarqueeItem {
  label: string;
  action: string;
}

interface MarqueeProps {
  items: MarqueeItem[];
  /** Available width in columns. */
  width: number;
}

/**
 * A status line showing the current hint. Static — shows the first item,
 * truncated to width. No cycling.
 */
export function Marquee({ items, width }: MarqueeProps) {
  const item = items[0];

  return (
    <Box width={width}>
      <Text color={ink.faint}>{symbols.diamond} </Text>
      <Text color={ink.muted}>{item?.label ?? ""}</Text>
      <Text color={ink.faint}>{`   ${item?.action ?? ""}`}</Text>
      {item?.label === "q quit" ? (
        <Text color={ink.faint}>{"  |  q quits"}</Text>
      ) : null}
    </Box>
  );
}
