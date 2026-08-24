import { Box, Text } from "ink";
import { ink, symbols } from "../theme/index.js";
import type { MarqueeItem } from "./Marquee.js";
import { useClock } from "../hooks/useClock.js";

export type StatusMode = "NORMAL" | "LIST" | "READ" | "VIEW";

interface StatusBarProps {
  mode: StatusMode;
  position: string;
  items: MarqueeItem[];
  width: number;
}

/** Stable status line: mode and position on the left, contextual keys on the right. */
export function StatusBar({ mode, position, items, width }: StatusBarProps) {
  const time = useClock();
  const compact = width < 66;
  const maxHints = compact ? 1 : width < 92 ? 2 : 4;
  const hints = items.slice(0, maxHints);

  return (
    <Box width={width} justifyContent="space-between">
      <Box flexShrink={0}>
        <Text color={ink.accent} bold>{mode}</Text>
        <Text color={ink.faint}> {symbols.middot} </Text>
        <Text color={ink.secondary}>{position}</Text>
        {!compact ? <Text color={ink.faint}> {symbols.middot} </Text> : null}
        {!compact ? <Text color={ink.muted}>{time}</Text> : null}
      </Box>
      <Box flexShrink={1} marginLeft={1}>
        {hints.map((item, index) => (
          <Text key={`${item.label}-${item.action}`} color={index === 0 ? ink.secondary : ink.muted}>
            {index > 0 ? <Text color={ink.faint}>  {symbols.middot}  </Text> : null}
            {item.label}
          </Text>
        ))}
      </Box>
    </Box>
  );
}
