import { Box, Text } from "ink";
import { useMemo } from "react";
import { profile } from "../data/profile.js";
import { socials } from "../data/links.js";
import { ink, space, symbols } from "../theme/index.js";
import { Divider } from "../components/Divider.js";
import { Blank } from "../components/Spacer.js";
import { Hero } from "../components/Hero.js";
import { wrapText } from "../utils/wrap.js";

interface HomeProps {
  width: number;
  /** Index of the hovered social link (for hover styling). */
  hoveredLink?: number | null;
}

/**
 * Home — the editorial opening screen.
 *
 *   ███████ ██  ██ ███████ ██   ██ ...
 *   (8-bit hero, static)
 *
 *   CS student · systems tinkerer · tool builder
 *   I build software at the intersection of systems, web and AI.
 *
 *   ──────────────────────────────
 *   ◆ CURRENTLY
 *   BUILDING          LEARNING
 *   tiny LSM engine   Rust · databases · AI tooling
 *
 *   github ↗  linkedin ↗  website ↗  resume ↗
 */
export function Home({ width, hoveredLink }: HomeProps) {
  const w = Math.max(width - 4, 40);

  const tagline = useMemo(() => wrapText(profile.tagline, w), [w]);
  const building = useMemo(
    () => wrapText(profile.currentlyBuilding.join("  ·  "), Math.floor(w / 2) - 2),
    [w],
  );
  const interests = useMemo(
    () => wrapText(profile.interests.join("  ·  "), Math.floor(w / 2) - 2),
    [w],
  );

  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingTop={space.xs}>
      <Box key="hero" flexDirection="column">
        <Hero text={profile.name} />
      </Box>
      <Box key="title">
        <Text color={ink.secondary}>{profile.title}</Text>
      </Box>
      <Box key="tagline" flexDirection="column">
        {tagline.map((line, i) => (
          <Text key={i} color={ink.text}>
            {line}
          </Text>
        ))}
      </Box>
      <Blank key="gap1" />
      <Divider key="rule" width={Math.min(w, 44)} />
      <Blank key="gap2" />
      <Box key="currently">
        <Text color={ink.muted}>CURRENTLY</Text>
      </Box>
      <Blank key="gap3" />
      <Box key="columns" flexDirection="row" width={w}>
        <Box flexDirection="column" width={Math.floor(w / 2)}>
          <Text color={ink.faint}>BUILDING</Text>
          <Box flexDirection="column" marginTop={1}>
            {building.map((line, i) => (
              <Text key={i} color={ink.text}>
                {line}
              </Text>
            ))}
          </Box>
        </Box>
        <Box flexDirection="column" width={Math.floor(w / 2)}>
          <Text color={ink.faint}>LEARNING</Text>
          <Box flexDirection="column" marginTop={1}>
            {interests.map((line, i) => (
              <Text key={i} color={ink.text}>
                {line}
              </Text>
            ))}
          </Box>
        </Box>
      </Box>
      <Blank key="gap4" />
      <Divider key="rule2" width={Math.min(w, 44)} />
      <Blank key="gap5" />
      <Box key="links" flexDirection="row" gap={space.sm}>
        {socials.map((s, i) => (
          <Box key={s.label} flexDirection="row">
            <Text color={hoveredLink === i ? ink.text : ink.muted}>
              {s.label.toLowerCase()}
            </Text>
            <Text color={hoveredLink === i ? ink.secondary : ink.faint}>
              {" "}{symbols.link}
            </Text>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
