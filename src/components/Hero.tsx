import { Box, Text } from "ink";
import { ink } from "../theme/index.js";
import { pixelWord } from "../theme/pixel.js";

interface HeroProps {
  text: string;
}

/**
 * Chunky 8-bit block-letter display type. Fully static — no entrance
 * animation, no glitch shadow, no blinking cursor.
 */
export function Hero({ text }: HeroProps) {
  const rows = pixelWord(text);

  return (
    <Box flexDirection="column">
      {rows.map((row, i) => (
        <Box key={i} height={1}>
          <Text color={ink.text}>{row}</Text>
        </Box>
      ))}
    </Box>
  );
}
