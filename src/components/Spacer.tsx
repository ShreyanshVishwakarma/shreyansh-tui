import { Box, Text } from "ink";
import { space } from "../theme/index.js";

/** Vertical whitespace with a fixed row count. */
export function Spacer({ rows = 1 }: { rows?: number }) {
  return (
    <Box flexDirection="column" height={rows}>
      {Array.from({ length: rows }, (_, i) => (
        <Text key={i}>{" ".repeat(space.xs)}</Text>
      ))}
    </Box>
  );
}

/** A single blank line. */
export function Blank() {
  return <Text> </Text>;
}
