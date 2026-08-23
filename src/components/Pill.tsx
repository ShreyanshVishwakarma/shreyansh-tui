import { Text } from "ink";
import type { ReactNode } from "react";
import { ink } from "../theme/index.js";

interface PillProps {
  children: ReactNode;
  /** "outline" = quiet bracket pill · "active" = bold emphasis · "hover" = lifted brackets */
  variant?: "outline" | "active" | "hover";
}

/**
 * A pill-like control rendered on a single row:
 *   outline: [ label ]
 *   active:  [ label ] with bold text and strong brackets
 *   hover:   [ label ] with slightly stronger brackets
 */
export function Pill({ children, variant = "outline" }: PillProps) {
  const bracket = variant === "outline" ? ink.border : ink.borderStrong;
  const label =
    variant === "active" ? ink.text : variant === "hover" ? ink.secondary : ink.muted;
  return (
    <Text>
      <Text color={bracket} bold={variant === "active"}>[</Text>
      <Text color={label} bold={variant === "active"}>{children}</Text>
      <Text color={bracket} bold={variant === "active"}>]</Text>
    </Text>
  );
}
