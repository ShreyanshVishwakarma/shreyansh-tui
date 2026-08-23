import type { Profile } from "../types/index.js";

export const profile: Profile = {
  name: "Shreyansh",
  handle: "shreyansh",
  title: "CS student · systems tinkerer · tool builder",
  tagline: "I build software, experiment with systems, and explore AI and developer tooling.",
  description: [
    "I'm a computer science student who learns best by building things",
    "that I would actually use. Lately that means databases, editor",
    "tooling and experiments in making AI agents genuinely useful.",
  ],
  interests: ["Rust", "Databases", "AI / LLMs", "Developer Tools"],
  currentlyBuilding: [
    "a tiny LSM-tree storage engine",
    "an MCP server for Unreal Engine",
    "this very TUI",
  ],
  location: "India",
  email: "mailto:shreyansh@example.com",
};
