import { Box, Text } from "ink";
import { useState } from "react";
import type { ReactNode } from "react";
import { projects } from "../data/projects.js";
import { socials } from "../data/links.js";
import { ink, space, symbols } from "../theme/index.js";
import { Divider } from "../components/Divider.js";
import { Stagger } from "../components/Stagger.js";
import { useClickableRect } from "../hooks/useClickableRect.js";
import { wrapText } from "../utils/wrap.js";
import type { Page } from "../types/index.js";

export type Lens = "hiring" | "builder" | "thinker" | "exploring";

export const LENSES: readonly Lens[] = ["hiring", "builder", "thinker", "exploring"] as const;

const lensCopy: Record<Lens, { label: string; title: string; description: string }> = {
  hiring: {
    label: "I’m hiring",
    title: "YOUR 2-MINUTE TOUR",
    description: "A focused overview of work, approach, and contact details.",
  },
  builder: {
    label: "I want to see what you build",
    title: "SELECTED WORK",
    description: "Projects, products, technical decisions, and source code.",
  },
  thinker: {
    label: "I want to know how you think",
    title: "HOW I APPROACH ENGINEERING",
    description: "Writing, systems, SQL, and engineering principles.",
  },
  exploring: {
    label: "I’m just exploring",
    title: "EXPLORE",
    description: "Browse the portfolio freely.",
  },
};

export function lensLabel(lens: Lens): string {
  return lens === "hiring" ? "HIRING MANAGER" : lens === "builder" ? "DEVELOPER" : lens === "thinker" ? "TECHNICAL READER" : "CURIOUS VISITOR";
}

interface HomeProps {
  width: number;
  compact?: boolean;
  lens: Lens | null;
  switchingLens: boolean;
  transitionLens: Lens | null;
  selectedIndex: number;
  tourStep: number;
  onChooseLens(index: number): void;
  onOpenProject(index: number): void;
  onOpenWriting(index: number): void;
  onExplore(page: Page): void;
  onOpenContact(): void;
  onOpenSocial(index: number): void;
}

/** A purpose-led landing page with a deliberately small set of next actions. */
export function Home({
  width,
  compact = false,
  lens,
  switchingLens,
  transitionLens,
  selectedIndex,
  tourStep,
  onChooseLens,
  onOpenProject,
  onOpenWriting,
  onExplore,
  onOpenContact,
  onOpenSocial,
}: HomeProps) {
  const contentWidth = Math.max(width - 4, 30);

  if (transitionLens) return <Shutter lens={transitionLens} width={contentWidth} />;
  if (!lens || switchingLens) {
    return <LensPicker compact={compact} selectedIndex={selectedIndex} switching={switchingLens} onChoose={onChooseLens} />;
  }

  switch (lens) {
    case "hiring":
      return <HiringLens width={contentWidth} tourStep={tourStep} selectedIndex={selectedIndex} onOpenSocial={onOpenSocial} />;
    case "builder":
      return <BuilderLens selectedIndex={selectedIndex} onOpenProject={onOpenProject} />;
    case "thinker":
      return <ThinkerLens width={contentWidth} selectedIndex={selectedIndex} onOpenWriting={onOpenWriting} />;
    case "exploring":
      return <ExploreLens selectedIndex={selectedIndex} onExplore={onExplore} onOpenContact={onOpenContact} />;
  }
}

function LensPicker({ compact, selectedIndex, switching, onChoose }: {
  compact: boolean;
  selectedIndex: number;
  switching: boolean;
  onChoose(index: number): void;
}) {
  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingTop={compact ? 1 : space.lg}>
      <Text color={ink.faint} bold>{switching ? "SWITCH PERSPECTIVE" : "SHREYANSH VISHWAKARMA"}</Text>
      <Box marginTop={compact ? 1 : 2}><Text color={ink.text} bold>{switching ? "Who are you viewing as?" : "Hi, I’m Shreyansh."}</Text></Box>
      <Box marginTop={1}><Text color={ink.secondary}>{switching ? "Choose a lens for this session." : "What brings you here?"}</Text></Box>
      <Box flexDirection="column" marginTop={compact ? 1 : space.lg}>
        <Stagger>
          {LENSES.map((lens, index) => (
            <LensOption key={lens} lens={lens} selected={selectedIndex === index} compact={compact} onClick={() => onChoose(index)} />
          ))}
        </Stagger>
      </Box>
    </Box>
  );
}

function LensOption({ lens, selected, compact, onClick }: { lens: Lens; selected: boolean; compact: boolean; onClick(): void }) {
  const [hovering, setHovering] = useState(false);
  const ref = useClickableRect(`lens-${lens}`, onClick, setHovering);
  const active = selected || hovering;
  const copy = lensCopy[lens];
  return (
    <Box ref={ref} flexDirection="column" marginTop={compact ? 0 : 1}>
      <Text color={active ? ink.accent : ink.secondary} bold={active}>
        {active ? `${symbols.arrowRight} ` : "  "}{copy.label}
      </Text>
      {!compact || active ? <Text color={active ? ink.secondary : ink.muted}>{"    "}{copy.description}</Text> : null}
    </Box>
  );
}

function Shutter({ lens, width }: { lens: Lens; width: number }) {
  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingTop={space.xl}>
      <Text color={ink.accent} bold>{symbols.arrowRight} {lensCopy[lens].label}</Text>
      <Text color={ink.accent}>{"━".repeat(Math.max(width - 6, 12))}</Text>
    </Box>
  );
}

function LensTitle({ children }: { children: string }) {
  return <Text color={ink.accent} bold>{children}</Text>;
}

/** Contact rows shown on the final hiring tour step, in display order. */
export const contactLinks = [
  ...socials.filter((social) => social.label === "Website"),
  ...socials.filter((social) => social.label !== "Website"),
];

function HiringLens({ width, tourStep, selectedIndex, onOpenSocial }: { width: number; tourStep: number; selectedIndex: number; onOpenSocial(index: number): void }) {
  const chapter = tourStep + 1;
  const bodyWidth = Math.max(width - 6, 28);
  const lead = (text: string) => wrapText(text, bodyWidth).map((line, index) => <Text key={index} color={ink.secondary}>{line}</Text>);

  if (tourStep === 0) {
    return (
      <HiringChapter number={chapter} title="HI, I’M SHREYANSH" subtitle="A builder who cares about the system behind the product.">
        <Box flexDirection="column" marginTop={space.md}>
          {lead("I’m a backend-minded full-stack developer who loves turning an uncomfortable problem into something people can use every day.")}
        </Box>
        <Box flexDirection="column" marginTop={space.sm}>
          {lead("I learn by doing: ship the first useful version, listen closely, then make the system faster, clearer, and more dependable.")}
        </Box>
        <HiringNext label="Enter to see the work" />
      </HiringChapter>
    );
  }

  if (tourStep === 1) {
    const work = [
      ["SQLBuddy", "I disliked every SQL prep product I tried, so I built one I use daily. A single Reddit post brought 1.5k+ edge requests within its first few hours."],
      ["CTF Platform", "I organised a national CTF for 150+ participants across India, with 100k+ Unstop impressions, real-time scoring, and full challenge infrastructure."],
      ["JustChatting", "My flagship build: a real-time chat app with native Web Crypto end-to-end encryption, friends, notifications, and ongoing product iterations."],
    ] as const;
    return (
      <HiringChapter number={chapter} title="PURPOSE-LED WORK" subtitle="I have many projects. None exist without a reason.">
        <Box flexDirection="column" marginTop={space.sm}>
          {work.map(([name, detail]) => (
            <Box key={name} flexDirection="column" marginTop={1}>
              <Text color={ink.text} bold>{symbols.arrowRight} {name}</Text>
              {wrapText(detail, bodyWidth).slice(0, 2).map((line, index) => <Text key={index} color={ink.muted}>{"   "}{line}</Text>)}
            </Box>
          ))}
        </Box>
        <HiringNext label="Enter to see what drives me" />
      </HiringChapter>
    );
  }

  if (tourStep === 2) {
    return (
      <HiringChapter number={chapter} title="A DIRECTION, NOT JUST A ROLE" subtitle="I want work that compounds into meaningful impact.">
        <Box flexDirection="column" marginTop={space.md}>
          {lead("What I want in life is a purpose that pushes me to achieve something real: own products, ship daily, and make things that improve people’s lives.")}
        </Box>
        <Box marginTop={space.md}>
          <Text color={ink.accent} bold>IN FIVE YEARS</Text>
        </Box>
        <Box flexDirection="column" marginTop={1}>
          {lead("I see myself as a 10× better person than I am today—in every metric that matters: craft, judgment, discipline, empathy, and the impact of what I ship.")}
        </Box>
        <HiringNext label="Enter to see how I work" />
      </HiringChapter>
    );
  }

  if (tourStep === 3) {
    return (
      <HiringChapter number={chapter} title="HOW I THINK" subtitle="A practical approach to engineering and growth.">
        <Box flexDirection="column" marginTop={space.md}>
          <Principle number="01" title="Start with the reason" detail="A project needs a real user, constraint, or curiosity worth resolving." />
          <Principle number="02" title="Learn by building" detail="I prefer a working system and fast feedback over abstract certainty." />
          <Principle number="03" title="Ship, then sharpen" detail="Useful UX, secure foundations, and performance improve through deliberate iteration." />
        </Box>
        <HiringNext label="Enter to connect" />
      </HiringChapter>
    );
  }

  return (
    <HiringChapter number={chapter} title="LET’S BUILD SOMETHING USEFUL" subtitle="If you want to know anything else, I’d be glad to talk.">
      <Box flexDirection="column" marginTop={space.sm}>
        {contactLinks.map((social, index) => (
          <ActionRow
            key={social.label}
            label={social.label}
            detail={social.url.replace(/^(https?:\/\/|mailto:)/, "")}
            selected={selectedIndex === index}
            onClick={() => onOpenSocial(socials.indexOf(social))}
          />
        ))}
      </Box>
      <Box marginTop={space.sm}><Text color={ink.faint}>↑↓ choose a link   Enter open   L switch lens</Text></Box>
    </HiringChapter>
  );
}

function HiringChapter({ number, title, subtitle, children }: { number: number; title: string; subtitle: string; children: ReactNode }) {
  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingTop={space.md}>
      <Text color={ink.faint}>HIRING TOUR  {String(number).padStart(2, "0")} / 05</Text>
      <Box marginTop={1}><LensTitle>{title}</LensTitle></Box>
      <Text color={ink.secondary}>{subtitle}</Text>
      <Box marginTop={space.sm}><Divider width={30} /></Box>
      {children}
    </Box>
  );
}

function Principle({ number, title, detail }: { number: string; title: string; detail: string }) {
  return (
    <Box marginBottom={1}>
      <Box width={4}><Text color={ink.faint}>{number}</Text></Box>
      <Box flexDirection="column"><Text color={ink.text} bold>{title}</Text><Text color={ink.muted}>{detail}</Text></Box>
    </Box>
  );
}

function HiringNext({ label }: { label: string }) {
  return <Box marginTop={space.md}><Text color={ink.accent} bold>{symbols.arrowRight} {label}</Text></Box>;
}

function BuilderLens({ selectedIndex, onOpenProject }: { selectedIndex: number; onOpenProject(index: number): void }) {
  const featured = [2, 3, 0].map((index) => projects[index]).filter((project): project is NonNullable<typeof project> => project !== undefined);
  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingTop={space.md}>
      <LensTitle>SELECTED WORK</LensTitle>
      <Text color={ink.secondary}>{lensCopy.builder.description}</Text>
      <Box flexDirection="column" marginTop={space.md}>
        <Stagger>
          {featured.map((project, index) => <ActionRow key={project.name} label={project.name} detail={project.description} selected={selectedIndex === index} onClick={() => onOpenProject([2, 3, 0][index] ?? 0)} />)}
        </Stagger>
      </Box>
      <Box marginTop={space.md}><Text color={ink.faint}>Enter open project   P all projects</Text></Box>
    </Box>
  );
}

function ThinkerLens({ width, selectedIndex, onOpenWriting }: { width: number; selectedIndex: number; onOpenWriting(index: number): void }) {
  const themes: Array<[string, string]> = [
    ["SQL and query optimisation", "Making hands-on practice useful, fast, and measurable."],
    ["Full-stack product engineering", "Turning product constraints into clear technical decisions."],
    ["Backend systems and authentication", "Building secure, practical foundations for real products."],
    ["Learning in public", "Writing through experiments, trade-offs, and implementation details."],
  ];
  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingTop={space.md}>
      <LensTitle>HOW I APPROACH ENGINEERING</LensTitle>
      <Box marginTop={space.sm} paddingLeft={1}>
        <Text color={ink.secondary}>I care about  Clear systems {symbols.middot} Useful UX {symbols.middot} Database performance {symbols.middot} Iteration</Text>
      </Box>
      <Box marginTop={space.sm}><Divider width={Math.min(width - 2, 72)} /></Box>
      <Box flexDirection="column" marginTop={space.sm}>
        <Stagger>
          {themes.map(([label, detail], index) => <ActionRow key={label} label={label} detail={detail} selected={selectedIndex === index} onClick={() => onOpenWriting(index)} />)}
        </Stagger>
      </Box>
    </Box>
  );
}

function ExploreLens({ selectedIndex, onExplore, onOpenContact }: { selectedIndex: number; onExplore(page: Page): void; onOpenContact(): void }) {
  const items: Array<{ label: string; detail: string; action(): void }> = [
    { label: "Projects", detail: "Products, decisions, and source code.", action: () => onExplore("projects") },
    { label: "Writing", detail: "Notes on systems, SQL, and learning.", action: () => onExplore("blogs") },
    { label: "About", detail: "Profile, capabilities, and links.", action: () => onExplore("about") },
    { label: "Contact", detail: "Start a conversation by email.", action: onOpenContact },
  ];
  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingTop={space.md}>
      <LensTitle>EXPLORE</LensTitle>
      <Text color={ink.secondary}>Everything is available—start wherever is useful.</Text>
      <Box flexDirection="column" marginTop={space.md}>
        <Stagger>
          {items.map((item, index) => <ActionRow key={item.label} label={item.label} detail={item.detail} selected={selectedIndex === index} onClick={item.action} />)}
        </Stagger>
      </Box>
    </Box>
  );
}

function ActionRow({ label, detail, selected, onClick }: { label: string; detail: string; selected: boolean; onClick(): void }) {
  const [hovering, setHovering] = useState(false);
  const ref = useClickableRect(`home-action-${label}`, onClick, setHovering);
  const active = selected || hovering;
  return (
    <Box ref={ref} flexDirection="column" marginBottom={1}>
      <Text color={active ? ink.accent : ink.text} bold={active}>{active ? `${symbols.arrowRight} ` : "  "}{label}</Text>
      <Text color={active ? ink.secondary : ink.muted}>{"    "}{detail}</Text>
    </Box>
  );
}
