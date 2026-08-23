import { Box, Text } from "ink";
import { useMemo, useState } from "react";
import { profile } from "../data/profile.js";
import { socials } from "../data/links.js";
import { ink, space, symbols } from "../theme/index.js";
import { Divider } from "../components/Divider.js";
import { AccordionSection } from "../components/AccordionSection.js";
import { QuoteBox } from "../components/QuoteBox.js";
import { useClickableRect } from "../hooks/useClickableRect.js";
import { wrapText } from "../utils/wrap.js";

const QUOTE = {
  text: "Simplicity is the ultimate sophistication.",
  author: "Leonardo da Vinci",
};

function truncate(text: string, max: number): string {
  if (text.length <= max || max <= 1) return text;
  return `${text.slice(0, max - 1)}${symbols.ellipsis}`;
}

interface HomeProps {
  width: number;
  /** Which accordion sections are open. */
  open: Record<string, boolean>;
  /** Currently keyboard-focused section id. */
  focusedSection?: string | null;
  /** Index of the hovered social link (for hover styling). */
  hoveredLink?: number | null;
  onToggleSection(id: string): void;
  onLinkClick(index: number): void;
}

/** The editorial home dashboard — name header, accordion sections, quote, links. */
export function Home({
  width,
  open,
  focusedSection,
  hoveredLink,
  onToggleSection,
  onLinkClick,
}: HomeProps) {
  const w = Math.max(width - 4, 40);

  const tagline = useMemo(() => wrapText(profile.tagline, w), [w]);
  const building = useMemo(
    () => wrapText(profile.currentlyBuilding.join("  |  "), Math.floor(w / 2) - 2),
    [w],
  );
  const interests = useMemo(
    () => wrapText(profile.interests.join("  |  "), Math.floor(w / 2) - 2),
    [w],
  );
  const bio = useMemo(() => profile.description.flatMap((p) => wrapText(p, w)), [w]);

  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingTop={space.xs}>
      {/* Compact name header */}
      <Box flexDirection="row" alignItems="center">
        <Text color={ink.faint}>{symbols.diamond} </Text>
        <Text color={ink.text} bold>
          {profile.name}
        </Text>
        <Text color={ink.faint}>{"  "}{symbols.middot}{"  "}</Text>
        <Text color={ink.muted}>{truncate(profile.title, Math.max(24, w - 20))}</Text>
      </Box>
      <Box marginTop={1}>
        <Text color={ink.muted}>
          {profile.location} | {profile.email.replace("mailto:", "")}
        </Text>
      </Box>

      {/* Tagline */}
      <Box flexDirection="column" marginTop={space.sm}>
        {tagline.map((line, i) => (
          <Text key={i} color={ink.text}>
            {line}
          </Text>
        ))}
      </Box>

      <Box marginTop={1}>
        <Divider width={Math.min(w, 44)} />
      </Box>

      {/* Accordion: about */}
      <Box marginTop={1}>
        <AccordionSection
          id="about"
          label="about"
          width={w}
          open={open["about"] ?? false}
          focused={focusedSection === "about"}
          onToggle={() => onToggleSection("about")}
        >
          <Box flexDirection="column" paddingLeft={2}>
            {bio.map((line, i) => (
              <Text key={i} color={ink.text}>
                {line}
              </Text>
            ))}
          </Box>
        </AccordionSection>
      </Box>

      {/* Accordion: currently */}
      <Box marginTop={1}>
        <AccordionSection
          id="currently"
          label="currently"
          meta="building"
          width={w}
          open={open["currently"] ?? false}
          focused={focusedSection === "currently"}
          onToggle={() => onToggleSection("currently")}
        >
          <Box flexDirection="column" paddingLeft={2}>
            {building.map((line, i) => (
              <Text key={i} color={ink.text}>
                {symbols.dot} {line}
              </Text>
            ))}
          </Box>
        </AccordionSection>
      </Box>

      {/* Accordion: learning */}
      <Box marginTop={1}>
        <AccordionSection
          id="learning"
          label="learning"
          width={w}
          open={open["learning"] ?? false}
          focused={focusedSection === "learning"}
          onToggle={() => onToggleSection("learning")}
        >
          <Box flexDirection="column" paddingLeft={2}>
            {interests.map((line, i) => (
              <Text key={i} color={ink.text}>
                {symbols.dot} {line}
              </Text>
            ))}
          </Box>
        </AccordionSection>
      </Box>

      <Box marginTop={space.sm}>
        <Divider width={Math.min(w, 44)} />
      </Box>

      {/* Connect links */}
      <Box marginTop={1} flexDirection="column" width={w}>
        <Text color={ink.muted}>connect</Text>
        <Box flexDirection="column" marginTop={1}>
          {socials.map((s, i) => (
            <ConnectRow
              key={s.label}
              index={i}
              label={s.label}
              url={s.url}
              hovered={hoveredLink === i}
              onClick={() => onLinkClick(i)}
            />
          ))}
        </Box>
      </Box>

      {/* Quote */}
      <Box marginTop={space.sm} justifyContent="center">
        <QuoteBox text={QUOTE.text} author={QUOTE.author} width={Math.min(w, 44)} />
      </Box>
    </Box>
  );
}

interface ConnectRowProps {
  index: number;
  label: string;
  url: string;
  hovered: boolean;
  onClick(): void;
}

/** A connect row — registers its rect so clicks open the URL. */
function ConnectRow({ index, label, url, hovered, onClick }: ConnectRowProps) {
  const [hovering, setHovering] = useState(false);
  const ref = useClickableRect(`connect-${index}`, onClick, setHovering);
  const lit = hovered || hovering;
  return (
    <Box ref={ref} flexDirection="row" gap={space.xs}>
      <Box width={10}>
        <Text color={lit ? ink.text : ink.secondary} bold={lit}>
          {label}
        </Text>
      </Box>
      <Text color={ink.faint}>{url.replace("https://", "")}</Text>
    </Box>
  );
}
