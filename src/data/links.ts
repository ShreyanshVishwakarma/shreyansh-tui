import type { SocialLink } from "../types/index.js";

export const links = {
  github: "https://github.com/ShreyanshVishwakarma",
  linkedin: "https://www.linkedin.com/in/shreyansh-vishwakarma-63a853296/",
  twitter: "https://x.com/shreyansh_0x0_",
  website: "https://shreyansh.is-a.dev",
  email: "mailto:shreyanshvish004@gmail.com",
  emailAlt: "mailto:shreyanshvishwakarma@outlook.in",
} as const;

export const socials: SocialLink[] = [
  { label: "GitHub", url: links.github },
  { label: "LinkedIn", url: links.linkedin },
  { label: "X (Twitter)", url: links.twitter },
  { label: "Website", url: links.website },
  { label: "Email", url: links.email },
];
