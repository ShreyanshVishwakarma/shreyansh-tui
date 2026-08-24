# Terminal / CLI design taste

- Prefers a "neo-retro" terminal aesthetic: minimalist editorial publication + retro computing + modern developer tool — monochrome, low-color, high-contrast, text-first, information-dense, with Swiss-grid / neo-brutalist structure, thin hairlines, and generous whitespace. Confidence: 0.95

- Restricts color to a monochrome gray ramp with a single restrained, muted phosphor-green accent used sparingly (cursor, active tab, selection) — deliberately desaturated, not neon. Confidence: 0.95

- Explicitly rejects the clichéd "hacker terminal" look: no green-on-black Matrix aesthetic, no neon colors, no fake code rain, no excessive ASCII art. The feel should be closer to a minimalist editorial publication than a generic CLI. Confidence: 0.95

- Prefers chunky 8-bit / pixel-art ASCII block-letter display typography for the hero name, kept fully static — no glitch shadow, no blinking cursor, no entrance animation — with dense monospace text for body copy. Confidence: 0.9

- Prefers terminal-native UI chrome: thin hairline dividers and borders, outlined pill-like navigation controls, compact metadata, collapsible sections, subtle scroll indicators, and a persistent keyboard-driven status bar. Confidence: 0.85

- Prefers restrained, subtle animation: progressive reveals, slide-in/fade-in content, smooth tab transitions, micro-interactions, animated selection states, terminal cursor effects, scanline/CRT flicker, typewriter effects, and transitions in the 150–300ms range — no flashy animations. Confidence: 0.9

- Wants terminal tools to support both keyboard navigation and full mouse interaction: clickable links/tabs/rows, hover states, and scroll-wheel support. Confidence: 0.9
- Requires strict input-method parity for interactive elements: pressing Enter on a highlighted row must open the exact same target as clicking that row — any divergence between the click handler and the keyboard-activation index mapping is reported as a bug and must be fixed by making both paths resolve from the same source of truth. Confidence: 0.9

- Communicates design intent by supplying precise visual-language briefs (exact descriptive phrases and aesthetic keywords) and expects the agent to follow that phrasing closely. Confidence: 0.7
- When a browser-only effect (e.g. a variable-font "pressure/hover typography" package) cannot work in a terminal, wants a faithful terminal-native equivalent that preserves the *feeling* using ANSI capabilities (brightness, bold, focus states) rather than dropping it — built on the site's existing glyph typography and respecting keyboard parity and a reduced-motion path. Confidence: 0.85
- Wants the "wow"/crazy effect in a title to be deliberately bounded: it happens once on launch or only on an explicit trigger (e.g. Enter), then the animation settles back into the clean static title — the contrast between the explosive particle/gradient moment and the calm resting state is the point. No continuous/ambient motion. Confidence: 0.9
- Prefers decorative title-typography interaction to stay out of the way of navigation: arrow keys (and h/l) must not be hijacked by individual-letter hover/focus control on the main page, because navigation is more important. Reserve that interaction for a dedicated demo/scratch page or a passive one-time sweep. Confidence: 0.85
- Treats any change in the overall block's render width / baked centering through an animation as a bug: when the resting cursor or an end state extends a trimmed row's width, the whole centered block "shifts to the left" and the user flags it immediately ("at the end of animation, the entire font gets shifted to left a little"). Wants the logo/block to stay horizontally glued in place across the whole animation — an end-of-sweep resting geometry must produce identical block width (and centering) to the pre-animation state, so nothing visibly slides.
- Likes the "gravity/particle-field" treatment of the name — cells bend toward or away from a controllable energy cursor and spring back, plus a scatter-and-reform "warp" on Enter — as a terminal-native stand-in for VFX typography, provided it bounds to a static name at rest/reform. Confidence: 0.75
- For the gravity/particle-field hero interaction, the energy cursor must be an always-visible, immediately-movable ball driven by hjkl/arrow keys — it must not be hidden, disabled, or parked off-screen as a "summon" gimmick. The user calls out (e.g. "where is the cursor that hjkl or arrow to move that ball and distort the text?") when the cursor is missing or non-interactive, and expects it to be visibly parked on the logo and functional at the launch moment. Confidence: 0.8
- For the launch/greet auto-reveal animation specifically, wants the energy cursor hidden until the animation starts (it should be "nowhere to be seen" beforehand and appear first only as the reveal begins), then after the sweep it should rest in genuinely free space — a cell whose nearest particle is beyond the gravity radius so it distorts nothing — after which hjkl/arrow control resumes. By default the resting/home position is the free **top-right** corner of the block, and when the cursor does the auto-reveal sweep it should ride the seam row **all the way to the right edge** (full grid width, `GRID_WIDTH - 1`) before rising to that top-right rest — not stop partway. Confidence: 0.65

- Supplies the exact type/glyph art for the hero by pasting the block-glyph font into chat and expects the agent to transcribe it verbatim (preserving every block char and internal whitespace) as the particle source — not to paraphrase, pick a different style, or gate it behind selectable variants; if the render "is not quite right," swap in the user's exact font directly and re-validate. Confidence: 0.75

- Prefers `|` pipe as the inline metadata separator between items (title/tags/skills) over the `·` middle dot. Confidence: 0.85

- Wants content pages (blogs, collection, about) laid out as organized grids / card-based panes rather than plain vertical lists, and explicitly asks for creative layout solutions ("use grids to make things more organized, use some creativity"). Confidence: 0.7
- Dislikes content that reads like a flat "notepad" wall of text with no separation between sections; wants clear, chaptered section separation and structure. Confidence: 0.85
- Considers choppy scroll that jumps a full viewport per mouse-wheel tick a defect; prefers smooth scrolling that nudges a line at a time so movement feels deliberate and readable. Confidence: 0.85

- Expects quitting the TUI (q / Ctrl+C) to fully restore the terminal — leave the alternate screen, disable mouse tracking, show the cursor — leaving zero residue or stale frames on screen after exit. Confidence: 0.8
