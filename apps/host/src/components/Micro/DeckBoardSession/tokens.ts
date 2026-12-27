// DeckBoardSession's own palette, inside its own box.
//
// The module contract permits a module to theme *inside itself* as long as the
// surrounding chrome is untouched and text on it passes 4.5:1. Like ARfiti, the
// board is a night table in both shell themes; every value below is derived from
// the Nocturne dark set, so there is no second brand color (the old green felt
// is gone). Player cards speak in the accent, enemies in the error hue.
import { alpha, lighten } from '@mui/material/styles';

import { dark } from '@/theme/tokens';

const felt = {
  /** the table */
  ground: dark.surface1,
  /** HUD and side panels */
  panel: dark.surface2,
  /** translucent panels over the table */
  panelSoft: alpha(dark.surface2, 0.55),
  /** tracks and empty slots sink below the table */
  well: dark.ground,
  /** overlays: game over, help */
  scrim: alpha(dark.ground, 0.82),
  scrimSoft: alpha(dark.ground, 0.72),
} as const;

const line = {
  subtle: dark.borderSubtle,
  card: dark.borderCard,
  control: dark.borderControl,
  /** dashed outlines of empty slots and the combat line */
  dashed: dark.textDisabled,
  /** focus rings, drop targets */
  focus: dark.primary,
} as const;

const text = {
  primary: dark.textPrimary,
  secondary: dark.textSecondary,
} as const;

/** the player's side: hand, played cards, piles */
const card = {
  ground: dark.surface3,
  raised: dark.tint,
  badge: alpha(dark.primary, 0.16),
  ring: alpha(dark.primary, 0.4),
  accent: dark.primary,
  text: dark.primaryLight,
  meta: dark.primaryLight,
} as const;

/** a slot or button the current action can land on */
const drop = {
  ground: dark.tint,
  border: dark.primary,
  text: dark.textPrimary,
} as const;

/** the enemy side, all from the one error hue */
const foe = {
  slot: alpha(dark.error, 0.08),
  ground: alpha(dark.error, 0.12),
  groundHot: alpha(dark.error, 0.22),
  track: alpha(dark.error, 0.25),
  badge: alpha(dark.error, 0.32),
  badgeHot: alpha(dark.error, 0.36),
  ring: alpha(dark.error, 0.5),
  line: dark.error,
  // 4.5:1 even on the hot badge, stacked over an enemy slot
  text: lighten(dark.error, 0.7),
  meta: lighten(dark.error, 0.4),
} as const;

const status = {
  good: dark.success,
  warn: dark.warning,
  bad: dark.error,
} as const;

export { card, drop, felt, foe, line, status, text };
