import { Box, Text } from "ink";
import type { Project } from "../types/index.js";
import { ink, space, symbols } from "../theme/index.js";
import { SectionLabel } from "../components/SectionLabel.js";
import { wrapText } from "../utils/wrap.js";

interface ProjectListProps {
  projects: Project[];
  selectedIndex: number;
  width: number;
  /** Available content rows (used to window the visible list). */
  height: number;
}

function projectHeight(project: Project, w: number, selected: boolean): number {
  const desc = wrapText(project.description, w - 6).length;
  let h = 1 + desc + 1; // name + description + stack
  if (selected) h += 2; // extra "→ open" hint + gap
  h += space.sm; // bottom margin
  return h;
}

/** Editorial index — numbered entries, quiet metadata, accent on selection. */
export function ProjectList({ projects, selectedIndex, width, height }: ProjectListProps) {
  const w = Math.max(width - 8, 40);

  // Window the list so the selected project stays visible: start at the
  // selected index and back up while the tail fits. Then render only the
  // projects that fit within `height` rows.
  const heights = projects.map((p, i) => projectHeight(p, w, i === selectedIndex));
  const tailFits = (from: number): boolean => {
    let total = 0;
    for (let i = from; i < projects.length; i++) {
      total += heights[i] ?? 0;
      if (total > height) return false;
    }
    return true;
  };

  let start = 0;
  while (start < selectedIndex && !tailFits(start)) start += 1;

  // Count how many projects fit from `start`.
  let count = 0;
  let total = 0;
  for (let i = start; i < projects.length; i++) {
    if (total + (heights[i] ?? 0) > height) break;
    total += heights[i] ?? 0;
    count += 1;
  }
  count = Math.max(count, 1);

  const visible = projects.slice(start, start + count);

  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingTop={space.xs}>
      <SectionLabel marker={symbols.diamond}>
        {`Selected work${start > 0 ? ` · ${start + 1}/${projects.length}` : ""}`}
      </SectionLabel>
      <Box flexDirection="column" marginTop={space.sm}>
        {visible.map((project, vi) => {
          const i = start + vi;
          const selected = i === selectedIndex;
          const num = String(i + 1).padStart(2, "0");
          const desc = wrapText(project.description, w - 6);
          return (
            <Box key={project.name} flexDirection="column" marginBottom={space.sm} width={w}>
              <Box>
                <Text color={selected ? ink.text : ink.faint} bold={selected}>
                  {num}
                </Text>
                <Text color={selected ? ink.text : ink.muted} bold={selected}>
                  {"  "}
                  {project.name}
                </Text>
                {project.year ? (
                  <Text color={ink.faint}>{"  "}{project.year}</Text>
                ) : null}
              </Box>
              <Box flexDirection="column">
                {desc.map((line, di) => (
                  <Text key={di} color={selected ? ink.secondary : ink.muted}>
                    {"    "}
                    {line}
                  </Text>
                ))}
              </Box>
              <Box marginTop={1}>
                <Text color={ink.muted}>
                  {"    "}
                  {project.technologies.map((t, ti) => (
                    <Text key={t} color={ink.secondary}>
                      {ti > 0 ? "  |  " : ""}
                      {t}
                    </Text>
                  ))}
                </Text>
              </Box>
              {selected ? (
                <Box marginTop={1}>
                  <Text color={ink.faint}>
                    {"    "}
                    {symbols.arrowRight} open
                  </Text>
                </Box>
              ) : null}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
