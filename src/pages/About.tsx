import { Box, Text } from "ink";
import { profile } from "../data/profile.js";
import { socials } from "../data/links.js";
import { ink, space, symbols } from "../theme/index.js";
import { SectionLabel } from "../components/SectionLabel.js";
import { Divider } from "../components/Divider.js";
import { Blank } from "../components/Spacer.js";
import { wrapText } from "../utils/wrap.js";

interface AboutProps {
  width: number;
  /** Hovered link index (for hover styling). */
  hoveredLink?: number | null;
}

const SKILLS: Array<[string, string]> = [
  ["Languages", "TypeScript · Rust · Python · SQL"],
  ["Frontend", "React · Next.js · Ink"],
  ["Backend", "Node.js · Postgres · SQLite"],
  ["Tools", "Neovim · tmux · Docker · Git"],
];

/** About — bio, education, skills, links. Quiet, structured, scrollable. */
export function About({ width, hoveredLink }: AboutProps) {
  const w = Math.max(width - 8, 40);

  const bio = profile.description.flatMap((p) => wrapText(p, w));

  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingTop={space.xs}>
      <SectionLabel marker={symbols.diamond}>About</SectionLabel>

      <Box flexDirection="column" marginTop={space.sm}>
        <Text color={ink.text} bold>
          {profile.name}
        </Text>
        <Text color={ink.muted}>
          {profile.location} · {profile.email.replace("mailto:", "")}
        </Text>
      </Box>

      <Box flexDirection="column" marginTop={space.lg}>
        <Text color={ink.muted}>BIO</Text>
        <Box flexDirection="column" marginTop={1}>
          {bio.map((line, i) => (
            <Text key={i} color={ink.text}>
              {line}
            </Text>
          ))}
        </Box>
      </Box>

      <Box flexDirection="column" marginTop={space.lg}>
        <Text color={ink.muted}>EDUCATION</Text>
        <Box marginTop={1}>
          <Text color={ink.text}>B.Tech in Computer Science</Text>
        </Box>
        <Text color={ink.secondary}>Focus: systems programming and databases</Text>
      </Box>

      <Box flexDirection="column" marginTop={space.lg}>
        <Text color={ink.muted}>SKILLS</Text>
        <Box flexDirection="column" marginTop={1}>
          {SKILLS.map(([label, list]) => (
            <Box key={label} flexDirection="row">
              <Box width={12}>
                <Text color={ink.faint}>{label}</Text>
              </Box>
              <Text color={ink.secondary}>{list}</Text>
            </Box>
          ))}
        </Box>
      </Box>

      <Box flexDirection="column" marginTop={space.lg}>
        <Text color={ink.muted}>INTERESTS</Text>
        <Box marginTop={1}>
          <Text color={ink.secondary}>{profile.interests.join(`  ${symbols.middot}  `)}</Text>
        </Box>
      </Box>

      <Blank />

      <Divider width={Math.min(w, 44)} />

      <Box flexDirection="column" marginTop={space.sm}>
        <Text color={ink.muted}>LINKS</Text>
        <Box flexDirection="column" marginTop={1}>
          {socials.map((s, i) => (
            <Box key={s.label} flexDirection="row" gap={space.xs}>
              <Text color={hoveredLink === i ? ink.text : ink.faint}>
                {symbols.link} 
              </Text>
              <Box width={10}>
                <Text color={hoveredLink === i ? ink.text : ink.secondary}>
                  {s.label}
                </Text>
              </Box>
              <Text color={ink.muted}>{s.url.replace("https://", "")}</Text>
            </Box>
          ))}
          <Box flexDirection="row" gap={space.xs}>
            <Text color={ink.faint}>{symbols.link} </Text>
            <Box width={10}>
              <Text color={ink.secondary}>Email</Text>
            </Box>
            <Text color={ink.muted}>{profile.email.replace("mailto:", "")}</Text>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
