import { Box, Text } from "ink";
import { ink, symbols } from "../theme/index.js";

interface ScrollIndicatorProps {
  fraction: number; // 0..1
  height: number;
  label?: string;
}

/** Thin scroll rail on the right edge with an optional % label. */
export function ScrollIndicator({ fraction, height, label }: ScrollIndicatorProps) {
  const track = Math.max(height - 2, 1);
  const thumb = Math.max(Math.round(track * 0.15), 1);
  const pos = Math.min(Math.round(fraction * (track - thumb)), track - thumb);

  return (
    <Box flexDirection="column" alignItems="center">
      <Text color={ink.faint}>{symbols.arrowUp}</Text>
      {Array.from({ length: track }, (_, i) => {
        const on = i >= pos && i < pos + thumb;
        return (
          <Text key={i} color={on ? ink.text : ink.faint}>
            {on ? "│" : "·"}
          </Text>
        );
      })}
      <Text color={ink.faint}>{symbols.arrowDown}</Text>
      {label ? <Text color={ink.faint}>{label}</Text> : null}
    </Box>
  );
}
