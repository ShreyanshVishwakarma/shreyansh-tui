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
 *   → github  [g]      → live demo  [d]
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
  lines.push({ text: "", kind: "rule" });
  lines.push(blank());
  const linkLine: string[] = [];
  if (project.github) linkLine.push("→ github  [g]");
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

/** About page as lines — editorial, quiet, scrollable. */
export function aboutLines(width: number): StyledLine[] {
  const w = Math.max(width - 6, 40);
  const lines: StyledLine[] = [];
  lines.push({ text: "ABOUT", kind: "meta" });
  lines.push(blank());
  lines.push({ text: profile.name, kind: "h1" });
  lines.push({
    text: `${profile.location} | ${profile.email.replace("mailto:", "")}`,
    kind: "body",
  });
  lines.push(blank());
  lines.push({ text: "BIO", kind: "meta" });
  lines.push(blank());
  for (const paragraph of profile.description) {
    for (const text of wrapText(paragraph, w)) {
      lines.push({ text, kind: "body" });
    }
  }
  lines.push(blank());
  lines.push({ text: "EDUCATION", kind: "meta" });
  lines.push({ text: "B.Tech CSE | IIIT Surat", kind: "body" });
  lines.push({ text: "2023–2027 | CGPA 8.4", kind: "body" });
  lines.push(blank());
  lines.push({ text: "SKILLS", kind: "meta" });
  const skills: Array<[string, string]> = [
    ["Languages", "TypeScript | JavaScript | Rust | Solidity | C"],
    ["Frontend", "Next.js 15 | React 19 | Tailwind CSS | GSAP"],
    ["Backend", "Node.js | Express.js | Convex | Socket.io"],
    ["Blockchain", "Ethereum | Smart Contracts | Web3"],
    ["Database", "MongoDB | Redis | Convex DB"],
    ["Tools", "Git | GitHub | Vercel | AWS"],
  ];
  for (const [label, list] of skills) {
    lines.push({ text: `${label.padEnd(12)}${list}`, kind: "body" });
  }
  lines.push(blank());
  lines.push({ text: "INTERESTS", kind: "meta" });
  lines.push({ text: profile.interests.join("  |  "), kind: "body" });
  lines.push(blank());
  lines.push({ text: "", kind: "rule" });
  lines.push(blank());
  lines.push({ text: "LINKS", kind: "meta" });
  lines.push({ text: `GitHub      ${links.github.replace("https://", "")}`, kind: "body" });
  lines.push({ text: `LinkedIn    ${links.linkedin.replace("https://www.", "")}`, kind: "body" });
  lines.push({ text: `X (Twitter) ${links.twitter.replace("https://", "")}`, kind: "body" });
  lines.push({ text: `Website     ${links.website.replace("https://", "")}`, kind: "body" });
  lines.push({
    text: `Email       ${profile.email.replace("mailto:", "")}`,
    kind: "body",
  });
  return lines;
}
