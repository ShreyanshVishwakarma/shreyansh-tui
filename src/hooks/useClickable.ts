import { useMouse, hitTest, type MouseEvent, type HitRegion } from "./useMouse.js";

/**
 * Declarative mouse interaction for a region of the screen.
 *
 * Wires press / release / hover into callbacks. A "click" is a press and
 * release on the same region within a small distance — this gives natural
 * feel when the user drags slightly while pressing.
 */

export interface ClickableOptions {
  /** Screen region (1-based). */
  region: () => HitRegion;
  onPress?(event: MouseEvent): void;
  onHover?(hovering: boolean): void;
  /** Fired on a clean click (press + release inside). */
  onClick?(event: MouseEvent): void;
}

export function useClickable({
  region,
  onPress,
  onHover,
  onClick,
}: ClickableOptions): void {
  useMouse(() => (event: MouseEvent) => {
    const inside = hitTest(region(), event);

    if (event.kind === "move") {
      onHover?.(inside);
      return;
    }

    if (event.kind === "press") {
      onPress?.(event);
      return;
    }

    // release
    if (inside) onClick?.(event);
  });
}
