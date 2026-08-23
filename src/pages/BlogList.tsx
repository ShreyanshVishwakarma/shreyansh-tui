import { Box, Text } from "ink";
import type { BlogMeta } from "../types/index.js";
import { ink, space, symbols } from "../theme/index.js";
import { SectionLabel } from "../components/SectionLabel.js";
import { Divider } from "../components/Divider.js";

interface BlogListProps {
  posts: BlogMeta[];
  selectedIndex: number;
  width: number;
  /** Hovered row index (for hover styling). */
  hoveredIndex?: number | null;
}

/** A minimal terminal publication index — date-first rows. */
export function BlogList({
  posts,
  selectedIndex,
  width,
  hoveredIndex,
}: BlogListProps) {
  const w = Math.max(width - 8, 40);

  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingTop={space.xs}>
      <SectionLabel marker={symbols.diamond}>Writing</SectionLabel>
      <Box flexDirection="column" marginTop={space.sm}>
        {posts.length === 0 ? (
          <Text color={ink.muted}>No posts yet — check back soon.</Text>
        ) : (
          posts.map((post, i) => {
            const selected = i === selectedIndex;
            const hovered = !selected && hoveredIndex === i;
            const date = post.date.replace(/\//g, ".").toUpperCase();
            const read = post.readTime !== undefined ? `${post.readTime} min` : "";
            return (
              <Box key={post.slug} flexDirection="column" width={w}>
                <Box>
                  <Box width={12}>
                    <Text color={selected ? ink.text : ink.faint} bold={selected}>
                      {date}
                    </Text>
                  </Box>
                  <Text color={selected ? ink.text : ink.muted} bold={selected || hovered}>
                    {post.title}
                  </Text>
                  <Box flexGrow={1} />
                  <Text color={ink.faint}>{read}</Text>
                </Box>
                {selected ? (
                  <Box marginTop={1}>
                    <Text color={ink.secondary}>
                      {"  "}
                      {post.summary}
                    </Text>
                  </Box>
                ) : null}
              </Box>
            );
          })
        )}
      </Box>
      {posts.length > 0 ? (
        <Box marginTop={space.sm}>
          <Divider width={Math.min(w, 44)} />
        </Box>
      ) : null}
    </Box>
  );
}
