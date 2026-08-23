import type { DOMElement } from "ink";
import { useEffect, useRef } from "react";

/**
 * Compute the absolute on-screen rectangle (1-based columns/rows) of an Ink
 * DOM element by walking the yoga layout tree, summing parent offsets —
 * the same technique jdhruv-tui uses for mouse hit-testing.
 */
export function rectOf(node: DOMElement | null): {
  left: number;
  top: number;
  width: number;
  height: number;
} | null {
  if (!node?.yogaNode) return null;
  const own = node.yogaNode.getComputedLayout();
  let left = own.left;
  let top = own.top;
  let parent = node.parentNode;
  while (parent?.yogaNode) {
    const layout = parent.yogaNode.getComputedLayout();
    left += layout.left;
    top += layout.top;
    parent = parent.parentNode;
  }
  return { left, top, width: own.width, height: own.height };
}

export interface RegisteredClickable {
  id: string;
  ref: { current: DOMElement | null };
  onClick(): void;
  /** Optional hover callback (bool = inside). */
  onHover?(inside: boolean): void;
}

/**
 * A module-level registry of clickable elements. App's mouse handler asks
 * the registry for every element's measured rect and dispatches clicks.
 * Registering is idempotent per render; the ref always points at the live
 * DOM node so rects are measured fresh on every event.
 */
class ClickableRegistry {
  private items = new Map<string, RegisteredClickable>();

  register(item: RegisteredClickable): () => void {
    this.items.set(item.id, item);
    return () => {
      if (this.items.get(item.id) === item) this.items.delete(item.id);
    };
  }

  /** Returns the element whose measured rect contains (x, y), 1-based. */
  hit(x: number, y: number): RegisteredClickable | null {
    for (const item of this.items.values()) {
      const r = rectOf(item.ref.current);
      if (!r) continue;
      // Ink/yoga rects are 0-based; screen coords are 1-based.
      if (
        x - 1 >= r.left &&
        x - 1 < r.left + r.width &&
        y - 1 >= r.top &&
        y - 1 < r.top + r.height
      ) {
        return item;
      }
    }
    return null;
  }

  /** Notify every registered element whether the pointer is over it. */
  hover(x: number, y: number): void {
    for (const item of this.items.values()) {
      const r = rectOf(item.ref.current);
      const inside = r
        ? x - 1 >= r.left &&
          x - 1 < r.left + r.width &&
          y - 1 >= r.top &&
          y - 1 < r.top + r.height
        : false;
      item.onHover?.(inside);
    }
  }
}

export const clickableRegistry = new ClickableRegistry();

/**
 * Register a clickable element. Pass the element's ref and a stable id;
 * returns the ref to attach to the Ink <Box>. Rects are measured on every
 * mouse event, so no layout math is needed at call sites.
 */
export function useClickableRect(
  id: string,
  onClick: () => void,
  onHover?: (inside: boolean) => void,
): { current: DOMElement | null } {
  const ref = useRef<DOMElement | null>(null);
  const onClickRef = useRef(onClick);
  const onHoverRef = useRef(onHover);
  onClickRef.current = onClick;
  onHoverRef.current = onHover;

  useEffect(() => {
    const unregister = clickableRegistry.register({
      id,
      ref,
      onClick: () => onClickRef.current(),
      onHover: (inside) => onHoverRef.current?.(inside),
    });
    return unregister;
  }, [id]);

  return ref;
}
