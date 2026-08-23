import { Box, Text } from "ink";
import type { Project } from "../types/index.js";
import { ink, space, symbols } from "../theme/index.js";
import { SectionLabel } from "../components/SectionLabel.js";

interface ProjectListProps {
  projects: Project[];
  selectedIndex: number;
  width: number;
  /** Hovered row index (for hover styling). */
  hoveredIndex?: number | null;
}

/** Editorial index — numbered entries, quiet metadata, accent on selection. */
export function ProjectList({
  projects,
  selectedIndex,
  width,
  hoveredIndex,
}: ProjectListProps) {
  const w = Math.max(width - 8, 40);

  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingTop={space.xs}>
      <SectionLabel marker={symbols.diamond}>Selected work</SectionLabel>
      <Box flexDirection="column" marginTop={space.sm}>
        {projects.map((project, i) => {
          const selected = i === selectedIndex;
          const hovered = !selected && hoveredIndex === i;
          const num = String(i + 1).padStart(2, "0");
          return (
            <Box key={project.name} flexDirection="column" marginBottom={space.sm} width={w}>
              <Box>
                <Text color={selected ? ink.text : ink.faint} bold={selected}>
                  {num}
                </Text>
                <Text color={selected ? ink.text : ink.muted} bold={selected || hovered}>
                  {"  "}
                  {project.name}
                </Text>
                {project.year ? (
                  <Text color={ink.faint}>{"  "}{project.year}</Text>
                ) : null}
                {hovered ? (
                  <Text color={ink.faint}>{"  "}↗ open</Text>
                ) : null}
              </Box>
              <Box>
                <Text color={selected ? ink.secondary : ink.muted}>
                  {"    "}
                  {project.description}
                </Text>
              </Box>
              <Box marginTop={1}>
                <Text color={ink.muted}>
                  {"    "}
                  {project.technologies.map((t, ti) => (
                    <Text key={t} color={ink.secondary}>
                      {ti > 0 ? "  ·  " : ""}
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
