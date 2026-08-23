import { Box, Text } from "ink";
import { useMemo, useState } from "react";
import { profile } from "../data/profile.js";
import { socials } from "../data/links.js";
import { ink, space, symbols } from "../theme/index.js";
import { Divider } from "../components/Divider.js";
import { QuoteBox } from "../components/QuoteBox.js";
import { useClickableRect } from "../hooks/useClickableRect.js";
import { wrapText } from "../utils/wrap.js";

const QUOTE = {
  text: "Simplicity is the ultimate sophistication.",
  author: "Leonardo da Vinci",
};

interface HomeProps {
  width: number;
  /** Index of the hovered social link (for hover styling). */
  hoveredLink?: number | null;
  onLinkClick(index: number): void;
}

/**
 * The home landing — a clean hero screen:
 *
 *   ███████ ██  ██ ███████ ██   ██ ...
 *   (8-bit name, static)
 *
 *   ● Shreyansh Vishwakarma
 *   Full-stack developer | TypeScript | Rust | Blockchain
 *   India | shreyanshvish004@gmail.com
 *
 *   I build production-ready systems that are fast, secure, and
 *   delightful to use — from real-time chat platforms to blockchain
 *   land registries.
 *
 *   ────────────────────────────────
 *   [ github ↗ ]  [ linkedin ↗ ]  [ x ↗ ]  [ website ↗ ]  [ email ↗ ]
 *
 *   ╭────────────────────────────────────────╮
 *   │ " Simplicity is the ultimate           │
 *   │           — Leonardo da Vinci          │
 *   ╰────────────────────────────────────────╯
 */
export function Home({ width, hoveredLink, onLinkClick }: HomeProps) {
  const w = Math.max(width - 4, 40);

  const tagline = useMemo(() => wrapText(profile.tagline, w), [w]);

  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingTop={space.xs}>
      {/* Name + status */}
      <Box>
        <Text color={ink.faint}>{symbols.diamond} </Text>
        <Text color={ink.text} bold>
          {profile.name}
        </Text>
        <Text color={ink.faint}>{"  "}{symbols.middot}{"  "}</Text>
        <Text color={ink.secondary}>{profile.title}</Text>
      </Box>
      <Box marginTop={1}>
        <Text color={ink.muted}>
          {profile.location} | {profile.email.replace("mailto:", "")}
        </Text>
      </Box>

      {/* Tagline */}
      <Box flexDirection="column" marginTop={space.lg}>
        {tagline.map((line, i) => (
          <Text key={i} color={ink.text}>
            {line}
          </Text>
        ))}
      </Box>

      <Box marginTop={space.lg}>
        <Divider width={Math.min(w, 44)} />
      </Box>

      {/* Connect links */}
      <Box flexDirection="row" marginTop={space.sm} gap={space.sm} width={w}>
        {socials.map((s, i) => (
          <LinkPill
            key={s.label}
            index={i}
            label={s.label}
            lit={hoveredLink === i}
            onClick={() => onLinkClick(i)}
          />
        ))}
      </Box>

      <Box marginTop={space.lg} justifyContent="center">
        <QuoteBox text={QUOTE.text} author={QUOTE.author} width={Math.min(w, 44)} />
      </Box>
    </Box>
  );
}

interface LinkPillProps {
  index: number;
  label: string;
  lit: boolean;
  onClick(): void;
}

/** A clickable `[ label ↗ ]` pill — registers its rect so clicks open the URL. */
function LinkPill({ index, label, lit, onClick }: LinkPillProps) {
  const [hovering, setHovering] = useState(false);
  const ref = useClickableRect(`home-link-${index}`, onClick, setHovering);
  const active = lit || hovering;
  return (
    <Box ref={ref} flexShrink={0}>
      <Text color={active ? ink.text : ink.muted} bold={active}>
        {`[ ${label.toLowerCase()} ${symbols.link} ]`}
      </Text>
    </Box>
  );
}
