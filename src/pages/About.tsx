import { Box, Text } from "ink";
import { profile } from "../data/profile.js";
import { ink, space, symbols } from "../theme/index.js";
import { Divider } from "../components/Divider.js";

/** Fixed identity header shown above the scrollable About body. */
export function AboutHeader({ width }: { width: number }) {
  return (
    <Box flexDirection="column" paddingLeft={space.xs} paddingRight={space.xs}>
      <Text color={ink.faint}>ABOUT  {symbols.middot}  PROFILE</Text>
      <Box marginTop={1}>
        <Text color={ink.text} bold>{profile.name}</Text>
      </Box>
      <Box marginTop={1}>
        <Text color={ink.secondary}>{profile.title}</Text>
      </Box>
      <Box marginTop={1}>
        <Text color={ink.muted}>
          {profile.location}  {symbols.middot}  {profile.email.replace("mailto:", "")}
        </Text>
      </Box>
      <Box marginTop={1}>
        <Divider width={Math.min(width - 2, 44)} />
      </Box>
    </Box>
  );
}