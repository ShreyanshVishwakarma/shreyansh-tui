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
import { Home, LENSES, lensLabel, contactLinks, type Lens } from "./pages/Home.js";
import { ProjectList } from "./pages/ProjectList.js";
import { BlogList } from "./pages/BlogList.js";
import { BlogHeader, BlogFooter } from "./pages/BlogChrome.js";
import { AboutHeader } from "./pages/About.js";

import { initialState, reducer, PAGES } from "./state/navigation.js";
import { profile } from "./data/profile.js";
import { projects } from "./data/projects.js";
import { blogIndex } from "./data/blogs.js";
import { socials } from "./data/links.js";
import { loadBlog } from "./utils/blogLoader.js";
import { projectLines, aboutLines } from "./utils/lines.js";
import { openUrl } from "./utils/openUrl.js";
import { ink, motionReduced, timing } from "./theme/index.js";
import { isTooSmall, layoutMode, useTerminalSizeSafe } from "./hooks/useTerminalSize.js";
import {
  useMouse,
  enableMouseTracking,
  disableMouseTracking,
  type MouseEvent,
} from "./hooks/useMouse.js";
import { clickableRegistry } from "./hooks/useClickableRect.js";
import type { Page } from "./types/index.js";

const PAGE_LABELS: Record<string, string> = {
  home: "home",
  projects: "projects",
  blogs: "blogs",
  about: "about",
};


export function App({
  startPhase = "main",
  startPage,
}: {
  startPhase?: "greet" | "main";
  startPage?: Page;
}) {
  const [phase, setPhase] = useState<"greet" | "main">(startPhase);
  const [state, dispatch] = useReducer(reducer, startPage ? { ...initialState, page: startPage } : initialState);

  const [lens, setLens] = useState<Lens | null>(startPage ? "exploring" : null);
  const [switchingLens, setSwitchingLens] = useState(false);
  const [transitionLens, setTransitionLens] = useState<Lens | null>(null);
  const [homeIndex, setHomeIndex] = useState(0);
  const [tourStep, setTourStep] = useState(0);
  const lensTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [fraction, setFraction] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollRef = useRef<ScrollHandle | null>(null);
  const { exit } = useApp();
  const size = useTerminalSizeSafe();

  const layout = layoutMode(size);
  const viewportHeight = Math.max(size.rows - 5, 3);
  const contentWidth = Math.max(size.columns - (size.columns < 64 ? 2 : 4), 20);

  // Enable mouse tracking for the whole session; disable on unmount.
  useEffect(() => {
    enableMouseTracking();
    return () => disableMouseTracking();
  }, []);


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

  const openExternal = useCallback((url: string, label: string) => {
    openUrl(url);
    setNotice(`Opening ${label}`);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 1_500);
  }, []);

  useEffect(() => () => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    if (lensTimer.current) clearTimeout(lensTimer.current);
  }, []);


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
      run: () => openExternal(social.url, social.label),
    }));

    return [
      ...pageCommands,
      ...linkCommands,
      {
        id: "open-email",
        label: "Send Email",
        hint: "link",
        run: () => openExternal(profile.email, "email"),
      },
      {
        id: "help",
        label: "Show Shortcuts",
        hint: "help",
        run: () => dispatch({ type: "set-overlay", overlay: "help" }),
      },
      { id: "quit", label: "Quit", hint: "exit", run: quit },
    ];
  }, [openExternal, quit]);

  const homeItemCount = !lens || switchingLens
    ? LENSES.length
    : lens === "hiring"
      ? tourStep >= 4 ? socials.length : 1
      : lens === "builder" ? 3 : 4;

  const isScrollContext =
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
      if (input === "q") quit();
      else dispatch({ type: "set-overlay", overlay: "none" });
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
    if (input === "L") {
      setSwitchingLens(true);
      setHomeIndex(Math.max(LENSES.indexOf(lens ?? "exploring"), 0));
      setTourStep(0);
      dispatch({ type: "goto", page: "home" });
      return;
    }
    if (key.escape) {
      if (state.page === "home" && (lens || switchingLens)) {
        if (switchingLens) setSwitchingLens(false);
        else setLens(null);
        setTourStep(0);
        setHomeIndex(0);
        return;
      }
      return void dispatch({ type: "back" });
    }

    const locksHiringTour = state.page === "home" && lens === "hiring" && !switchingLens;
    if ((input === "h" || key.leftArrow) && !locksHiringTour && !(state.page === "home" && (!lens || switchingLens))) return void dispatch({ type: "page-left" });
    if ((input === "l" || key.rightArrow) && !locksHiringTour && !(state.page === "home" && (!lens || switchingLens))) return void dispatch({ type: "page-right" });

    if (state.page === "home" && tourStep > 0 && tourStep < 4 && key.return) {
      advanceTour();
      return;
    }

    if (key.return) {
      if (state.page === "home") {
        activateHome();
      } else if (
        (state.page === "projects" && state.projectsMode === "list") ||
        (state.page === "blogs" && state.blogsMode === "list")
      ) {
        setFraction(0);
        dispatch({ type: "select" });
      }
      return;
    }

    if (state.page === "home" && (input === "j" || key.downArrow || input === "k" || key.upArrow)) {
      const delta = input === "j" || key.downArrow ? 1 : -1;
      setHomeIndex((current) => Math.min(Math.max(current + delta, 0), homeItemCount - 1));
      return;
    }

    if (state.page === "home" && lens === "builder" && (input === "p" || input === "P")) {
      dispatch({ type: "goto", page: "projects" });
      return;
    }

    if (state.page === "projects" && state.projectsMode === "detail" && activeProject) {
      if (input === "o" && activeProject.github) return void openExternal(activeProject.github, `${activeProject.name} on GitHub`);
      if (input === "d" && activeProject.demo) return void openExternal(activeProject.demo, `${activeProject.name} demo`);
    }

    // Scroll contexts (about and detail views).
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
    const max = state.page === "projects"
      ? projects.length - 1
      : state.page === "blogs"
        ? blogIndex.length - 1
        : -1;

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

  });

  function chooseLens(index: number): void {
    const nextLens = LENSES[index];
    if (!nextLens || transitionLens) return;
    setTransitionLens(nextLens);
    if (lensTimer.current) clearTimeout(lensTimer.current);
    const apply = () => {
      setLens(nextLens);
      setSwitchingLens(false);
      setTransitionLens(null);
      setHomeIndex(0);
      setTourStep(0);
    };
    if (motionReduced) apply();
    else lensTimer.current = setTimeout(apply, timing.lensShutter);
  }

  function activateHome(): void {
    if (!lens || switchingLens) {
      chooseLens(homeIndex);
      return;
    }
    if (lens === "hiring") {
      if (tourStep < 4) {
        advanceTour();
      } else {
        const social = contactLinks[homeIndex];
        if (social) openExternal(social.url, social.label);
      }
      return;
    }
    if (lens === "builder") {
      openFeaturedProject(homeIndex);
      return;
    }
    if (lens === "thinker") {
      dispatch({ type: "goto", page: "blogs" });
      dispatch({ type: "set-index", page: "blogs", index: Math.min(homeIndex, blogIndex.length - 1) });
      dispatch({ type: "select" });
      setFraction(0);
      return;
    }
    const exploreActions: Array<() => void> = [
      () => dispatch({ type: "goto", page: "projects" }),
      () => dispatch({ type: "goto", page: "blogs" }),
      () => dispatch({ type: "goto", page: "about" }),
      () => openExternal(profile.email, "email"),
    ];
    exploreActions[homeIndex]?.();
  }

  function advanceTour(): void {
    setTourStep((step) => Math.min(step + 1, 4));
    setHomeIndex(0);
  }

  function openFeaturedProject(index: number): void {
    const projectIndex = [2, 3, 0][index] ?? 0;
    dispatch({ type: "goto", page: "projects" });
    dispatch({ type: "set-index", page: "projects", index: projectIndex });
    dispatch({ type: "select" });
    setFraction(0);
  }

  const counts = {
    projects: projects.length,
    blogs: blogIndex.length,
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
              { label: "o github", action: "open" },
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

      case "about":
        return [
          { label: "j/k scroll", action: "↑↓" },
          { label: "ctrl+k commands", action: "⌘K" },
          { label: "? shortcuts", action: "?" },
        ];
      case "home":
        if (!lens || switchingLens) {
          return [
            { label: "↑↓ choose a lens", action: "j/k" },
            { label: "enter continue", action: "↵" },
            { label: "? help", action: "?" },
          ];
        }
        if (lens === "builder") return [
          { label: "↑↓ select work", action: "j/k" },
          { label: "enter open", action: "↵" },
          { label: "p all projects", action: "P" },
        ];
        if (lens === "hiring") return [
          { label: tourStep >= 4 ? "↑↓ choose a link" : `enter next  ${tourStep + 1}/5`, action: "↵" },
          { label: "L switch lens", action: "L" },
        ];
        return [
          { label: "↑↓ select", action: "j/k" },
          { label: "enter continue", action: "↵" },
          { label: "L switch lens", action: "L" },
        ];
      default:
        return [
          { label: "←/→ navigate", action: "⇄" },
          { label: "? help", action: "?" },
          { label: "ctrl+k palette", action: "⌘K" },
          { label: "q quit", action: "q" },
        ];
    }
  }, [lens, state, switchingLens, tourStep]);

  // ---- Mouse handling ---------------------------------------------------
  const handleMouse = (event: MouseEvent): void => {
    // Wheel: scroll contexts nudge a line so movement stays smooth and
    // readable; list views move selection.
    if (event.kind === "wheel") {
      const scroll = scrollRef.current;
      if (isScrollContext && scroll) {
        if (event.direction === "up") scroll.lineUp();
        else scroll.lineDown();
      } else if (event.direction === "up") {
        dispatch({ type: "move-up" });
      } else {
        const max = state.page === "projects"
          ? projects.length - 1
          : state.page === "blogs"
            ? blogIndex.length - 1
            : -1;
        if (max >= 0) dispatch({ type: "move-down", max });
      }
      return;
    }

    // Only left press / release / move matter.
    if (event.kind === "move" && event.button !== "none") return;
    if (event.kind === "press" && event.button !== "left") return;
    if (event.kind === "release" && event.button !== "left") return;

    // Hover is dispatched to every registered region before click handling so
    // the visual focus follows the pointer without any hard-coded geometry.
    if (event.kind === "move") {
      clickableRegistry.hover(event.x, event.y);
      return;
    }

    const hit = clickableRegistry.hit(event.x, event.y);
    if (hit && event.kind === "release") hit.onClick();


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
          Please resize your terminal (need ≥ 40×12).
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
  }

  // Position string.
  let position = state.page === "home" ? "ready" : `${Math.round(fraction * 100)}%`;
  if (state.page === "projects" && state.projectsMode === "list") {
    position = `${state.projectsIndex + 1}/${counts.projects}`;
  } else if (state.page === "blogs" && state.blogsMode === "list") {
    position = `${state.blogsIndex + 1}/${counts.blogs}`;
  }

  // Content area: overlays take precedence.
  let content: React.ReactNode = null;
  if (state.overlay === "palette") {
    content = (
      <Box alignItems="center" justifyContent="center" flexGrow={1}>
        <CommandPalette
          commands={commands}
          onClose={() => dispatch({ type: "set-overlay", overlay: "none" })}
          width={Math.min(Math.max(contentWidth - 2, 30), 64)}
          maxHeight={viewportHeight}
        />
      </Box>
    );
  } else if (state.overlay === "help") {
    content = (
      <Box alignItems="center" justifyContent="center" flexGrow={1}>
        <HelpOverlay
          width={Math.min(Math.max(contentWidth - 2, 30), 64)}
          groups={[
            {
              title: "Navigation",
              rows: [
                ["h / l | ← / →", "Switch section"],
                ["j / k | ↑ / ↓", "Move / scroll"],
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
                ["L", "Switch perspective"],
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
        compact={layout === "short"}
        lens={lens}
        switchingLens={switchingLens}
        transitionLens={transitionLens}
        selectedIndex={homeIndex}
        tourStep={tourStep}
        onChooseLens={chooseLens}
        onOpenProject={(index) => openFeaturedProject([2, 3, 0].indexOf(index))}
        onOpenWriting={(index) => {
          dispatch({ type: "goto", page: "blogs" });
          dispatch({ type: "set-index", page: "blogs", index: Math.min(index, blogIndex.length - 1) });
          dispatch({ type: "select" });
          setFraction(0);
        }}
        onExplore={(page) => dispatch({ type: "goto", page })}
        onOpenContact={() => openExternal(profile.email, "email")}
        onOpenSocial={(index) => {
          const social = socials[index];
          if (social) openExternal(social.url, social.label);
        }}
      />
    );
  } else if (state.page === "projects") {
    content =
      state.projectsMode === "list" ? (
        <ProjectList
          projects={projects}
          selectedIndex={state.projectsIndex}
          width={contentWidth}
          height={viewportHeight}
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
          reveal
        />
      ) : null;
  } else if (state.page === "blogs") {
    content =
      state.blogsMode === "list" ? (
        <BlogList
          posts={blogIndex}
          selectedIndex={state.blogsIndex}
          width={contentWidth}
          height={viewportHeight}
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
            reveal
          />
          <BlogFooter />
        </Box>
      ) : null;
  } else if (state.page === "about") {
    content = (
      <Box flexDirection="column" flexGrow={1}>
        <AboutHeader width={contentWidth} />
        <ScrollableLines
          ref={scrollRef}
          lines={[
            { text: "", kind: "body" },
            ...aboutLines(contentWidth),
          ]}
          height={Math.max(viewportHeight - 5, 3)}
          onProgress={setFraction}
          showPercent
          reveal
        />
      </Box>
    );
  }

  return (
    <Box flexDirection="column" width={size.columns} height={size.rows}>
      <Shell
        width={size.columns}
        height={size.rows}
        topbar={
          <TopBar
            wordmark={layout === "narrow" || layout === "short" ? profile.handle : profile.name.toUpperCase()}
            context={lens && !switchingLens ? `VIEWING AS: ${lensLabel(lens)}` : "PORTFOLIO / 2026"}
            utilities={["L lens", "? help", "⌘K"]}
            onUtilityClick={(utility) => {
              if (utility.startsWith("L")) {
                setSwitchingLens(true);
                setHomeIndex(Math.max(LENSES.indexOf(lens ?? "exploring"), 0));
                setTourStep(0);
                dispatch({ type: "goto", page: "home" });
              } else dispatch({ type: "set-overlay", overlay: utility.startsWith("?") ? "help" : "palette" });
            }}
          />
        }
        tabbar={
          !lens || switchingLens ? (
            <Box width={contentWidth} justifyContent="center">
              <Text color={ink.faint}>CHOOSE YOUR LENS</Text>
            </Box>
          ) : lens === "hiring" && state.page === "home" ? (
            <Box width={contentWidth} justifyContent="center">
              <Text color={ink.faint}>HIRING TOUR  {String(tourStep + 1).padStart(2, "0")} / 05</Text>
            </Box>
          ) : (
            <TabBar
              tabs={tabs}
              activeId={state.page}
              width={contentWidth}
              compact={layout === "narrow" || layout === "short"}
              onSelectTab={(id) => dispatch({ type: "goto", page: id as Page })}
            />
          )
        }
        statusbar={
          <StatusBar
            mode={mode}
            position={position}
            items={notice ? [{ label: notice, action: "" }, ...hints] : hints}
            width={contentWidth}
          />
        }
      >
        {content}
      </Shell>
    </Box>
  );
}
