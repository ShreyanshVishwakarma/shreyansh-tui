import { Box, Text } from "ink";
import { useEffect, useState } from "react";
import { ink, motionReduced, symbols, timing } from "../theme/index.js";
import { useClock } from "../hooks/useClock.js";
import { useClickableRect } from "../hooks/useClickableRect.js";

interface GreetProps {
  description: string;
  width: number;
  height: number;
  onEnter(): void;
}

/** A calm, low-noise entry point before the full portfolio shell. */
export function Greet({ description, width, height, onEnter }: GreetProps) {
  const time = useClock(timing.clock);
  const [hovering, setHovering] = useState(false);
  const [stage, setStage] = useState(motionReduced ? 2 : 0);
  const buttonRef = useClickableRect("greet-enter", onEnter, setHovering);

  useEffect(() => {
    if (motionReduced) return;
    const primary = setTimeout(() => setStage(1), timing.greetingPrimary);
    const action = setTimeout(() => setStage(2), timing.greetingAction);
    return () => {
      clearTimeout(primary);
      clearTimeout(action);
    };
  }, []);

  return (
    <Box flexDirection="column" width={width} height={height} alignItems="center" justifyContent="center">
      <Text color={ink.faint}>SHREYANSH VISHWAKARMA</Text>
      {stage >= 1 ? (
        <>
          <Box marginTop={1}><Text color={ink.text} bold>Developer portfolio</Text></Box>
          <Box marginTop={1} width={Math.min(Math.max(width - 12, 28), 76)}>
            <Text color={ink.secondary}>{description}</Text>
          </Box>
        </>
      ) : null}
      {stage >= 2 ? (
        <>
          <Box ref={buttonRef} marginTop={2}>
            <Text color={hovering ? ink.accent : ink.text} bold>
              {hovering ? `${symbols.arrowRight} ` : "  "}enter to explore
            </Text>
          </Box>
          <Box marginTop={2}><Text color={ink.faint}>{time}  {symbols.middot}  esc / q to quit</Text></Box>
        </>
      ) : null}
    </Box>
  );
}
