import { Box, Text } from "ink";
import { ink, symbols } from "../theme/index.js";
import { Divider } from "./Divider.js";

interface HelpGroup {
  title: string;
  rows: Array<[string, string]>;
}

interface HelpOverlayProps {
  groups: HelpGroup[];
  width?: number;
}

/** Full-surface shortcuts reference — framed, grouped, quiet. */
export function HelpOverlay({ groups, width = 56 }: HelpOverlayProps) {
  const panelWidth = Math.max(Math.min(width, 64), 30);
  const inner = Math.max(panelWidth - 6, 24);

  return (
    <Box flexDirection="column" alignItems="center" flexGrow={1}>
      <Box
        flexDirection="column"
        borderStyle="round"
        borderColor={ink.borderStrong}
        width={panelWidth}
        paddingX={2}
        paddingY={1}
      >
        <Box justifyContent="center">
          <Text color={ink.muted}>KEYBOARD</Text>
        </Box>
        <Box marginTop={1}>
          <Divider width={inner} />
        </Box>

        {groups.map((group) => (
          <Box key={group.title} flexDirection="column" marginTop={1}>
            <Text color={ink.faint}>{group.title.toUpperCase()}</Text>
            <Box flexDirection="column" marginTop={1}>
              {group.rows.map(([keys, description]) => (
                <Box key={keys} width={inner}>
                  <Text color={ink.faint}>{keys.padEnd(Math.min(16, Math.floor(inner / 2)))}</Text>
                  <Text color={ink.secondary}>{description}</Text>
                </Box>
              ))}
            </Box>
          </Box>
        ))}

        <Box marginTop={1}>
          <Divider width={inner} />
        </Box>
        <Box justifyContent="center" marginTop={1}>
          <Text color={ink.faint}>
            {symbols.diamond} press any key to close
          </Text>
        </Box>
      </Box>
    </Box>
  );
}
