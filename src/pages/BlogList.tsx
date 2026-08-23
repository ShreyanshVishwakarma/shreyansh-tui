import { Box, Text } from "ink";
import type { BlogMeta } from "../types/index.js";
import { ink, space, symbols } from "../theme/index.js";
import { SectionLabel } from "../components/SectionLabel.js";
import { Divider } from "../components/Divider.js";
import { wrapText } from "../utils/wrap.js";

interface BlogListProps {
  posts: BlogMeta[];
  selectedIndex: number;
  width: number;
  /** Available content rows. */
  height: number;
}

/** Split a date like "22 May 2026" into a short date for the grid. */
function shortDate(date: string): string {
  const parts = date.split(" ");
  return parts.length >= 2 ? `${parts[0]} ${(parts[1] ?? "").slice(0, 3)}` : date;
}

/**
 * Blogs — a two-pane publication grid:
 *
 *   ◆ WRITING
 *   ┌──────────────────────────────┬─────────────────────────────┐
 *   │ 22 MAY  Linked Lists in JS…  │  Linked Lists in JS and Rust │
 *   │ 22 MAY  Welcome to My Blog   │  Summer break is weird…      │
 *   │                              │  #javascript #rust #dsa      │
 *   │                              │  [ read → ]                  │
 *   └──────────────────────────────┴─────────────────────────────┘
 */
export function BlogList({ posts, selectedIndex, width, height }: BlogListProps) {
  const w = Math.max(width - 8, 40);
  const listW = Math.floor(w * 0.4);
  const paneW = w - listW - 1; // 1 column gutter
  const selected = posts[selectedIndex];

  const visiblePosts = posts.slice(0, Math.max(height - 4, 3));

  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingTop={space.xs}>
      <SectionLabel marker={symbols.diamond}>Writing</SectionLabel>

      {posts.length === 0 ? (
        <Text color={ink.muted}>No posts yet — check back soon.</Text>
      ) : (
        <Box flexDirection="row" marginTop={space.sm} gap={1}>
          {/* Left: post index */}
          <Box flexDirection="column" width={listW}>
            {visiblePosts.map((post, i) => {
              const sel = i === selectedIndex;
              const date = shortDate(post.date).toUpperCase();
              const title = post.title.length > listW - 10
                ? `${post.title.slice(0, listW - 13)}${symbols.ellipsis}`
                : post.title;
              return (
                <Box key={post.slug} flexDirection="column" marginBottom={1}>
                  <Box>
                    <Box width={8}>
                      <Text color={sel ? ink.text : ink.faint} bold={sel}>
                        {date}
                      </Text>
                    </Box>
                    <Text color={sel ? ink.text : ink.muted} bold={sel}>
                      {title}
                    </Text>
                  </Box>
                  {sel ? (
                    <Box width={listW}>
                      <Text color={ink.faint}>{"─".repeat(Math.max(4, listW - 2))}</Text>
                    </Box>
                  ) : null}
                </Box>
              );
            })}
          </Box>

          {/* Vertical divider */}
          <Box flexDirection="column">
            {Array.from({ length: Math.max(height - 2, 4) }, (_, i) => (
              <Text key={i} color={ink.faint}>
                │
              </Text>
            ))}
          </Box>

          {/* Right: selected post preview */}
          {selected ? (
            <Box flexDirection="column" width={paneW}>
              <Text color={ink.text} bold>
                {selected.title}
              </Text>
              <Box marginTop={1}>
                <Text color={ink.muted}>
                  {selected.date} | {selected.readTime !== undefined ? `${selected.readTime} min` : ""}
                </Text>
              </Box>
              <Box flexDirection="column" marginTop={1}>
                {wrapText(selected.summary, Math.max(paneW - 2, 20)).map((line, i) => (
                  <Text key={i} color={ink.secondary}>
                    {line}
                  </Text>
                ))}
              </Box>
              <Box flexDirection="row" marginTop={1} gap={1}>
                {selected.tags.map((t) => (
                  <Text key={t} color={ink.faint}>
                    #{t}
                  </Text>
                ))}
              </Box>
              <Box marginTop={2}>
                <Text color={ink.text} bold>
                  {`[ read ${symbols.arrowRight} ]`}
                </Text>
              </Box>
            </Box>
          ) : null}
        </Box>
      )}

      <Box marginTop={space.sm}>
        <Divider width={Math.min(w, 44)} />
      </Box>
    </Box>
  );
}
