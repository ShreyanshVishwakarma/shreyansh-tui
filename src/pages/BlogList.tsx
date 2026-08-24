import { Box, Text } from "ink";
import type { BlogMeta } from "../types/index.js";
import { ink, space, symbols } from "../theme/index.js";
import { Divider } from "../components/Divider.js";
import { SectionLabel } from "../components/SectionLabel.js";
import { Stagger } from "../components/Stagger.js";
import { wrapText } from "../utils/wrap.js";

interface BlogListProps {
  posts: BlogMeta[];
  selectedIndex: number;
  width: number;
  height: number;
}

/** Publication index: a split preview on wide terminals, focused flow elsewhere. */
export function BlogList({ posts, selectedIndex, width, height }: BlogListProps) {
  const contentWidth = Math.max(width - 2, 30);
  const wide = contentWidth >= 82;
  const indexWidth = wide ? Math.floor(contentWidth * 0.38) : contentWidth;
  const previewWidth = wide ? contentWidth - indexWidth - 4 : contentWidth;
  const visibleCount = Math.max(Math.min(height - 4, posts.length), 3);
  const start = Math.max(0, Math.min(selectedIndex - Math.floor(visibleCount / 2), posts.length - visibleCount));
  const visible = posts.slice(start, start + visibleCount);
  const selected = posts[selectedIndex];

  return (
    <Box flexDirection="column" paddingLeft={space.xxs} paddingTop={space.xs}>
      <Box justifyContent="space-between" width={contentWidth}>
        <SectionLabel marker={symbols.diamond}>Writing</SectionLabel>
        <Text color={ink.faint}>{selectedIndex + 1}/{posts.length}</Text>
      </Box>
      {posts.length === 0 ? (
        <Text color={ink.muted}>No posts yet — check back soon.</Text>
      ) : (
        <Box flexDirection={wide ? "row" : "column"} marginTop={space.sm} gap={wide ? space.md : 1}>
          <Box flexDirection="column" width={indexWidth}>
            <Stagger>
              {visible.map((post, offset) => (
                <PostRow
                  key={post.slug}
                  post={post}
                  selected={start + offset === selectedIndex}
                  width={indexWidth}
                />
              ))}
            </Stagger>
          </Box>
          {selected ? <PostPreview post={selected} width={previewWidth} compact={!wide} /> : null}
        </Box>
      )}
    </Box>
  );
}

function PostRow({ post, selected, width }: { post: BlogMeta; selected: boolean; width: number }) {
  const title = wrapText(post.title, Math.max(width - 8, 18))[0] ?? post.title;
  return (
    <Box flexDirection="column" marginBottom={1} width={width}>
      <Box>
        <Text color={selected ? ink.accent : ink.faint} bold={selected}>{selected ? `${symbols.arrowRight} ` : "  "}</Text>
        <Text color={selected ? ink.text : ink.secondary} bold={selected}>{title}</Text>
      </Box>
      <Text color={ink.muted}>{"    "}{post.date}  {symbols.middot}  {post.readTime ?? "?"} min</Text>
    </Box>
  );
}

function PostPreview({ post, width, compact }: { post: BlogMeta; width: number; compact: boolean }) {
  const summary = wrapText(post.summary, Math.max(width - 2, 22));
  return (
    <Box flexDirection="column" width={width} marginTop={compact ? 1 : 0}>
      {compact ? <Divider width={width} /> : null}
      <Text color={ink.accent} bold>{post.title}</Text>
      <Box flexDirection="column" marginTop={1}>
        {summary.slice(0, compact ? 3 : 5).map((line, index) => <Text key={index} color={ink.secondary}>{line}</Text>)}
      </Box>
      <Box marginTop={1} flexWrap="wrap">
        {post.tags.map((tag, index) => <Text key={tag} color={ink.muted}>{index > 0 ? "  " : ""}#{tag}</Text>)}
      </Box>
      <Box marginTop={1}><Text color={ink.faint}>{symbols.arrowRight} enter to read</Text></Box>
    </Box>
  );
}
