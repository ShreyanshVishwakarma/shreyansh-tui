import { Box, Text } from "ink";
import type { ReactNode } from "react";
import { useState } from "react";
import { collection } from "../data/collection.js";
import { ink, space, symbols } from "../theme/index.js";
import { SectionLabel } from "../components/SectionLabel.js";
import { useClickableRect } from "../hooks/useClickableRect.js";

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
  return collection.map(() => true);
}

interface CollectionProps {
  rows: CollectionRow[];
  selectedRow: number;
  width: number;
  onToggleRow(rowIndex: number): void;
  onOpenLink(url: string): void;
}

/**
 * The collection — a card grid. Each category renders as a bordered card
 * with its items as a chip grid. Cards flow into two columns; Enter toggles
 * a category, arrows move selection, `o`/click opens a linked item.
 */
export function Collection({
  rows,
  selectedRow,
  width,
  onToggleRow,
  onOpenLink,
}: CollectionProps) {
  const w = Math.max(width - 8, 40);
  const cols = 2;
  const colW = Math.floor((w - space.xs) / cols);

  const selectedCategory = rows[selectedRow]?.categoryIndex ?? 0;
  const selectedItem = rows[selectedRow]?.type === "item" ? rows[selectedRow] : null;

  // Row index of each category's header in the flattened list.
  const headerRows = new Map<number, number>();
  let rowCursor = 0;
  for (let ci = 0; ci < collection.length; ci++) {
    headerRows.set(ci, rowCursor);
    rowCursor += 1 + (rows.filter((r) => r.categoryIndex === ci && r.type === "item").length);
  }

  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingTop={space.xs}>
      <SectionLabel marker={symbols.diamond}>The shelf</SectionLabel>

      <Box flexDirection="row" marginTop={space.sm} gap={space.xs} width={w}>
        {[0, 1].map((col) => (
          <Box key={col} flexDirection="column" width={colW} gap={1}>
            {collection
              .map((cat, ci) => ({ cat, ci }))
              .filter(({ ci }) => ci % 2 === col)
              .map(({ cat, ci }) => {
                const isSel = ci === selectedCategory;
                const headerRow = headerRows.get(ci) ?? 0;
                const open = rows.find((r) => r.categoryIndex === ci)?.expanded ?? false;
                return (
                  <Card
                    key={cat.id}
                    label={cat.label}
                    note={`${cat.items.length} ${cat.items.length === 1 ? "entry" : "entries"}`}
                    open={open}
                    selected={isSel}
                    items={cat.items.map((item, ii) => ({
                      name: item.name,
                      note: item.note,
                      url: item.url,
                      selected: selectedItem?.itemIndex === ii && selectedItem.categoryIndex === ci,
                    }))}
                    width={colW}
                    onToggle={() => onToggleRow(headerRow)}
                    onOpenLink={onOpenLink}
                  />
                );
              })}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

interface CardProps {
  label: string;
  note: string;
  open: boolean;
  selected: boolean;
  items: Array<{ name: string; note: string; url?: string; selected: boolean }>;
  width: number;
  onToggle(): void;
  onOpenLink(url: string): void;
}

/** A category card: header row + chip grid of items. */
function Card({ label, note, open, selected, items, width, onToggle, onOpenLink }: CardProps) {
  const [hovering, setHovering] = useState(false);
  const ref = useClickableRect(`card-${label}`, onToggle, setHovering);
  const lit = selected || hovering;

  const body: ReactNode[] = [];
  if (open) {
    const half = Math.ceil(items.length / 2);
    const left = items.slice(0, half);
    const right = items.slice(half);
    const cellW = Math.max(Math.floor((width - 4) / 2), 10);
    for (let r = 0; r < Math.max(left.length, right.length); r++) {
      const l = left[r];
      const rr = right[r];
      body.push(
        <Box key={r} flexDirection="row">
          <Box width={cellW}>
            {l ? (
              <ItemChip
                name={l.name}
                note={l.note}
                url={l.url}
                selected={l.selected}
                cellWidth={cellW}
                onOpenLink={onOpenLink}
              />
            ) : null}
          </Box>
          <Box width={cellW}>
            {rr ? (
              <ItemChip
                name={rr.name}
                note={rr.note}
                url={rr.url}
                selected={rr.selected}
                cellWidth={cellW}
                onOpenLink={onOpenLink}
              />
            ) : null}
          </Box>
        </Box>,
      );
    }
  }

  return (
    <Box
      ref={ref}
      flexDirection="column"
      borderStyle="round"
      borderColor={lit ? ink.borderStrong : ink.border}
      width={width}
      paddingX={1}
      paddingY={1}
    >
      <Box justifyContent="space-between" width="100%">
        <Text color={lit ? ink.text : ink.secondary} bold={lit}>
          {open ? symbols.caretDown : symbols.caretRight} {label}
        </Text>
        <Text color={ink.faint}>{note}</Text>
      </Box>
      {body.length > 0 ? <Box flexDirection="column">{body}</Box> : null}
    </Box>
  );
}

interface ItemChipProps {
  name: string;
  note: string;
  url?: string;
  selected: boolean;
  /** Max width for the whole chip (name + note). */
  cellWidth: number;
  onOpenLink(url: string): void;
}

function ItemChip({ name, note, url, selected, cellWidth, onOpenLink }: ItemChipProps) {
  const [hovering, setHovering] = useState(false);
  const ref = useClickableRect(`chip-${name}`, () => {
    if (url) onOpenLink(url);
  }, setHovering);
  const lit = selected || hovering;

  // Fit name + note on one line; truncate the note with an ellipsis.
  const linkMark = url ? ` ${symbols.link}` : "";
  const available = Math.max(cellWidth - name.length - linkMark.length - 2, 4);
  const shownNote = note.length > available ? `${note.slice(0, Math.max(available - 1, 1))}${symbols.ellipsis}` : note;

  return (
    <Box ref={ref}>
      <Text>
        <Text color={lit ? ink.text : ink.muted} bold={lit}>
          {name}
        </Text>
        {url ? <Text color={ink.faint}>{linkMark}</Text> : null}
        <Text color={ink.faint}>{shownNote ? `  ${shownNote}` : ""}</Text>
      </Text>
    </Box>
  );
}
