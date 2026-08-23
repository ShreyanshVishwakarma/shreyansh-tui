import { Box, Text } from "ink";
import { ink, symbols } from "../theme/index.js";

interface DividerProps {
  /** Label rendered on the right side of the rule. */
  label?: string;
  /** Override the rule character (defaults to a hairline ─). */
  char?: string;
  /** Exact width of the rule in columns. */
  width: number;
  color?: string;
  /** Render small end-caps (┌─ ┐ feel) for a framed editorial rule. */
  ends?: boolean;
}

/** A thin horizontal rule of exact width, optionally carrying a right-aligned label. */
export function Divider({
  label,
  char = "─",
  width,
  color = ink.border,
  ends = false,
}: DividerProps) {
  const w = Math.max(width, 4);
  if (label !== undefined) {
    const side = "  ";
    const fill = Math.max(w - side.length - label.length - 2, 1);
    return (
      <Box width={w}>
        <Text color={color}>{char.repeat(2)} </Text>
        <Text color={ink.muted}>{label}</Text>
        <Text color={color}>{` ${char.repeat(fill)}`}</Text>
      </Box>
    );
  }
  if (ends) {
    return (
      <Box width={w}>
        <Text color={color}>{`┌${char.repeat(Math.max(w - 2, 0))}┐`}</Text>
      </Box>
    );
  }
  return (
    <Box width={w}>
      <Text color={color}>{char.repeat(w)}</Text>
    </Box>
  );
}

/** A separator dot between inline metadata. */
export function Dot({ color = ink.faint }: { color?: string }) {
  return <Text color={color}>{symbols.middot}</Text>;
}
