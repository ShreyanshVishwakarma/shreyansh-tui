# Terminal / CLI design taste

- Prefers a "neo-retro" terminal aesthetic: minimalist editorial publication + retro computing + modern developer tool — monochrome, low-color, high-contrast, text-first, information-dense, with Swiss-grid / neo-brutalist structure, thin hairlines, and generous whitespace. Confidence: 0.95

- Restricts color to a monochrome gray ramp with a single restrained, muted phosphor-green accent used sparingly (cursor, active tab, selection) — deliberately desaturated, not neon. Confidence: 0.95

- Explicitly rejects the clichéd "hacker terminal" look: no green-on-black Matrix aesthetic, no neon colors, no fake code rain, no excessive ASCII art. The feel should be closer to a minimalist editorial publication than a generic CLI. Confidence: 0.95

- Prefers chunky 8-bit / pixel-art ASCII block-letter display typography for the hero name, kept fully static — no glitch shadow, no blinking cursor, no entrance animation — with dense monospace text for body copy. Confidence: 0.9

- Prefers terminal-native UI chrome: thin hairline dividers and borders, outlined pill-like navigation controls, compact metadata, collapsible sections, subtle scroll indicators, and a persistent keyboard-driven status bar. Confidence: 0.85

- Prefers restrained, subtle animation: progressive reveals, slide-in/fade-in content, smooth tab transitions, micro-interactions, animated selection states, terminal cursor effects, scanline/CRT flicker, typewriter effects, and transitions in the 150–300ms range — no flashy animations. Confidence: 0.9

- Wants terminal tools to support both keyboard navigation and full mouse interaction: clickable links/tabs/rows, hover states, and scroll-wheel support. Confidence: 0.9

- Communicates design intent by supplying precise visual-language briefs (exact descriptive phrases and aesthetic keywords) and expects the agent to follow that phrasing closely. Confidence: 0.7

- Prefers `|` pipe as the inline metadata separator between items (title/tags/skills) over the `·` middle dot. Confidence: 0.85

- Wants content pages (blogs, collection, about) laid out as organized grids / card-based panes rather than plain vertical lists, and explicitly asks for creative layout solutions ("use grids to make things more organized, use some creativity"). Confidence: 0.7

- Expects quitting the TUI (q / Ctrl+C) to fully restore the terminal — leave the alternate screen, disable mouse tracking, show the cursor — leaving zero residue or stale frames on screen after exit. Confidence: 0.8
