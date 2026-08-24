import { marked } from "marked";

export type Block =
  | { kind: "heading"; level: number; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "code"; text: string; lang: string }
  | { kind: "list"; items: string[] }
  | { kind: "quote"; text: string }
  | { kind: "rule" };

interface RawToken {
  type: string;
  depth?: number;
  text?: string;
  lang?: string;
  href?: string;
  tokens?: RawToken[];
  items?: RawToken[];
}

/** Flatten inline markdown (links, emphasis) to plain text. */
function inlineText(token: RawToken): string {
  const text = token.tokens && token.tokens.length > 0
    ? token.tokens.map(inlineText).join("")
    : token.text ?? "";
  // Keeping the destination makes links useful in a terminal even without
  // OSC-8 support, while plain emphasis remains quiet text.
  return token.type === "link" && token.href ? `${text} <${token.href}>` : text;
}

/** Parse a markdown string into a flat list of renderable blocks. */
export function parseMarkdown(md: string): Block[] {
  const tokens = marked.lexer(md) as unknown as RawToken[];
  const blocks: Block[] = [];

  for (const token of tokens) {
    switch (token.type) {
      case "heading":
        if (typeof token.text === "string") {
          blocks.push({ kind: "heading", level: token.depth ?? 1, text: token.text });
        }
        break;
      case "paragraph":
        blocks.push({ kind: "paragraph", text: inlineText(token).replace(/\n/g, " ") });
        break;
      case "code":
        blocks.push({
          kind: "code",
          text: (token.text ?? "").replace(/\n$/, ""),
          lang: token.lang ?? "",
        });
        break;
      case "list":
        if (token.items) {
          blocks.push({
            kind: "list",
            items: token.items.map((item) => inlineText(item).replace(/\n/g, " ")),
          });
        }
        break;
      case "blockquote":
        if (token.tokens) {
          for (const inner of token.tokens) {
            if (inner.type === "paragraph") {
              blocks.push({ kind: "quote", text: inlineText(inner) });
            }
          }
        }
        break;
      case "hr":
        blocks.push({ kind: "rule" });
        break;
      default:
        break;
    }
  }

  return blocks;
}
