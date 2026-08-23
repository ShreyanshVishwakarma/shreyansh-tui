import { Box, Text } from "ink";
import type { ReactNode } from "react";
import { collection } from "../data/collection.js";
import { ink, space, symbols } from "../theme/index.js";
import { SectionLabel } from "../components/SectionLabel.js";

export interface CollectionRow {
  type: "category" | "item";
  categoryIndex: number;
  itemIndex?: number;
  name: string;
  note: string;
  url?: string;
  expanded: boolean;
}

/** Flatten the collection tree into navigable rows. */
export function flattenCollection(expanded: boolean[]): CollectionRow[] {
  const rows: CollectionRow[] = [];
  collection.forEach((category, ci) => {
    const isOpen = expanded[ci] ?? false;
    rows.push({
      type: "category",
      categoryIndex: ci,
      name: category.label,
      note: `${category.items.length} ${category.items.length === 1 ? "entry" : "entries"}`,
      expanded: isOpen,
    });
    if (isOpen) {
      for (const [ii, item] of category.items.entries()) {
        rows.push({
          type: "item",
          categoryIndex: ci,
          itemIndex: ii,
          name: item.name,
          note: item.note,
          url: item.url,
          expanded: true,
        });
      }
    }
  });
  return rows;
}

export function initialExpanded(): boolean[] {
  return collection.map((_, i) => i === 0);
}

interface CollectionProps {
  rows: CollectionRow[];
  selectedRow: number;
  width: number;
  /** Hovered row index (for hover styling). */
  hoveredIndex?: number | null;
}

/** A personal shelf — collapsible categories with quiet entries. */
export function Collection({
  rows,
  selectedRow,
  width,
  hoveredIndex,
}: CollectionProps) {
  const w = Math.max(width - 8, 40);

  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingTop={space.xs}>
      <SectionLabel marker={symbols.diamond}>The shelf</SectionLabel>
      <Box flexDirection="column" marginTop={space.sm} width={w}>
        {rows.map((row, i) => (
          <Box key={`${row.categoryIndex}-${row.itemIndex ?? "c"}`} flexDirection="column">
            {renderRow(row, i === selectedRow, i === hoveredIndex && i !== selectedRow, w)}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function renderRow(row: CollectionRow, selected: boolean, hovered: boolean, width: number): ReactNode {
  if (row.type === "category") {
    const marker = row.expanded ? symbols.caretDown : symbols.caretRight;
    return (
      <Box>
        <Text color={selected ? ink.text : ink.faint} bold={selected}>
          {marker} {" "}
        </Text>
        <Text color={selected ? ink.text : ink.muted} bold={selected || hovered}>
          {row.name}
        </Text>
        <Text color={ink.faint}>{"  "}{row.note}</Text>
      </Box>
    );
  }
  const link = row.url ? ` ${symbols.link}` : "";
  const nameMax = Math.max(Math.floor(width * 0.45), 10);
  const name = row.name.length > nameMax ? row.name.slice(0, nameMax - 1) + symbols.ellipsis : row.name;
  const noteMax = Math.max(width - nameMax - 8, 8);
  const note = row.note.length > noteMax ? row.note.slice(0, noteMax - 1) + symbols.ellipsis : row.note;
  return (
    <Box>
      <Box width={4}>
        <Text color={ink.faint}>{"─"}</Text>
      </Box>
      <Box width={nameMax}>
        <Text color={selected ? ink.text : ink.secondary} bold={selected || hovered}>
          {name}
          {link}
        </Text>
      </Box>
      <Text color={ink.muted}>{note}</Text>
    </Box>
  );
}