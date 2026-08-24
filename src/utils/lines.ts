import { blank } from "../components/MarkdownView.js";
import type { StyledLine } from "../components/MarkdownView.js";
import type { Project } from "../types/index.js";
import { profile } from "../data/profile.js";
import { links } from "../data/links.js";
import { symbols } from "../theme/index.js";
import { wrapText } from "./wrap.js";

/**
 * Editorial project detail — rendered as lines so it scrolls with the
 * same engine as the blog reader.
 *
 *   PROJECT 2026
 *   Name
 *
 *   A longer description shown in the project detail view.
 *   Explain what it does...
 *
 *   STACK
 *   TypeScript  |  React
 *
 *   KEY FEATURES
 *   ◦ feature one
 *
 *   ────────────────────────────
 *   → github  [o]      → live demo  [d]
 */
export function projectLines(project: Project, width: number): StyledLine[] {
  const w = Math.max(width - 6, 40);
  const lines: StyledLine[] = [];

  lines.push({ text: `PROJECT ${project.year}`, kind: "meta" });
  lines.push(blank());
  lines.push({ text: project.name, kind: "h1" });
  lines.push(blank());
  for (const paragraph of project.longDescription) {
    for (const text of wrapText(paragraph, w)) {
      lines.push({ text, kind: "body" });
    }
  }
  lines.push(blank());
  lines.push({ text: "STACK", kind: "meta" });
  lines.push({ text: project.technologies.join(`  ${symbols.middot}  `), kind: "body" });
  if (project.features && project.features.length > 0) {
    lines.push(blank());
    lines.push({ text: "KEY FEATURES", kind: "meta" });
    for (const feature of project.features) {
      lines.push({ text: feature, kind: "bullet" });
    }
  }
  lines.push(blank());
  lines.push({ text: "─".repeat(w), kind: "rule" });
  lines.push(blank());
  const linkLine: string[] = [];
  if (project.github) linkLine.push("→ github  [o]");
  if (project.demo) linkLine.push("→ live demo  [d]");
  lines.push({ text: linkLine.join("      "), kind: "body" });
  return lines;
}

/** Home line form (kept for compatibility with the scroll engine). */
export function homeLines(width: number): StyledLine[] {
  const w = Math.max(width - 6, 30);
  return [
    { text: profile.name.toUpperCase(), kind: "h1" },
    blank(),
    { text: profile.title, kind: "body" },
    blank(),
    ...profile.description.flatMap((p) =>
      wrapText(p, w).map((t) => ({ text: t, kind: "body" as const })),
    ),
    blank(),
    { text: "CURRENTLY", kind: "meta" },
    ...profile.currentlyBuilding.map((t) => ({ text: t, kind: "bullet" as const })),
  ];
}

/** About page as a structured, scan-first profile document. */
export function aboutLines(width: number): StyledLine[] {
  const w = Math.max(width - 6, 34);
  const lines: StyledLine[] = [];

  // Numbered section heads so each block reads as a self-contained slice.
  const section = (num: string, label: string) => {
    lines.push(blank());
    lines.push({ text: `${num}  ${label}`, kind: "meta" });
    lines.push({ text: "● " + "─".repeat(w - 2), kind: "rule" });
  };
  const prose = (value: string) => {
    for (const text of wrapText(value, w)) lines.push({ text, kind: "body" });
  };
  const detail = (label: string, value: string) => {
    for (const text of wrapText(value, w)) {
      lines.push({ text, kind: "detail", label: `  ${label.padEnd(10)}`, value: text });
    }
  };

  // — 01 About —
  section("01", "ABOUT");
  profile.description.forEach((paragraph, index) => {
    if (index > 0) lines.push(blank());
    prose(paragraph);
  });

  // — 02 Capabilities —
  section("02", "CAPABILITIES");
  const skills: Array<[string, string]> = [
    ["Languages", "TypeScript · JavaScript · Rust · Solidity · C"],
    ["Frontend", "Next.js 15 · React 19 · Tailwind CSS · GSAP"],
    ["Backend", "Node.js · Express.js · Convex · Socket.io"],
    ["Blockchain", "Ethereum · Smart contracts · Web3"],
    ["Data", "MongoDB · Redis · Convex DB"],
    ["Workflow", "Git · GitHub · Vercel · AWS"],
  ];
  skills.forEach(([name, value]) => detail(name, value));

  // — 03 Education —
  section("03", "EDUCATION");
  detail("Degree", "B.Tech, Computer Science & Engineering");
  detail("Institute", "IIIT Surat · 2023–2027 · CGPA 8.4");

  // — 04 Interests —
  section("04", "INTERESTS");
  prose(profile.interests.join(`  ${symbols.middot}  `));

  // — 05 On the web —
  section("05", "ON THE WEB");
  const online: Array<[string, string]> = [
    ["GitHub", links.github.replace("https://", "")],
    ["LinkedIn", links.linkedin.replace("https://www.", "")],
    ["X / Twitter", links.twitter.replace("https://", "")],
    ["Website", links.website.replace("https://", "")],
    ["Email", profile.email.replace("mailto:", "")],
  ];
  online.forEach(([name, value]) => detail(name, value));

  // — Rail hint —
  lines.push(blank());
  lines.push({ text: `${symbols.diamond}  01 about  02 skills  03 education  04 interests  05 links`, kind: "meta", tail: "j/k scroll" });

  return lines;
}
