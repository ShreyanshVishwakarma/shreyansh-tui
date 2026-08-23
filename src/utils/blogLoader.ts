import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

function contentRoots(): string[] {
  // Bundled: <pkg>/dist/cli.js → <pkg>/content/blogs
  // Dev: <repo>/src/utils/blogLoader.ts → <repo>/content/blogs
  return [join(here, "..", "content", "blogs"), join(here, "..", "..", "content", "blogs")];
}

export function loadBlog(slug: string): string {
  for (const root of contentRoots()) {
    const file = join(root, `${slug}.md`);
    if (existsSync(file)) return readFileSync(file, "utf8");
  }
  return `# Missing article\n\nCould not find content for "${slug}".`;
}
