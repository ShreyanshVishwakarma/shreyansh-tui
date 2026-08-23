import type { SocialLink } from "../types/index.js";

export const links = {
  github: "https://github.com/shreyansh",
  linkedin: "https://www.linkedin.com/in/shreyansh",
  website: "https://shreyansh.example.com",
  resume: "https://shreyansh.example.com/resume.pdf",
} as const;

export const socials: SocialLink[] = [
  { label: "GitHub", url: links.github },
  { label: "LinkedIn", url: links.linkedin },
  { label: "Website", url: links.website },
  { label: "Resume", url: links.resume },
];
