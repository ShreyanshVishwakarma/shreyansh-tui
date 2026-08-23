import { Box, Text } from "ink";
import { useEffect, useState } from "react";
import { ink, symbols } from "../theme/index.js";
import { Marquee, type MarqueeItem } from "./Marquee.js";

export type StatusMode = "NORMAL" | "LIST" | "READ" | "VIEW";

interface StatusBarProps {
  mode: StatusMode;
  /** e.g. "3/5" or "42%" */
  position: string;
  items: MarqueeItem[];
  width: number;
}

function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function useClock(intervalMs = 30_000): string {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

/** Bottom status line: mode · position · clock on the left, rotating hints on the right. */
export function StatusBar({ mode, position, items, width }: StatusBarProps) {
  const time = useClock();

  const left = (
    <Box>
      <Text color={ink.text} bold>
        {mode}
      </Text>
      <Text color={ink.faint}>{"  "}{symbols.middot}{"  "}</Text>
      <Text color={ink.secondary}>{position}</Text>
      <Text color={ink.faint}>{"  "}{symbols.middot}{"  "}</Text>
      <Text color={ink.muted}>{time}</Text>
    </Box>
  );

  const leftText = `${mode}  ·  ${position}  ·  ${time}`;
  const leftWidth = Math.min(leftText.length, 24) + 4;

  return (
    <Box width={width}>
      <Box width={leftWidth}>{left}</Box>
      <Box flexGrow={1}>
        <Marquee items={items} width={Math.max(width - leftWidth - 2, 10)} />
      </Box>
    </Box>
  );
}
