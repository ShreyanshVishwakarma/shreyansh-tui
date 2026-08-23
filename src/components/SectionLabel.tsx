import { Box, Text } from "ink";
import type { ReactNode } from "react";
import { ink } from "../theme/index.js";

interface SectionLabelProps {
  children: ReactNode;
  /** Uppercase the label. */
  uppercase?: boolean;
  /** Optional leading marker. */
  marker?: string;
  withRule?: boolean;
}

/** Uppercase micro-label used to head sections — small, quiet, editorial. */
export function SectionLabel({
  children,
  uppercase = true,
  marker,
  withRule = false,
}: SectionLabelProps) {
  const text =
    typeof children === "string" && uppercase ? children.toUpperCase() : children;
  return (
    <Box>
      {marker !== undefined ? (
        <Text color={ink.faint}>{marker} </Text>
      ) : null}
      <Text color={ink.muted}>{text}</Text>
      {withRule ? <Text color={ink.faint}>{"  "}{"─".repeat(40)}</Text> : null}
    </Box>
  );
}
