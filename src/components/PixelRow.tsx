import { Box, Text } from "ink";
import { ink } from "../theme/index.js";

/**
 * A pixel block fill — renders a row of '█' with a given color.
 * Used for selection highlights, level bars, and other 8-bit fills.
 */
export function PixelRow({
  count,
  color = ink.text,
}: {
  count: number;
  color?: string;
}) {
  return (
    <Box>
      {Array.from({ length: Math.max(count, 0) }, (_, i) => (
        <Text key={i} color={color}>
          █
        </Text>
      ))}
    </Box>
  );
}

/** A hairline-rule meter (level bar) using subtle block segments. */
export function Meter({
  value,
  max,
  width,
}: {
  value: number;
  max: number;
  width: number;
}) {
  const filled = Math.round((value / Math.max(max, 1)) * width);
  return (
    <Box width={width}>
      <Text color={ink.faint}>
        {Array.from({ length: width }, (_, i) => (i < filled ? "▰" : "▱")).join("")}
      </Text>
    </Box>
  );
}
