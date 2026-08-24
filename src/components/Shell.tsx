import { Box } from "ink";
import type { ReactNode } from "react";
import { Divider } from "./Divider.js";
import { space } from "../theme/index.js";

export const TOPBAR_HEIGHT = 1;
export const TABBAR_HEIGHT = 1;
export const STATUSBAR_HEIGHT = 1;
/** Rows consumed by chrome (topbar + rule + tabbar + rule + statusbar). */
export const CHROME_ROWS = TOPBAR_HEIGHT + 1 + TABBAR_HEIGHT + 1 + STATUSBAR_HEIGHT;

interface ShellProps {
  topbar: ReactNode;
  tabbar: ReactNode;
  statusbar: ReactNode;
  children: ReactNode;
  width: number;
  height: number;
}

/**
 * The full-screen application frame:
 *   topbar   — wordmark + utilities
 *   rule     — hairline
 *   tabbar   — pill navigation
 *   content  — flexible page area (children)
 *   statusbar— status line + hints
 */
export function Shell({ topbar, tabbar, statusbar, children, width, height }: ShellProps) {
  // A compact shell keeps meaningful content available on laptop splits.
  const pad = width < 64 ? space.xxs : space.xs;
  const contentWidth = Math.max(width - pad * 2, 20);
  const contentHeight = Math.max(height - CHROME_ROWS, 3);

  return (
    <Box flexDirection="column" width={width} height={height}>
      <Box paddingLeft={pad} paddingRight={pad} height={TOPBAR_HEIGHT}>
        {topbar}
      </Box>

      <Box paddingLeft={pad} paddingRight={pad}>
        <Divider width={contentWidth} />
      </Box>

      <Box paddingLeft={pad} paddingRight={pad} height={TABBAR_HEIGHT}>
        {tabbar}
      </Box>

      <Box paddingLeft={pad} paddingRight={pad}>
        <Divider width={contentWidth} />
      </Box>

      <Box
        flexGrow={1}
        paddingLeft={pad}
        paddingRight={pad}
        height={contentHeight}
        flexDirection="column"
      >
        {children}
      </Box>

      <Box paddingLeft={pad} paddingRight={pad} height={STATUSBAR_HEIGHT}>
        {statusbar}
      </Box>
    </Box>
  );
}
