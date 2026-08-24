import { Box, Text } from "ink";
import type { Project } from "../types/index.js";
import { ink, space, symbols } from "../theme/index.js";
import { Divider } from "../components/Divider.js";
import { SectionLabel } from "../components/SectionLabel.js";
import { Stagger } from "../components/Stagger.js";
import { wrapText } from "../utils/wrap.js";

interface ProjectListProps {
  projects: Project[];
  selectedIndex: number;
  width: number;
  height: number;
}

/** Work index with an always-visible selected-project brief on spacious terminals. */
export function ProjectList({ projects, selectedIndex, width, height }: ProjectListProps) {
  const contentWidth = Math.max(width - 2, 30);
  const wide = contentWidth >= 88;
  const listWidth = wide ? Math.floor(contentWidth * 0.43) : contentWidth;
  const detailWidth = wide ? contentWidth - listWidth - 4 : contentWidth;
  const visibleCount = Math.max(Math.min(height - 4, projects.length), 3);
  const start = Math.max(0, Math.min(selectedIndex - Math.floor(visibleCount / 2), projects.length - visibleCount));
  const visible = projects.slice(start, start + visibleCount);
  const selected = projects[selectedIndex];

  return (
    <Box flexDirection="column" paddingLeft={space.xxs} paddingTop={space.xs}>
      <Box justifyContent="space-between" width={contentWidth}>
        <SectionLabel marker={symbols.diamond}>Selected work</SectionLabel>
        <Text color={ink.faint}>{selectedIndex + 1}/{projects.length}</Text>
      </Box>
      <Box flexDirection={wide ? "row" : "column"} marginTop={space.sm} gap={wide ? space.md : 1}>
        <Box flexDirection="column" width={listWidth}>
          <Stagger>
            {visible.map((project, offset) => (
              <ProjectRow
                key={project.name}
                project={project}
                index={start + offset}
                selected={start + offset === selectedIndex}
                width={listWidth}
              />
            ))}
          </Stagger>
          {start > 0 || start + visible.length < projects.length ? (
            <Text color={ink.faint}>{symbols.arrowUp}/{symbols.arrowDown} more projects</Text>
          ) : null}
        </Box>
        {selected ? (
          <ProjectBrief project={selected} width={detailWidth} compact={!wide} />
        ) : null}
      </Box>
    </Box>
  );
}

function ProjectRow({ project, index, selected, width }: { project: Project; index: number; selected: boolean; width: number }) {
  const description = wrapText(project.description, Math.max(width - 6, 24))[0] ?? project.description;
  return (
    <Box flexDirection="column" marginBottom={1} width={width}>
      <Box>
        <Text color={selected ? ink.accent : ink.faint} bold={selected}>
          {selected ? `${symbols.arrowRight} ` : "  "}{String(index + 1).padStart(2, "0")}
        </Text>
        <Text color={selected ? ink.text : ink.secondary} bold={selected}>  {project.name}</Text>
        <Text color={ink.faint}>  {project.year}</Text>
      </Box>
      <Text color={selected ? ink.secondary : ink.muted}>{"     "}{description}</Text>
    </Box>
  );
}

function ProjectBrief({ project, width, compact }: { project: Project; width: number; compact: boolean }) {
  const summary = wrapText(project.description, Math.max(width - 2, 26));
  const decision = project.features?.[0] ?? project.longDescription[1];
  return (
    <Box flexDirection="column" width={width} marginTop={compact ? 1 : 0}>
      {compact ? <Divider width={width} /> : null}
      <Text color={ink.accent} bold>{project.name}</Text>
      <Box flexDirection="column" marginTop={1}>
        {summary.slice(0, compact ? 2 : 3).map((line, index) => <Text key={index} color={ink.secondary}>{line}</Text>)}
      </Box>
      <Box marginTop={1}>
        <Text color={ink.muted}>STACK  </Text>
        <Text color={ink.secondary}>{project.technologies.join(` ${symbols.middot} `)}</Text>
      </Box>
      {decision ? (
        <Box marginTop={1}>
          <Text color={ink.muted}>FOCUS  </Text>
          <Text color={ink.secondary}>{decision}</Text>
        </Box>
      ) : null}
      <Box marginTop={1}>
        <Text color={ink.faint}>{symbols.arrowRight} enter to view project details</Text>
      </Box>
    </Box>
  );
}
