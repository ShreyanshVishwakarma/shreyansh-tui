import type { Page, Overlay } from "../types/index.js";

export const PAGES: readonly Page[] = ["home", "projects", "blogs", "about"] as const;

export interface AppState {
  page: Page;
  overlay: Overlay;
  projectsIndex: number;
  projectsMode: "list" | "detail";
  blogsIndex: number;
  blogsMode: "list" | "detail";
}

export type Action =
  | { type: "goto"; page: Page }
  | { type: "page-left" }
  | { type: "page-right" }
  | { type: "move-down"; max: number }
  | { type: "move-up" }
  | { type: "select-top" }
  | { type: "select-bottom"; max: number }
  | { type: "set-index"; page: "projects" | "blogs"; index: number }
  | { type: "select" }
  | { type: "back" }
  | { type: "set-overlay"; overlay: Overlay };

export const initialState: AppState = {
  page: "home",
  overlay: "none",
  projectsIndex: 0,
  projectsMode: "list",
  blogsIndex: 0,
  blogsMode: "list",
};

function pageLeft(page: Page): Page {
  const i = PAGES.indexOf(page);
  return PAGES[(i - 1 + PAGES.length) % PAGES.length] ?? page;
}

function pageRight(page: Page): Page {
  const i = PAGES.indexOf(page);
  return PAGES[(i + 1) % PAGES.length] ?? page;
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "goto":
      return { ...state, overlay: "none", page: action.page, projectsMode: "list", blogsMode: "list" };
    case "page-left":
      return { ...state, overlay: "none", page: pageLeft(state.page), projectsMode: "list", blogsMode: "list" };
    case "page-right":
      return { ...state, overlay: "none", page: pageRight(state.page), projectsMode: "list", blogsMode: "list" };
    case "move-down":
      switch (state.page) {
        case "projects":
          return {
            ...state,
            projectsIndex: state.projectsMode === "list"
              ? Math.min(state.projectsIndex + 1, action.max)
              : state.projectsIndex,
          };
        case "blogs":
          return {
            ...state,
            blogsIndex: state.blogsMode === "list"
              ? Math.min(state.blogsIndex + 1, action.max)
              : state.blogsIndex,
          };

        default:
          return state;
      }
    case "move-up":
      switch (state.page) {
        case "projects":
          return {
            ...state,
            projectsIndex: state.projectsMode === "list"
              ? Math.max(state.projectsIndex - 1, 0)
              : state.projectsIndex,
          };
        case "blogs":
          return {
            ...state,
            blogsIndex: state.blogsMode === "list"
              ? Math.max(state.blogsIndex - 1, 0)
              : state.blogsIndex,
          };

        default:
          return state;
      }
    case "select-top":
      switch (state.page) {
        case "projects":
          return { ...state, projectsIndex: 0 };
        case "blogs":
          return { ...state, blogsIndex: 0 };

        default:
          return state;
      }
    case "select-bottom":
      switch (state.page) {
        case "projects":
          return { ...state, projectsIndex: action.max };
        case "blogs":
          return { ...state, blogsIndex: action.max };

        default:
          return state;
      }

    case "set-index":
      return action.page === "projects"
        ? { ...state, projectsIndex: action.index }
        : { ...state, blogsIndex: action.index };
    case "select":
      switch (state.page) {
        case "projects":
          return { ...state, projectsMode: "detail" };
        case "blogs":
          return { ...state, blogsMode: "detail" };
        default:
          return state;
      }
    case "back":
      if (state.overlay !== "none") return { ...state, overlay: "none" };
      switch (state.page) {
        case "projects":
          return { ...state, projectsMode: "list" };
        case "blogs":
          return { ...state, blogsMode: "list" };
        default:
          return state;
      }
    case "set-overlay":
      return { ...state, overlay: action.overlay };
    default:
      return state;
  }
}
