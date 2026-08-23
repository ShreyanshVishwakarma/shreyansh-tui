import { Text } from "ink";
import type { ReactNode } from "react";
import { ink } from "../theme/index.js";

interface BadgeProps {
  children: ReactNode;
  /** "muted" = quiet · "accent" = highlighted (text-only emphasis). */
  variant?: "muted" | "accent";
}

/** A small quiet tag. No filled backgrounds. */
export function Badge({ children, variant = "muted" }: BadgeProps) {
  return (
    <Text color={variant === "accent" ? ink.text : ink.muted}>
      {variant === "accent" ? "◇ " : ""}
      {children}
    </Text>
  );
}
