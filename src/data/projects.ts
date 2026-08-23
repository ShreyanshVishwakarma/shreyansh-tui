import type { Project } from "../types/index.js";

// TODO: Add your real projects here. Each entry renders on the
// Projects page; github/demo URLs are optional.
export const projects: Project[] = [
  {
    name: "Project One",
    description: "Short one-line description of the project.",
    longDescription: [
      "A longer description shown in the project detail view.",
      "Explain what it does, why you built it, and anything interesting",
      "about the implementation.",
    ],
    technologies: ["TypeScript", "React"],
    github: "https://github.com/yourname/project-one",
    demo: "https://project-one.example.com",
    year: "2026",
  },
];
