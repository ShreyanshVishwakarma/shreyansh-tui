import type { BlogMeta } from "../types/index.js";

// TODO: Add your blog posts here and drop the matching .md files
// into content/blogs/<slug>.md
export const blogIndex: BlogMeta[] = [
  {
    slug: "example-post",
    title: "Example Post Title",
    date: "01 Jan 2026",
    summary: "One-line summary of what this post covers.",
    tags: ["tag-one", "tag-two"],
  },
];
