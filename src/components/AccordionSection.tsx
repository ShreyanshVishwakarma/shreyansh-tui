import { Box, Text } from "ink";
import type { ReactNode } from "react";
import { useState } from "react";
import { ink, symbols } from "../theme/index.js";
import { useClickableRect } from "../hooks/useClickableRect.js";

interface AccordionSectionProps {
  id: string;
  label: string;
  meta?: string;
  open: boolean;
  focused?: boolean;
  /** Content width for the dotted rule fill. */
  width: number;
  onToggle(): void;
  children?: ReactNode;
}

/**
 * A collapsible editorial section. Header row:
 *   ▸  label ──────────────── meta
 * The chevron and label light up when focused or hovered. When open, the
 * children render below. The header registers its measured rect so clicks
 * toggle the section; keyboard focus is driven by the parent.
 */
export function AccordionSection({
  id,
  label,
  meta = "",
  open,
  focused = false,
  width,
  onToggle,
  children,
}: AccordionSectionProps) {
  const [hovering, setHovering] = useState(false);
  const ref = useClickableRect(`section-${id}`, onToggle, setHovering);
  const lit = focused || hovering;

  // Compute the dotted rule fill so the meta sits at the right edge.
  const lead = 2 + 1 + label.length + 1; // chevron + indent + label + space
  const room = Math.max(0, width - lead - 1 - meta.length);
  const rule = meta ? Math.max(2, room) : Math.max(2, width - lead);

  return (
    <Box flexDirection="column" width={width}>
      <Box ref={ref} width={width}>
        <Text>
          <Text color={lit ? ink.text : ink.faint}>{open ? symbols.caretDown : symbols.caretRight}</Text>
          <Text> </Text>
          <Text color={lit ? ink.text : ink.muted} bold={lit || open}>
            {label}
          </Text>
          <Text color={ink.faint}>{` ${"─".repeat(Math.max(rule, 0))}`}</Text>
          {meta ? <Text color={ink.faint}>{` ${meta}`}</Text> : null}
        </Text>
      </Box>
      {open ? (
        <Box marginTop={1} flexDirection="column">
          {children}
        </Box>
      ) : null}
    </Box>
  );
}
