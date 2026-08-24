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
  /** Quiet session context, such as the active portfolio lens. */
  context?: string;
  /** Right-side utility cluster (e.g. help/quit hints). */
  utilities?: string[];
  onUtilityClick?(utility: string): void;
}

/**
 * Top navigation — wordmark on the left, utilities on the right.
 * Static; no blinking caret.
 */
export function TopBar({ wordmark, context, utilities, onUtilityClick }: TopBarProps) {
  return (
    <Box width="100%" justifyContent="space-between">
      <Box>
        <Text color={ink.text} bold>
          {wordmark ?? profile.handle}
        </Text>
      </Box>

      <Box>
        {context ? <Text color={ink.faint}>{context}</Text> : null}
        {context && utilities && utilities.length > 0 ? <Text color={ink.faint}>{"  |  "}</Text> : null}
        {utilities?.map((utility, i) => (
          <Box key={utility}>
            {i > 0 ? <Text color={ink.faint}>{"  |  "}</Text> : null}
            <Utility label={utility} onClick={() => onUtilityClick?.(utility)} />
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
  compact?: boolean;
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
export function TabBar({ tabs, activeId, width, compact = false, hoveredId, onSelectTab }: TabBarProps) {
  return (
    <Box width={width} justifyContent="center">
      {tabs.map((tab, i) => (
        <Tab
          key={tab.id}
          tab={tab}
          active={tab.id === activeId}
          hovered={!compact && hoveredId === tab.id}
          compact={compact}
          marginRight={i < tabs.length - 1 ? space.xxs : 0}
          onSelect={() => onSelectTab?.(tab.id)}
        />
      ))}
    </Box>
  );
}

function Utility({ label, onClick }: { label: string; onClick(): void }) {
  const [hovering, setHovering] = useState(false);
  const ref = useClickableRect(`utility-${label}`, onClick, setHovering);
  return (
    <Box ref={ref}>
      <Text color={hovering ? ink.accent : ink.muted} bold={hovering}>{label}</Text>
    </Box>
  );
}

function Tab({
  tab,
  active,
  hovered,
  compact,
  marginRight,
  onSelect,
}: {
  tab: TabItem;
  active: boolean;
  hovered: boolean;
  compact: boolean;
  marginRight: number;
  onSelect(): void;
}) {
  const [hovering, setHovering] = useState(false);
  const ref = useClickableRect(`tab-${tab.id}`, onSelect, setHovering);
  const variant = active ? "active" : hovered || hovering ? "hover" : "outline";
  return (
    <Box ref={ref} marginRight={marginRight}>
      <Pill variant={variant}>
        {compact ? compactLabel(tab.label) : tab.label}
        {!compact && tab.count !== undefined ? (
          <Text color={active ? ink.secondary : ink.faint}> {tab.count}</Text>
        ) : null}
      </Pill>
    </Box>
  );
}

function compactLabel(label: string): string {
  const labels: Record<string, string> = {
    home: "home",
    projects: "work",
    blogs: "notes",
    about: "about",
  };
  return labels[label] ?? label;
}
