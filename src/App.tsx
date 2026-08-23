import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { Box, Text, useApp, useInput } from "ink";
import { Shell } from "./components/Shell.js";
import { TopBar, TabBar } from "./components/TopBar.js";
import type { TabItem } from "./components/TopBar.js";
import { StatusBar } from "./components/StatusBar.js";
import type { StatusMode } from "./components/StatusBar.js";
import type { MarqueeItem } from "./components/Marquee.js";
import { CommandPalette } from "./components/CommandPalette.js";
import type { Command } from "./components/CommandPalette.js";
import { HelpOverlay } from "./components/HelpOverlay.js";
import { ScrollableLines } from "./components/ScrollableLines.js";
import type { ScrollHandle } from "./components/ScrollableLines.js";
import { buildMarkdownLines, blank } from "./components/MarkdownView.js";
import { Greet } from "./components/Greet.js";
import { Home } from "./pages/Home.js";
import { ProjectList } from "./pages/ProjectList.js";
import { BlogList } from "./pages/BlogList.js";
import { BlogHeader, BlogFooter } from "./pages/BlogChrome.js";
import { Collection, flattenCollection, initialExpanded } from "./pages/Collection.js";
import { initialState, reducer, PAGES } from "./state/navigation.js";
import { profile } from "./data/profile.js";
import { projects } from "./data/projects.js";
import { blogIndex } from "./data/blogs.js";
import { socials } from "./data/links.js";
import { loadBlog } from "./utils/blogLoader.js";
import { projectLines, aboutLines } from "./utils/lines.js";
import { openUrl } from "./utils/openUrl.js";
import { wrapText } from "./utils/wrap.js";
import { ink } from "./theme/index.js";
import { isTooSmall, useTerminalSizeSafe } from "./hooks/useTerminalSize.js";
import {
  useMouse,
  enableMouseTracking,
  disableMouseTracking,
  hitTest,
  type MouseEvent,
  type HitRegion,
} from "./hooks/useMouse.js";
import type { Page } from "./types/index.js";

const PAGE_LABELS: Record<string, string> = {
  home: "home",
  projects: "projects",
  blogs: "blogs",
  collection: "collection",
  about: "about",
};

/** Home accordion section order (for Tab/Shift+Tab and digit jumps). */
const HOME_SECTIONS = ["about", "currently", "learning"] as const;
type HomeSection = (typeof HOME_SECTIONS)[number];

/** Shell geometry — must match Shell.tsx. */
const PAD = 3;
const CONTENT_LEFT = PAD + 1; // 1-based column where the content area starts.
const CONTENT_TOP = 5; // 1-based row where the content area starts.

interface MouseHover {
  tab: string | null;
  homeSection: string | null;
  homeLink: number | null;
  project: number | null;
  blog: number | null;
  collection: number | null;
  aboutLink: number | null;
}

const NO_HOVER: MouseHover = {
  tab: null,
  homeSection: null,
  homeLink: null,
  project: null,
  blog: null,
  collection: null,
  aboutLink: null,
};

export function App({ startPhase = "greet" }: { startPhase?: "greet" | "main" }) {
  const [phase, setPhase] = useState<"greet" | "main">(startPhase);
  const [state, dispatch] = useReducer(reducer, initialState);
  const [expanded, setExpanded] = useState<boolean[]>(initialExpanded);
  const [homeOpen, setHomeOpen] = useState<Record<string, boolean>>({
    about: false,
    currently: false,
    learning: false,
  });
  const [homeFocus, setHomeFocus] = useState<string | null>("about");
  const [fraction, setFraction] = useState(0);
  const [hover, setHover] = useState<MouseHover>(NO_HOVER);
  const scrollRef = useRef<ScrollHandle | null>(null);
  const { exit } = useApp();
  const size = useTerminalSizeSafe();

  const viewportHeight = Math.max(size.rows - 7, 3);
  const contentWidth = Math.max(size.columns - 8, 40);

  // Enable mouse tracking for the whole session; disable on unmount.
  useEffect(() => {
    enableMouseTracking();
    return () => disableMouseTracking();
  }, []);

  const collectionRows = useMemo(() => flattenCollection(expanded), [expanded]);
  const activeProject = projects[state.projectsIndex];
  const activeBlog = blogIndex[state.blogsIndex];

  const blogLines = useMemo(() => {
    if (!activeBlog || state.blogsMode !== "detail") return [];
    return buildMarkdownLines(loadBlog(activeBlog.slug), contentWidth, {
      skipFirstHeading: true,
    });
  }, [activeBlog, state.blogsMode, contentWidth]);

  const quit = useCallback(() => {
    disableMouseTracking();
    exit();
  }, [exit]);

  const commands: Command[] = useMemo(() => {
    const pageCommands: Command[] = PAGES.map((page) => ({
      id: `goto-${page}`,
      label: `Go to ${PAGE_LABELS[page]}`,
      hint: "section",
      run: () => dispatch({ type: "goto", page }),
    }));

    const linkCommands: Command[] = socials.map((social) => ({
      id: `open-${social.label.toLowerCase()}`,
      label: `Open ${social.label}`,
      hint: "link",
      run: () => openUrl(social.url),
    }));

    return [
      ...pageCommands,
      ...linkCommands,
      {
        id: "open-email",
        label: "Send Email",
        hint: "link",
        run: () => openUrl(profile.email),
      },
      {
        id: "help",
        label: "Show Shortcuts",
        hint: "help",
        run: () => dispatch({ type: "set-overlay", overlay: "help" }),
      },
      { id: "quit", label: "Quit", hint: "exit", run: quit },
    ];
  }, [quit]);

  const isScrollContext =
    state.page === "home" ||
    state.page === "about" ||
    (state.page === "projects" && state.projectsMode === "detail") ||
    (state.page === "blogs" && state.blogsMode === "detail");

  useInput((input, key) => {
    if (key.ctrl && input === "c") {
      quit();
      return;
    }

    // Intro phase: Enter continues to the main dashboard; q / Esc quits.
    if (phase === "greet") {
      if (key.return) {
        setPhase("main");
        return;
      }
      if (input === "q" || key.escape) {
        quit();
        return;
      }
      return;
    }

    if (state.overlay === "palette") return; // Palette owns the keyboard.
    if (state.overlay === "help") {
      dispatch({ type: "set-overlay", overlay: "none" });
      return;
    }

    if (input === "q") return quit();
    if (key.ctrl && input === "k") {
      setFraction(0);
      dispatch({ type: "set-overlay", overlay: "palette" });
      return;
    }
    if (input === "?") {
      setFraction(0);
      dispatch({ type: "set-overlay", overlay: "help" });
      return;
    }
    if (key.escape) return void dispatch({ type: "back" });

    if (input === "h" || key.leftArrow) return void dispatch({ type: "page-left" });
    if (input === "l" || key.rightArrow) return void dispatch({ type: "page-right" });

    if (key.return) {
      if (state.page === "home") {
        // Enter toggles the focused home accordion section.
        if (homeFocus) toggleHomeSection(homeFocus);
        return;
      }
      if (state.page === "collection") {
        toggleCollectionRow(state.collectionRow);
      } else if (
        (state.page === "projects" && state.projectsMode === "list") ||
        (state.page === "blogs" && state.blogsMode === "list")
      ) {
        setFraction(0);
        dispatch({ type: "select" });
      }
      return;
    }

    // Home accordion focus movement (Tab / Shift+Tab / digits).
    if (state.page === "home") {
      if (key.tab) {
        const dir = key.shift ? -1 : 1;
        const idx = HOME_SECTIONS.indexOf(homeFocus as HomeSection);
        const next = HOME_SECTIONS[(idx + dir + HOME_SECTIONS.length) % HOME_SECTIONS.length];
        if (next) setHomeFocus(next);
        return;
      }
      const digit = Number.parseInt(input, 10);
      if (!Number.isNaN(digit) && digit >= 1 && digit <= HOME_SECTIONS.length) {
        const section = HOME_SECTIONS[digit - 1];
        if (section) setHomeFocus(section);
        return;
      }
    }

    // Scroll contexts (home / about / detail views).
    const scroll = scrollRef.current;
    if (isScrollContext && scroll) {
      if (key.upArrow || input === "k") return void scroll.lineUp();
      if (key.downArrow || input === "j") return void scroll.lineDown();
      if (key.ctrl && input === "u") return void scroll.pageUp();
      if (key.ctrl && input === "d") return void scroll.pageDown();
      if (input === "g") return void scroll.toTop();
      if (input === "G") return void scroll.toBottom();
    }

    // List selection movement.
    const max =
      state.page === "projects"
        ? projects.length - 1
        : state.page === "blogs"
          ? blogIndex.length - 1
          : collectionRows.length - 1;

    if ((input === "j" || key.downArrow) && max >= 0) {
      dispatch({ type: "move-down", max });
      return;
    }
    if (input === "k" || key.upArrow) {
      dispatch({ type: "move-up" });
      return;
    }
    if (input === "g" && max >= 0) {
      dispatch({ type: "select-top" });
      return;
    }
    if (input === "G" && max >= 0) {
      dispatch({ type: "select-bottom", max });
      return;
    }

    // Open links.
    if (input === "o") {
      const row = collectionRows[state.collectionRow];
      if (state.page === "collection" && row?.type === "item" && row.url) {
        openUrl(row.url);
      }
    }
    if (state.page === "projects" && state.projectsMode === "detail" && activeProject) {
      if (input === "g" && activeProject.github) openUrl(activeProject.github);
      if (input === "d" && activeProject.demo) openUrl(activeProject.demo);
    }
  });

  function toggleCollectionRow(rowIndex: number): void {
    const row = collectionRows[rowIndex];
    if (!row || row.type !== "category") return;
    setExpanded((prev) =>
      prev.map((open, i) => (i === row.categoryIndex ? !open : open)),
    );
  }

  function toggleHomeSection(id: string): void {
    setHomeOpen((prev) => ({ ...prev, [id]: !(prev[id] ?? false) }));
    setHomeFocus(id);
  }

  const counts = {
    projects: projects.length,
    blogs: blogIndex.length,
    collection: collectionRows.length,
  };

  const tabs: TabItem[] = PAGES.map((p) => ({
    id: p,
    label: PAGE_LABELS[p] ?? p,
    count: p === "projects" ? counts.projects : p === "blogs" ? counts.blogs : undefined,
  }));

  // Marquee hints for the status bar.
  const hints: MarqueeItem[] = useMemo(() => {
    switch (state.page) {
      case "projects":
        return state.projectsMode === "detail"
          ? [
              { label: "j/k scroll", action: "↑↓" },
              { label: "g github", action: "open" },
              { label: "d demo", action: "open" },
              { label: "esc back", action: "back" },
            ]
          : [
              { label: "j/k select", action: "↑↓" },
              { label: "enter open", action: "↵" },
              { label: "esc back", action: "back" },
            ];
      case "blogs":
        return state.blogsMode === "detail"
          ? [
              { label: "j/k scroll", action: "↑↓" },
              { label: "esc back", action: "back" },
            ]
          : [
              { label: "j/k select", action: "↑↓" },
              { label: "enter read", action: "↵" },
            ];
      case "collection":
        return [
          { label: "enter expand", action: "↵" },
          { label: "o open link", action: "↗" },
          { label: "j/k navigate", action: "↑↓" },
        ];
      case "about":
        return [
          { label: "ctrl+k commands", action: "⌘K" },
          { label: "? shortcuts", action: "?" },
        ];
      default:
        return [
          { label: "←/→ navigate", action: "⇄" },
          { label: "? help", action: "?" },
          { label: "ctrl+k palette", action: "⌘K" },
          { label: "q quit", action: "q" },
        ];
    }
  }, [state]);

  // ---- Mouse handling ---------------------------------------------------
  // Home geometry (mirrors Home.tsx layout).
  const homeLayout = useMemo(() => {
    const w = Math.max(contentWidth - 4, 40);
    const taglineRows = wrapText(profile.tagline, w).length;
    // Home content rows (0-based within the content area):
    //   0: name header
    //   1: location
    //   2..2+t-1: tagline
    //   t+2: divider
    //   t+3: about header
    //   t+4: currently header
    //   t+5: learning header
    //   t+6: divider
    //   t+7: connect label
    //   t+8..: connect rows
    const aboutRow = CONTENT_TOP + 1 + taglineRows + 3;
    const currentlyRow = aboutRow + 1;
    const learningRow = currentlyRow + 1;
    const connectLabelRow = learningRow + 2;
    const connectStartRow = connectLabelRow + 1;
    const startX = CONTENT_LEFT + 1; // Home paddingLeft = 1
    return {
      startX,
      aboutRow,
      currentlyRow,
      learningRow,
      connectStartRow,
    };
  }, [contentWidth]);

  const handleMouse = (event: MouseEvent): void => {
    if (event.kind === "wheel") {
      const scroll = scrollRef.current;
      if (isScrollContext && scroll) {
        if (event.direction === "up") scroll.pageUp();
        else scroll.pageDown();
      } else if (event.direction === "up") {
        dispatch({ type: "move-up" });
      } else {
        const max =
          state.page === "projects"
            ? projects.length - 1
            : state.page === "blogs"
              ? blogIndex.length - 1
              : collectionRows.length - 1;
        if (max >= 0) dispatch({ type: "move-down", max });
      }
      return;
    }

    // Only left-press / release / move matter for interaction.
    if (event.kind === "move" && event.button !== "none") return;
    if (event.kind === "press" && event.button !== "left") return;
    if (event.kind === "release" && event.button !== "left") return;

    const { x, y } = event;

    // Tab bar (row 3).
    const tabRegions = computeTabRegions(size.columns);
    const tabIndex = tabRegions.findIndex((r) => hitTest(r.region, event));
    if (tabIndex >= 0) {
      if (event.kind === "release") {
        const id = tabRegions[tabIndex]?.id;
        if (id) dispatch({ type: "goto", page: id as Page });
      } else if (event.kind === "move") {
        setHover((h) => ({ ...h, tab: tabRegions[tabIndex]?.id ?? null }));
        return;
      }
      return;
    } else if (event.kind === "move") {
      setHover((h) => (h.tab === null ? h : { ...h, tab: null }));
    }

    // TopBar utilities: "? help" and "⌘K" on row 1.
    if (event.kind === "release" && y === 1) {
      const clusterEnd = size.columns - PAD; // last column of the cluster
      const totalW = 6 + 5 + 2; // "? help" + "  ·  " + "⌘K"
      const clusterStart = clusterEnd - totalW + 1;
      if (x >= clusterStart && x < clusterStart + 6) {
        dispatch({ type: "set-overlay", overlay: "help" });
        return;
      }
      if (x >= clusterStart + 11 && x <= clusterEnd) {
        dispatch({ type: "set-overlay", overlay: "palette" });
        return;
      }
    }

    // Content interactions per page.
    if (state.overlay !== "none") return;

    if (state.page === "home") {
      const { startX, aboutRow, currentlyRow, learningRow, connectStartRow } = homeLayout;
      const rowWidth = contentWidth;

      // Accordion header rows: click toggles the section.
      const sectionAt = (r: number): string | null => {
        if (r === aboutRow) return "about";
        if (r === currentlyRow) return "currently";
        if (r === learningRow) return "learning";
        return null;
      };

      const sectionId = y >= CONTENT_TOP && y <= CONTENT_TOP + viewportHeight ? sectionAt(y) : null;

      if (event.kind === "move") {
        setHover((h) => ({
          ...h,
          homeSection: sectionId,
          homeLink: sectionId === null && y === connectStartRow ? 0 : null,
        }));
        return;
      }

      if (event.kind === "release") {
        if (sectionId && x >= startX && x <= startX + rowWidth) {
          toggleHomeSection(sectionId);
          return;
        }
        // Connect rows: click opens the social URL.
        const rowIndex = y - connectStartRow;
        if (rowIndex >= 0 && rowIndex < socials.length) {
          const url = socials[rowIndex]?.url;
          if (url) openUrl(url);
        }
      }
      return;
    }

    if (state.page === "projects" && state.projectsMode === "list") {
      const regions = projects.map((_, i) => {
        const top = CONTENT_TOP + 4 + i * 6;
        return { index: i, region: { left: CONTENT_LEFT + 1, top, width: contentWidth, height: 1 } };
      });
      const hit = regions.find((r) => hitTest(r.region, event));
      if (event.kind === "move") {
        setHover((h) => ({ ...h, project: hit?.index ?? null }));
      } else if (event.kind === "release" && hit) {
        dispatch({ type: "set-index", page: "projects", index: hit.index });
        dispatch({ type: "select" });
      }
      return;
    }

    if (state.page === "projects" && state.projectsMode === "detail") {
      // "→ github  [g]" / "→ live demo  [d]" at the bottom of the scroll buffer.
      const links = projectLines(activeProject as never, contentWidth).slice(-1)[0] ?? null;
      if (links) {
        const yLine = Math.min(
          CONTENT_TOP + 1 + (projectLines(activeProject as never, contentWidth).length - 1),
          CONTENT_TOP + viewportHeight,
        );
        if (event.kind === "release" && y === yLine && x > CONTENT_LEFT) {
          const ghIndex = links.text.indexOf("github");
          const demoIndex = links.text.indexOf("demo");
          if (ghIndex >= 0 && x <= CONTENT_LEFT + ghIndex + 8) {
            if (activeProject?.github) openUrl(activeProject.github);
          } else if (demoIndex >= 0) {
            if (activeProject?.demo) openUrl(activeProject.demo);
          }
        }
      }
      return;
    }

    if (state.page === "blogs" && state.blogsMode === "list") {
      let yCursor = CONTENT_TOP + 4;
      let hitIndex: number | null = null;
      for (let i = 0; i < blogIndex.length; i++) {
        const blockH = i === state.blogsIndex ? 3 : 1;
        if (y >= yCursor && y < yCursor + 1) hitIndex = i;
        yCursor += blockH;
      }
      if (event.kind === "move") {
        setHover((h) => ({ ...h, blog: hitIndex }));
      } else if (event.kind === "release" && hitIndex !== null) {
        dispatch({ type: "set-index", page: "blogs", index: hitIndex });
        dispatch({ type: "select" });
      }
      return;
    }

    if (state.page === "collection") {
      const rowIndex = y - (CONTENT_TOP + 4);
      if (rowIndex >= 0 && rowIndex < collectionRows.length) {
        const row = collectionRows[rowIndex];
        if (event.kind === "move") {
          setHover((h) => ({ ...h, collection: rowIndex }));
        } else if (event.kind === "release") {
          dispatch({ type: "set-index", page: "collection", index: rowIndex });
          if (row?.type === "category") toggleCollectionRow(rowIndex);
          else if (row?.type === "item" && row.url) openUrl(row.url);
        }
      } else if (event.kind === "move") {
        setHover((h) => (h.collection === null ? h : { ...h, collection: null }));
      }
      return;
    }

    if (state.page === "about") {
      const links = aboutLines(contentWidth);
      const linkLineIndices = [links.length - 3, links.length - 2, links.length - 1];
      const lineY = linkLineIndices.map((idx) => CONTENT_TOP + 1 + idx);
      const hit = lineY.findIndex((ly) => y === ly);
      if (event.kind === "move") {
        setHover((h) => ({ ...h, aboutLink: hit >= 0 ? hit : null }));
      } else if (event.kind === "release" && hit >= 0) {
        const url = socials[hit]?.url;
        if (url) openUrl(url);
      }
      return;
    }
  };

  // Stable listener for useMouse (avoids re-subscribing every render).
  const mouseRef = useRef<typeof handleMouse>(() => {});
  mouseRef.current = handleMouse;
  useMouse(() => mouseRef.current);

  // ---- Render -----------------------------------------------------------

  if (isTooSmall(size)) {
    return (
      <Box
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        height={size.rows}
        width={size.columns}
      >
        <Text color={ink.text} bold>
          Terminal too small.
        </Text>
        <Text color={ink.muted}>
          Please resize your terminal (need ≥ 62×18).
        </Text>
      </Box>
    );
  }

  // Intro phase: a centered greeting screen; Enter (or clicking the
  // button) moves into the main dashboard.
  if (phase === "greet") {
    return (
      <Greet
        description={profile.tagline}
        width={size.columns}
        height={size.rows}
        onEnter={() => setPhase("main")}
      />
    );
  }

  // Mode for the status bar.
  let mode: StatusMode = "NORMAL";
  if (state.page === "projects" || state.page === "blogs") {
    mode = state.page === "projects"
      ? state.projectsMode === "detail" ? "VIEW" : "LIST"
      : state.blogsMode === "detail" ? "READ" : "LIST";
  } else if (state.page === "collection") {
    mode = "LIST";
  }

  // Position string.
  let position = `${Math.round(fraction * 100)}%`;
  if (state.page === "projects" && state.projectsMode === "list") {
    position = `${state.projectsIndex + 1}/${counts.projects}`;
  } else if (state.page === "blogs" && state.blogsMode === "list") {
    position = `${state.blogsIndex + 1}/${counts.blogs}`;
  } else if (state.page === "collection") {
    position = `${state.collectionRow + 1}/${counts.collection}`;
  }

  // Content area: overlays take precedence.
  let content: React.ReactNode = null;
  if (state.overlay === "palette") {
    content = (
      <Box alignItems="center" justifyContent="center" flexGrow={1}>
        <CommandPalette
          commands={commands}
          onClose={() => dispatch({ type: "set-overlay", overlay: "none" })}
          maxHeight={viewportHeight}
        />
      </Box>
    );
  } else if (state.overlay === "help") {
    content = (
      <Box alignItems="center" justifyContent="center" flexGrow={1}>
        <HelpOverlay
          groups={[
            {
              title: "Navigation",
              rows: [
                ["h / l · ← / →", "Switch section"],
                ["j / k · ↑ / ↓", "Move / scroll"],
                ["g / G", "Top / bottom"],
                ["Ctrl+U / Ctrl+D", "Page up / down"],
              ],
            },
            {
              title: "Actions",
              rows: [
                ["Enter", "Select / open"],
                ["Esc", "Back"],
                ["o", "Open link"],
                ["Ctrl+K", "Command palette"],
                ["?", "Toggle this help"],
                ["q", "Quit"],
              ],
            },
          ]}
        />
      </Box>
    );
  } else if (state.page === "home") {
    content = (
      <Home
        width={contentWidth}
        open={homeOpen}
        focusedSection={homeFocus}
        hoveredSection={hover.homeSection}
        hoveredLink={hover.homeLink}
      />
    );
  } else if (state.page === "projects") {
    content =
      state.projectsMode === "list" ? (
        <ProjectList
          projects={projects}
          selectedIndex={state.projectsIndex}
          width={contentWidth}
          hoveredIndex={hover.project}
        />
      ) : activeProject ? (
        <ScrollableLines
          key={activeProject.name}
          ref={scrollRef}
          lines={[
            { text: "", kind: "body" },
            ...projectLines(activeProject, contentWidth),
          ]}
          height={viewportHeight}
          onProgress={setFraction}
          showPercent
        />
      ) : null;
  } else if (state.page === "blogs") {
    content =
      state.blogsMode === "list" ? (
        <BlogList
          posts={blogIndex}
          selectedIndex={state.blogsIndex}
          width={contentWidth}
          hoveredIndex={hover.blog}
        />
      ) : activeBlog ? (
        <Box flexDirection="column" flexGrow={1}>
          <BlogHeader
            title={activeBlog.title}
            date={activeBlog.date}
            tags={activeBlog.tags}
            readTime={activeBlog.readTime}
          />
          <ScrollableLines
            key={activeBlog.slug}
            ref={scrollRef}
            lines={[blank(), ...blogLines]}
            height={Math.max(viewportHeight - 3, 3)}
            onProgress={setFraction}
          />
          <BlogFooter />
        </Box>
      ) : null;
  } else if (state.page === "collection") {
    content = (
      <Collection
        rows={collectionRows}
        selectedRow={state.collectionRow}
        width={contentWidth}
        hoveredIndex={hover.collection}
      />
    );
  } else if (state.page === "about") {
    content = (
      <ScrollableLines
        ref={scrollRef}
        lines={[
          { text: "", kind: "body" },
          ...aboutLines(contentWidth),
        ]}
        height={viewportHeight}
        onProgress={setFraction}
        showPercent
      />
    );
  }

  return (
    <Box flexDirection="column" width={size.columns} height={size.rows}>
      <Shell
        width={size.columns}
        height={size.rows}
        topbar={<TopBar wordmark={profile.handle} utilities={["? help", "⌘K"]} />}
        tabbar={<TabBar tabs={tabs} activeId={state.page} width={contentWidth} hoveredId={hover.tab} />}
        statusbar={
          <StatusBar
            mode={mode}
            position={position}
            items={hints}
            width={size.columns - 4}
          />
        }
      >
        {content}
      </Shell>
    </Box>
  );
}

/** Compute the screen regions for the pill tabs (row 3, centered). */
function computeTabRegions(columns: number): Array<{ id: string; region: HitRegion }> {
  const width = Math.max(columns - 8, 40);
  const tabs = PAGES.map((p) => ({
    id: p,
    label: PAGE_LABELS[p] ?? p,
    count: p === "projects" ? projects.length : p === "blogs" ? blogIndex.length : undefined,
  }));
  const itemWidths = tabs.map((tab) => {
    const labelW = tab.label.length + (tab.count !== undefined ? 2 + String(tab.count).length : 0);
    return labelW + 2; // brackets
  });
  const total = itemWidths.reduce((a, b) => a + b, 0) + (tabs.length - 1) * 3;
  const start = CONTENT_LEFT + Math.max(Math.floor((width - total) / 2), 0);
  const regions: Array<{ id: string; region: HitRegion }> = [];
  let x = start;
  for (let i = 0; i < tabs.length; i++) {
    const tab = tabs[i];
    if (tab) regions.push({ id: tab.id, region: { left: x, top: 3, width: itemWidths[i] ?? 0, height: 1 } });
    x += (itemWidths[i] ?? 0) + 3;
  }
  return regions;
}
