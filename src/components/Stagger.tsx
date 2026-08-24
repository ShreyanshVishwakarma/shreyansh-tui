import type { ReactNode } from "react";
import { Children } from "react";
import { useReveal } from "../hooks/useReveal.js";

interface StaggerProps {
  /** Knock-on spacing between each row's reveal. */
  stepMs?: number;
  children: ReactNode;
}

/**
 * One-time progressive reveal of a list of children (rows appear
 * top-to-bottom, like a document revealing itself). After the reveal the
 * list is fully static and renders every child, even if the children set
 * later changes (e.g. a selection-driven window) — the animation only masks
 * rows during the initial mount. When motion is reduced it renders all.
 */
export function Stagger({ stepMs = 38, children }: StaggerProps) {
  const list = Children.toArray(children);
  const revealed = useReveal({ count: list.length, stepMs });
  const done = revealed >= list.length;

  // While revealing, show only the revealed prefix; once the animation is
  // complete (or reduced-motion), always render the full set.
  return <>{done ? list : list.slice(0, revealed)}</>;
}