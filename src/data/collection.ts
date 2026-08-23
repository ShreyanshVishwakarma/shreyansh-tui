import type { CollectionCategory } from "../types/index.js";

export const collection: CollectionCategory[] = [
  {
    id: "tools",
    label: "Tools I use daily",
    items: [
      { name: "Neovim", note: "my editor, my home", url: "https://neovim.io" },
      { name: "tmux", note: "one terminal to rule them all" },
      { name: "ripgrep + fd", note: "find anything, instantly" },
      { name: "lazygit", note: "git UI that actually helps" },
      { name: "WezTerm", note: "GPU terminal with a Lua config" },
    ],
  },
  {
    id: "books",
    label: "Books that shaped me",
    items: [
      { name: "Designing Data-Intensive Applications", note: "the distributed systems bible" },
      { name: "The Rust Programming Language", note: "read it twice, still learning" },
      { name: "Crafting Interpreters", note: "made compilers feel approachable" },
      { name: "The Pragmatic Programmer", note: "timeless engineering advice" },
    ],
  },
  {
    id: "resources",
    label: "Bookmarks worth keeping",
    items: [
      { name: "OSDev Wiki", note: "for when curiosity goes too far", url: "https://wiki.osdev.org" },
      { name: "Julia Evans' zines", note: "wizardzines.com — bite-size deep dives", url: "https://wizardzines.com" },
      { name: "SQLite docs", note: "the best-written docs in software", url: "https://sqlite.org/docs.html" },
      { name: "Ink", note: "React for CLIs — built this app with it", url: "https://github.com/vadimdemedes/ink" },
    ],
  },
  {
    id: "quotes",
    label: "Quotes I return to",
    items: [
      { name: '"Make it work, make it right, make it fast."', note: "Kent Beck" },
      { name: '"Weeks of coding can save you hours of planning."', note: "anonymous" },
      { name: '"Perfection is achieved when there is nothing left to take away."', note: "Antoine de Saint-Exupéry" },
    ],
  },
];
