import { useEffect, useMemo, useRef, useState } from "react";
import { Box, Text, useInput } from "ink";
import { ink, motionReduced } from "../theme/index.js";

/**
 * "Gravity type" — your name rendered as a live particle field. A block-glyph
 * logo (this exact ASCII art) bends around an energy cursor: arrow keys / h j
 * k l move the cursor and its gravity pushes nearby cells away, springs snap
 * them back. With `autoSweep`, the cursor appears and sweeps the seam between
 * the two name blocks once, then rests beside them; `interactive` controls
 * whether the cursor is visible/drivable at all. `motionReduced` disables the
 * simulation.
 */

// The name as a block-glyph logo: each string is one row; non-space cells are
// particles that keep their own block glyph (█ ▀ ▄) when the field deforms.
const LOGO: string[] = [
  "▄█████ ▄▄ ▄▄ ▄▄▄▄  ▄▄▄▄▄ ▄▄ ▄▄  ▄▄▄  ▄▄  ▄▄  ▄▄▄▄ ▄▄ ▄▄",
  "▀▀▀▄▄▄ ██▄██ ██▄█▄ ██▄▄  ▀███▀ ██▀██ ███▄██ ███▄▄ ██▄██",
  "█████▀ ██ ██ ██ ██ ██▄▄▄   █   ██▀██ ██ ▀██ ▄▄██▀ ██ ██",
  "                                                                ",
  "██  ██ ▄▄  ▄▄▄▄ ▄▄ ▄▄ ▄▄   ▄▄  ▄▄▄  ▄▄ ▄▄  ▄▄▄  ▄▄▄▄  ▄▄   ▄▄  ▄▄▄",
  "██▄▄██ ██ ███▄▄ ██▄██ ██ ▄ ██ ██▀██ ██▄█▀ ██▀██ ██▄█▄ ██▀▄▀██ ██▀██",
  " ▀██▀  ██ ▄▄██▀ ██ ██  ▀█▀█▀  ██▀██ ██ ██ ██▀██ ██ ██ ██   ██ ██▀██",
];

// Strip a common leading indentation so the logo centres cleanly.
const LEAD = Math.min(...LOGO.map((r) => r.match(/^\s*/)?.[0].length ?? 0));
const ROWS_ARR = LOGO.map((r) => r.slice(LEAD));
const GRID_WIDTH = Math.max(...ROWS_ARR.map((r) => r.length));

// Cursor sweep bounds for `autoSweep`: the cursor first appears at the left of
// the seam row between the two name blocks (Shreyansh above, Vishwakarma
// below), rides right to the free top-right corner, then rises to rest there —
// top-right is free space (nearest particle > 3.2) and stays within
// GRID_WIDTH, so the rendered block width (and horizontal centering) never
// changes.
const SWEEP_Y = Math.max(Math.floor(ROWS_ARR.length / 2), 0); // seam for the ride
const SWEEP_START = 2;
const REST_X = GRID_WIDTH - 1; // all the way to the right edge
const REST_Y = 0; // then rise to the free top-right corner

interface Particle {
  home: { x: number; y: number };
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** The block glyph this particle keeps when the field deforms. */
  char: string;
}

interface SimState {
  particles: Particle[];
  cursorX: number;
  cursorY: number;
}

const ROWS = ROWS_ARR.length;
const TICK_MS = 40;

const springK = 0.22;
const damp = 0.62;
const gravityStrength = 1.6;
const gravityRadius = 3.2;

// Exported pure helpers so the sim can be unit-tested without a terminal.
export { buildParticles, tickSim, explode, renderGrid, ROWS };

function buildParticles(): Particle[] {
  const parts: Particle[] = [];
  for (let y = 0; y < ROWS_ARR.length; y++) {
    const row = ROWS_ARR[y] ?? "";
    for (let x = 0; x < row.length; x++) {
      const char = row[x];
      if (char !== undefined && char !== " ") {
        parts.push({ home: { x, y }, x, y, vx: 0, vy: 0, char });
      }
    }
  }
  return parts;
}

function tickSim(state: SimState, cursorX: number, cursorY: number): SimState {
  const particles = state.particles.map((p) => ({ ...p }));

  for (const p of particles) {
    // Spring toward home.
    p.vx += (p.home.x - p.x) * springK;
    p.vy += (p.home.y - p.y) * springK;

    // Gravity repulsion from the energy cursor.
    const dx = p.x - cursorX;
    const dy = p.y - cursorY;
    const dist = Math.hypot(dx, dy) || 0.001;
    if (dist < gravityRadius && dist > 0) {
      const force = (gravityStrength * (gravityRadius - dist)) / gravityRadius;
      p.vx += (dx / dist) * force;
      p.vy += (dy / dist) * force;
    }

    p.vx *= damp;
    p.vy *= damp;
    p.x += p.vx;
    p.y += p.vy;
  }

  return { particles, cursorX, cursorY };
}

/** One-time scatter on Enter: radial kick with an upward bias, then springs restore. */
function explode(state: SimState): SimState {
  const centerX = state.particles.reduce((s, p) => s + p.x, 0) / (state.particles.length || 1);
  const centerY = ROWS_ARR.length / 2;
  const particles = state.particles.map((p) => {
    const dx = p.x - centerX;
    const dy = p.y - centerY;
    const dist = Math.hypot(dx, dy) || 0.5;
    const speed = 1.6 + Math.random() * 2.6;
    return {
      ...p,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed - 1.2 + Math.random() * 0.6,
    };
  });
  return { ...state, particles };
}

/**
 * Rebuild the particle grid for rendering. Each non-space cell is the particle's
 * own block glyph; empty cells are spaces so the logo shape is preserved at
 * rest. When `showCursor`, the ◉ marks the energy source.
 */
function renderGrid(
  state: SimState,
  width: number,
  cursorX: number,
  cursorY: number,
  showCursor = true,
): string {
  const grid: string[][] = Array.from({ length: ROWS }, () => Array<string>(width).fill(" "));
  for (const p of state.particles) {
    const gx = Math.round(p.x);
    const gy = Math.round(p.y);
    const row = grid[gy];
    if (gy < 0 || gy >= ROWS || gx < 0 || gx >= width || !row) continue;
    row[gx] = p.char;
  }
  if (showCursor) {
    const cy = Math.round(cursorY);
    const cx = Math.round(cursorX);
    const crow = grid[cy];
    if (crow && cx >= 0 && cx < width) crow[cx] = "◉";
  }
  const out: string[] = [];
  for (let y = 0; y < ROWS; y++) {
    const row = grid[y];
    if (!row) continue;
    // Trim trailing gaps so the block stays compact at rest. Trailing trim is
    // identical before/after the sweep because the rest cell is within width.
    let end = row.length;
    while (end > 0 && (row[end - 1] === " " || row[end - 1] === undefined)) end--;
    out.push(row.slice(0, end).join(""));
  }
  return out.join("\n");
}

interface GravityTypeProps {
  color?: string;
  /** Trigger a one-time explosion shortly after mount (the "launch" moment). */
  autoWarp?: boolean;
  /**
   * When true (default), arrow keys / h j k l drive a visible energy cursor
   * whose gravity bends the logo. When false, no cursor, no key capture, no
   * hint — a quiet self-playing render.
   */
  interactive?: boolean;
  /** When interactive, `Enter` triggers a warp explosion (default true). */
  warpOnEnter?: boolean;
  /**
   * Sweep the energy cursor once, left-to-right, along the seam between the
   * two name blocks (distorting the letters above and below in its wake),
   * then stop. The cursor is hidden until the sweep begins, then stays.
   * Only when interactive.
   */
  autoSweep?: boolean;
  /** Override the footer hint line (only shown when interactive). */
  hint?: string;
  /** When `autoSweep`, delay (ms) before the cursor appears and sweeps. */
  sweepDelay?: number;
  /** Where the energy cursor starts (ignored when `autoSweep` is pending). */
  initialCursor?: { x: number; y: number };
}

export function GravityType({
  color = ink.accent,
  autoWarp = false,
  interactive = true,
  warpOnEnter = true,
  autoSweep = false,
  hint,
  sweepDelay = 0,
  initialCursor,
}: GravityTypeProps) {
  // While a sweep is pending the cursor stays hidden and parked off-grid, so
  // neither a glyph nor its gravity distorts the calm logo before the reveal.
  const hideUntilSweep = autoSweep && interactive;
  const cursorStart = hideUntilSweep
    ? { x: -20, y: SWEEP_Y }
    : initialCursor ?? { x: Math.floor(GRID_WIDTH * 0.5), y: Math.floor(ROWS_ARR.length / 2) };
  const initial = useMemo(
    () => ({
      particles: buildParticles(),
      cursorX: cursorStart.x,
      cursorY: cursorStart.y,
    }),
    [cursorStart.x, cursorStart.y],
  );

  const [sim, setSim] = useState(initial);
  const cursorRef = useRef({ x: initial.cursorX, y: initial.cursorY });
  const [cursorVisible, setCursorVisible] = useState(!hideUntilSweep);
  const sweptRef = useRef(false);
  const sweepIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useInput(
    (input, key) => {
      if (!interactive) return;
      const c = cursorRef.current;
      if (key.leftArrow || input === "h") c.x = Math.max(0, c.x - 1);
      if (key.rightArrow || input === "l") c.x = Math.min(GRID_WIDTH - 1, c.x + 1);
      if (key.upArrow || input === "k") c.y = Math.max(0, c.y - 1);
      if (key.downArrow || input === "j") c.y = Math.min(ROWS - 1, c.y + 1);
      if (key.return && warpOnEnter) setSim((s) => explode(s));
    },
    { isActive: interactive },
  );

  useEffect(() => {
    if (motionReduced) return;
    // One grounded explosion on entry, then the field settles into idle.
    if (autoWarp) {
      const boom = setTimeout(() => setSim((s) => explode(s)), 400);
      return () => clearTimeout(boom);
    }
  }, [autoWarp]);

  // Auto sweep: the cursor first appears at the left seam edge and rides to
  // the rest cell, distorting the letters above and below as it passes. The
  // cursor stays hidden (and off-grid) until `sweepDelay`, so it first appears
  // right as the sweep begins.
  useEffect(() => {
    if (motionReduced || !interactive || !autoSweep || sweptRef.current) return;
    sweptRef.current = true;
    const start = setTimeout(() => {
      setCursorVisible(true);
      const c = cursorRef.current;
      c.y = SWEEP_Y;
      c.x = SWEEP_START;
      const id = setInterval(() => {
        // Phase 1: ride the seam right, distorting letters above and below.
        if (c.x < REST_X) {
          c.x = Math.min(REST_X, c.x + 1.6);
          return;
        }
        // Phase 2: rise to the free top-right corner and stop.
        if (c.y > REST_Y) {
          c.y = Math.max(REST_Y, c.y - 1);
          return;
        }
        clearInterval(id);
      }, 45);
      sweepIntervalRef.current = id;
    }, sweepDelay);
    return () => {
      clearTimeout(start);
      if (sweepIntervalRef.current) {
        clearInterval(sweepIntervalRef.current);
        sweepIntervalRef.current = null;
      }
    };
  }, [autoSweep, interactive, sweepDelay]);

  useEffect(() => {
    if (motionReduced) return;
    const id = setInterval(() => {
      const { x, y } = cursorRef.current;
      setSim((s) => tickSim(s, x, y));
    }, TICK_MS);
    return () => clearInterval(id);
  }, []);

  const { x: cx, y: cy } = cursorRef.current;
  const gridText = renderGrid(sim, GRID_WIDTH, cx, cy, cursorVisible);

  const defaultHint = warpOnEnter
    ? "◉ h j k l / arrows move the energy cursor · enter: warp"
    : "◉ h j k l / arrows move the energy cursor · enter: continue";

  return (
    <Box flexDirection="column" alignItems="center">
      <Text color={color}>{gridText}</Text>
      {interactive ? (
        <Box marginTop={1}>
          <Text color={ink.faint}>{hint ?? defaultHint}</Text>
        </Box>
      ) : null}
    </Box>
  );
}