import { Box, Text } from "ink";
import { useState } from "react";
import { ink, space } from "../theme/index.js";
import { profile } from "../data/profile.js";
import { Pill } from "./Pill.js";
import { useClickableRect } from "../hooks/useClickableRect.js";

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

interface TopBarProps {
  wordmark?: string;
  /** Right-side utility cluster (e.g. help/quit hints). */
  utilities?: string[];
}

/**
 * Top navigation — wordmark on the left, utilities on the right.
 * Static; no blinking caret.
 */
export function TopBar({ wordmark, utilities }: TopBarProps) {
  return (
    <Box width="100%" justifyContent="space-between">
      <Box>
        <Text color={ink.text} bold>
          {wordmark ?? profile.handle}
        </Text>
      </Box>

      <Box>
        {utilities?.map((u, i) => (
          <Box key={i}>
            {i > 0 ? <Text color={ink.faint}>{"  |  "}</Text> : null}
            <Text color={ink.muted}>{u}</Text>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

interface TabBarProps {
  tabs: TabItem[];
  activeId: string;
  /** Content width (tabs are centered within it). */
  width: number;
  /** Hovered tab id (for hover styling). */
  hoveredId?: string | null;
  /** Fired when a tab is clicked (mouse). */
  onSelectTab?(id: string): void;
}

/**
 * Pill navigation — outlined controls, centered over the content column.
 * The active tab is emphasized with bold text; no filled background.
 * Each pill registers its measured rect for mouse hit-testing.
 */
export function TabBar({ tabs, activeId, width, hoveredId, onSelectTab }: TabBarProps) {
  return (
    <Box width={width} justifyContent="center">
      {tabs.map((tab, i) => {
        const active = tab.id === activeId;
        const hovered = !active && hoveredId === tab.id;
        const [hovering, setHovering] = useState(false);
        const ref = useClickableRect(`tab-${tab.id}`, () => onSelectTab?.(tab.id), setHovering);
        const displayHover = hovered || hovering;
        const variant = active ? "active" : displayHover ? "hover" : "outline";
        return (
          <Box key={tab.id} ref={ref} marginRight={i < tabs.length - 1 ? space.sm : 0}>
            <Pill variant={variant}>
              {tab.label}
              {tab.count !== undefined ? (
                <Text color={active ? ink.secondary : ink.faint}> {tab.count}</Text>
              ) : null}
            </Pill>
          </Box>
        );
      })}
    </Box>
  );
}
