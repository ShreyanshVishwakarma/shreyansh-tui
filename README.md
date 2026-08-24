# shreyansh

> A personal portfolio that lives in your terminal.

Run it instantly — no install, no clone:

```bash
npx shreyansh
```

```bash
bunx shreyansh
```

<!-- TODO: replace with a real screenshot/GIF after first run
![screenshot](docs/screenshot.png)
-->

## Features

- **Purpose-led entry** — choose a hiring, builder, technical-reader, or free-roam lens before navigating
- **Interactive project browser** — select a project, read about it, jump straight to GitHub or a live demo
- **Markdown blog reader** — articles live as `.md` files and render natively in the terminal, with scrolling

- **Command palette** (`Ctrl+K`) — fuzzy-search every section and link
- **Help overlay** (`?`) — all shortcuts, one keypress away
- **Responsive** — adapts to any terminal size; graceful message when it's too small
- **Fast & offline** — no network requests at startup; everything ships in the package

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `h` / `l` or `←` / `→` | Previous / next section |
| `j` / `k` or `↑` / `↓` | Move down / up · scroll |
| `Enter` | Select / open / expand |
| `Esc` | Back |
| `g` / `G` | Jump to top / bottom |
| `Ctrl+U` / `Ctrl+D` | Page up / page down |
| `o` | Open a selected external link |
| `L` | Switch portfolio perspective |
| `Ctrl+K` | Command palette |
| `?` | Shortcuts overlay |
| `q` or `Ctrl+C` | Quit |

## Make it yours

All content lives in plain data files — the UI just renders them:

```
src/
├── data/
│   ├── profile.ts      # name, title, bio, interests
│   ├── projects.ts     # your projects
│   └── blogs.ts        # blog index (title/date/tags per post)
└── content/
    └── blogs/          # one markdown file per post: <slug>.md
```

Edit those files, rebuild, publish. The semantic theme is centralized in
`src/theme/` (colors, spacing, symbols) if you want a different look. Set
`NO_COLOR=1` to suppress color or `TUI_ASCII=1` for ASCII-safe decorations.

## CLI

```bash
shreyansh --help      # usage + shortcuts
shreyansh --version   # version number
```

## Development

Requires Node.js 18+ (Bun works great too).

```bash
bun install        # or: npm install

bun run dev        # run the TUI locally with hot-ish reload via tsx
bun run build      # bundle to dist/ with tsup
bun run typecheck  # tsc --noEmit
bun run lint       # eslint
```

npm equivalents: `npm run dev`, `npm run build`, etc.

### Testing the real package

Don't trust dev mode — test the artifact:

```bash
npm run build
npm pack
npx ./shreyansh-0.1.0.tgz
```

> Tarball name reflects the current `version` in `package.json` — the file above
> is `shreyansh-<version>.tgz`.

## Publishing

```bash
npm login
npm publish
```

CI (`.github/workflows/`) runs typecheck → lint → build on every push, and a
release workflow publishes to npm when a GitHub release is tagged (`NPM_TOKEN`
stored as a repository secret — never in source).

## Architecture

```
src/
├── cli.tsx               # entrypoint: arg parsing, ink render
├── App.tsx               # layout composition + central keyboard handling
├── state/navigation.ts   # reducer: page/view/selection model
├── components/           # Header, StatusBar, ScrollableLines,
│                         # MarkdownView, CommandPalette, HelpOverlay
├── pages/                # Home, Projects, Blogs, About
├── hooks/                # useTerminalSize, useClock
├── utils/                # openUrl, markdown parser, fuzzy search, wrap
├── data/                 # ← edit your content here
└── types/                # shared types
```

Navigation is a single reducer driven by one keyboard handler in `App.tsx`;
pages are purely presentational. Markdown is parsed with `marked` into blocks
and rendered as Ink elements. URLs open cross-platform via the `open` package.

## License

MIT
