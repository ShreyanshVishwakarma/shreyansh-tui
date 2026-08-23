import type { CollectionCategory } from "../types/index.js";

export const collection: CollectionCategory[] = [
  {
    id: "stack",
    label: "Tech stack",
    items: [
      { name: "TypeScript", note: "daily driver" },
      { name: "JavaScript", note: "web runtime" },
      { name: "Rust", note: "systems programming" },
      { name: "Solidity", note: "smart contracts" },
      { name: "Next.js 15", note: "framework of choice" },
      { name: "React 19", note: "UI library" },
      { name: "Node.js", note: "backend runtime" },
      { name: "Express.js", note: "APIs" },
      { name: "Convex", note: "reactive backend" },
      { name: "Socket.io", note: "real-time" },
      { name: "MongoDB", note: "database" },
      { name: "SQLite WASM", note: "in-browser SQL" },
    ],
  },
  {
    id: "journey",
    label: "Timeline",
    items: [
      { name: "2023", note: "Started B.Tech at IIIT Surat" },
      { name: "2023", note: "2nd in Competitive Programming" },
      { name: "2023", note: "Started freelance development" },
      { name: "2024", note: "ScriptSorcery competition winner" },
      { name: "2025", note: "GDG Blockchain Lead" },
      { name: "2026", note: "UDBHAV Grand Finalist (LandTrust)" },
      { name: "2026", note: "National CTF event organizer" },
      { name: "2026", note: "SQLBuddy launch", url: "https://sqlbuddy-eta.vercel.app/" },
    ],
  },
  {
    id: "links",
    label: "Quick links",
    items: [
      { name: "SQLBuddy", note: "SQL interview prep", url: "https://sqlbuddy-eta.vercel.app/" },
      { name: "JustChatting", note: "Real-time E2E chat app", url: "https://justchatting-eight.vercel.app" },
      { name: "CTF Platform", note: "National CTF event", url: "https://ctf-seven-kappa.vercel.app/" },
      { name: "GitHub", note: "All my open-source work", url: "https://github.com/ShreyanshVishwakarma" },
      { name: "LinkedIn", note: "in/shreyansh-vishwakarma", url: "https://www.linkedin.com/in/shreyansh-vishwakarma-63a853296/" },
    ],
  },
  {
    id: "stats",
    label: "Stats",
    items: [
      { name: "7+", note: "Projects" },
      { name: "3+", note: "Years" },
      { name: "5", note: "Awards" },
      { name: "8.4", note: "CGPA" },
    ],
  },
];
