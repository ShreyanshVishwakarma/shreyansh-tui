import { Text } from "ink";
import { ink, symbols } from "../theme/index.js";

interface LinkButtonProps {
  label: string;
  /** Emphasize (used for keyboard-focused links). */
  focused?: boolean;
}

/**
 * A link button rendered as `[ label ↗ ]`. Hover/focus emphasis is driven
 * by the parent (mouse hit-testing lives in App); this stays presentational.
 */
export function LinkButton({ label, focused = false }: LinkButtonProps) {
  return (
    <Text color={focused ? ink.text : ink.muted} bold={focused}>
      {` [ ${label} ${symbols.link} ] `}
    </Text>
  );
}
