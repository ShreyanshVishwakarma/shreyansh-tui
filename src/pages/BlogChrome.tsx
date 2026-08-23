import { Box, Text } from "ink";
import { ink, space, symbols } from "../theme/index.js";
import { Divider } from "../components/Divider.js";

interface BlogHeaderProps {
  title: string;
  date: string;
  tags: string[];
  readTime?: number;
}

/** Reading-mode header: title, date, tags, reading time. */
export function BlogHeader({ title, date, tags, readTime }: BlogHeaderProps) {
  const meta: string[] = [
    date.replace(/\//g, ".").toUpperCase(),
    ...(readTime !== undefined ? [`${readTime} MIN`] : []),
  ];

  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingRight={space.xs}>
      <Text color={ink.text} bold>
        {title}
      </Text>
      <Box marginTop={1}>
        <Text color={ink.muted}>
          {meta.join(`  ${symbols.middot}  `)}
          {tags.length > 0 ? `  ${symbols.middot}  ${tags.map((t) => `#${t}`).join(" ")}` : ""}
        </Text>
      </Box>
      <Box marginTop={1}>
        <Divider width={44} />
      </Box>
    </Box>
  );
}

interface BlogFooterProps {
  /** Render an end-of-article marker. */
  end?: boolean;
}

/** Reading-mode footer: end mark + back hint. */
export function BlogFooter({ end = true }: BlogFooterProps) {
  return (
    <Box paddingLeft={space.xs} paddingRight={space.xs}>
      {end ? (
        <Box flexDirection="row" gap={1}>
          <Text color={ink.faint}>{symbols.diamond}</Text>
          <Text color={ink.muted}>end of article</Text>
          <Text color={ink.faint}>  |  esc back</Text>
        </Box>
      ) : null}
    </Box>
  );
}
