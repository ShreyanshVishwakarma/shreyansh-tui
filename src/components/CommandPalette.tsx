import { Box, Text, useInput } from "ink";
import { useMemo, useState } from "react";
import { ink } from "../theme/index.js";
import { fuzzyScore } from "../utils/fuzzy.js";
import { Divider } from "./Divider.js";

export interface Command {
  id: string;
  label: string;
  /** Section grouping hint shown at right. */
  hint?: string;
  run(): void;
}

interface CommandPaletteProps {
  commands: Command[];
  onClose(): void;
  width?: number;
  maxVisible?: number;
  /** Max rows the palette may occupy; shrinks the result list to fit. */
  maxHeight?: number;
}

const GROUPS: Record<string, string> = {
  section: "SECTION",
  link: "LINK",
  help: "HELP",
  exit: "EXIT",
};

/**
 * Command palette — fuzzy-filtered command menu with arrow-key
 * navigation and a hint footer. Visual language: framed surface,
 * prompt line, grouped results, quiet footer.
 */
export function CommandPalette({
  commands,
  onClose,
  width = 60,
  maxVisible = 9,
  maxHeight,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);

  // Short terminals retain the input and one focused result rather than
  // letting the palette fall behind the status bar.
  const compact = maxHeight !== undefined && maxHeight < 15;
  const fitVisible = maxHeight !== undefined
    ? Math.max(Math.min(maxVisible, maxHeight - (compact ? 5 : 10)), compact ? 1 : 3)
    : maxVisible;

  const results = useMemo(() => {
    const scored = commands
      .map((command) => ({ command, score: fuzzyScore(query, command.label) }))
      .filter((r): r is { command: Command; score: number } => r.score !== null)
      .sort((a, b) => b.score - a.score);
    return scored.map((r) => r.command);
  }, [commands, query]);

  const clamped = Math.min(selected, Math.max(results.length - 1, 0));

  useInput((input, key) => {
    if (key.escape || (key.ctrl && input === "k")) {
      onClose();
      return;
    }
    if (key.return) {
      const command = results[clamped];
      if (command) command.run();
      else onClose();
      return;
    }
    if (key.upArrow || input === "k") {
      setSelected(Math.max(clamped - 1, 0));
      return;
    }
    if (key.downArrow || input === "j") {
      setSelected(Math.min(clamped + 1, results.length - 1));
      return;
    }
    if (key.backspace || key.delete) {
      setQuery((q) => q.slice(0, -1));
      setSelected(0);
      return;
    }
    if (key.tab) return;
    if (input && !key.ctrl && !key.meta) {
      setQuery((q) => q + input);
      setSelected(0);
    }
  });

  const firstVisible = Math.max(0, Math.min(clamped - Math.floor(fitVisible / 2), results.length - fitVisible));
  const visible = results.slice(firstVisible, firstVisible + fitVisible);
  const inner = Math.max(width - 4, 24);

  return (
    <Box flexDirection="column" borderStyle="round" borderColor={ink.borderStrong} width={Math.max(width, 30)} paddingX={1} paddingY={compact ? 0 : 1}>
      {/* Prompt line */}
      <Box>
        <Text color={ink.muted}>{"› "}</Text>
        <Text color={query.length > 0 ? ink.text : ink.muted}>
          {query.length > 0 ? query : "Search commands…"}
        </Text>
      </Box>

      {!compact ? <Box marginTop={1}><Divider width={inner} /></Box> : null}

      {/* Results */}
      <Box flexDirection="column" marginTop={compact ? 0 : 1}>
        {visible.length === 0 ? (
          <Text color={ink.muted}>{"  "}No matching commands</Text>
        ) : (
          visible.map((command, i) => {
            const active = firstVisible + i === clamped;
            const group = GROUPS[command.hint ?? ""] ?? "";
            return (
              <Box key={command.id} flexDirection="column">
                <Box>
                  <Text color={active ? ink.text : ink.faint} bold={active}>
                    {active ? "  → " : "    "}
                  </Text>
                  <Text color={active ? ink.text : ink.muted} bold={active}>
                    {command.label}
                  </Text>
                  <Box flexGrow={1} />
                  {active ? (
                    <Text color={ink.faint}>{group ? `  ${group}` : ""}</Text>
                  ) : null}
                </Box>
              </Box>
            );
          })
        )}
      </Box>

      {!compact ? <Box marginTop={1}><Divider width={inner} /></Box> : null}

      {/* Footer hints */}
      <Box marginTop={compact ? 0 : 1} justifyContent="space-between">
        <Text color={ink.faint}>
          {compact ? "↑↓ / j k  ↵ run  esc" : "↑↓ / j k navigate   ↵ run   esc close"}
        </Text>
        {!compact ? <Text color={ink.faint}>{`${results.length} result${results.length === 1 ? "" : "s"}`}</Text> : null}
      </Box>
    </Box>
  );
}
