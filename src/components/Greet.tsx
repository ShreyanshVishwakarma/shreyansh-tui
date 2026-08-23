import { Box, Text } from "ink";
import { useState } from "react";
import { ink, symbols, timing } from "../theme/index.js";
import { Hero } from "./Hero.js";
import { useClock } from "../hooks/useClock.js";
import { useClickableRect } from "../hooks/useClickableRect.js";

interface GreetProps {
  description: string;
  width: number;
  height: number;
  onEnter(): void;
}

/**
 * The intro landing — centered hero, tagline, and an "Enter" button
 * (keyboard: Enter; mouse: click). Static, monochrome, quiet.
 */
export function Greet({ description, width, height, onEnter }: GreetProps) {
  const time = useClock(timing.clock);
  const buttonLabel = "↵ Enter";

  const [hovering, setHovering] = useState(false);
  const buttonRef = useClickableRect("greet-enter", () => onEnter(), setHovering);

  const gap = (n: number) => <Box height={n} />;

  return (
    <Box
      flexDirection="column"
      width={width}
      height={height}
      alignItems="center"
      justifyContent="center"
    >
      {gap(1)}
      <Hero text="SHREYANSH" />
      <Box marginTop={2} marginBottom={1}>
        <Text color={ink.text} bold>
          {description}
        </Text>
      </Box>
      <Box marginTop={1}>
        <Box
          ref={buttonRef}
          borderStyle="round"
          borderColor={hovering ? ink.text : ink.borderStrong}
          paddingX={1}
        >
          <Text
            color={hovering ? ink.bgBase : ink.text}
            backgroundColor={hovering ? ink.text : undefined}
            bold
          >
            {" "}
            {buttonLabel}{" "}
          </Text>
        </Box>
      </Box>
      <Box marginTop={2}>
        <Text color={ink.faint}>
          {symbols.middot} {time} {symbols.middot} esc to quit {symbols.middot}
        </Text>
      </Box>
    </Box>
  );
}

