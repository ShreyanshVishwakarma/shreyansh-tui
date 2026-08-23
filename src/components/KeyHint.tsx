import { Box, Text } from "ink";
import { ink } from "../theme/index.js";

interface KeyHintProps {
  keys: string[];
  label?: string;
  /** Add a separator between this hint and the previous one. */
  separator?: boolean;
}

/** A keyboard hint: faint key + muted label. */
export function KeyHint({ keys, label, separator = false }: KeyHintProps) {
  return (
    <Box>
      {separator ? <Text color={ink.faint}>{"  ·  "}</Text> : null}
      {keys.map((k, i) => (
        <Box key={k}>
          {i > 0 ? <Text> </Text> : null}
          <Text color={ink.muted}>{k}</Text>
        </Box>
      ))}
      {label ? <Text color={ink.secondary}>{"  "}{label}</Text> : null}
    </Box>
  );
}
