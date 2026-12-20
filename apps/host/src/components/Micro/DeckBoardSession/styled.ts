import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

import { keyframes } from '@emotion/react';

import { card, drop, felt, foe, line, status, text } from './tokens';

// Transient ($-prefixed) props style the node but never reach the DOM.
const noForward = (prop: string) => !prop.startsWith('$');

const floatRise = keyframes`
  from { transform: translateY(0); opacity: 1; }
  to { transform: translateY(-20px); opacity: 0; }
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: .6; }
`;

// the outline pulses, not the slot: its label must keep full contrast
const hintPulse = keyframes`
  0%, 100% { border-color: ${line.dashed}; }
  50% { border-color: ${line.focus}; }
`;

const Root = styled('div')({
  position: 'relative',
  width: '100%',
  // fills the shell main; the board scales to fit (see `fitH`), so no page scroll
  height: '100%',
  borderRadius: 8,
  background: felt.ground,
  display: 'grid',
  columnGap: 14,
  rowGap: 16,
  padding: '22px 26px 26px',
  boxSizing: 'border-box',
  overflow: 'hidden',
  containerType: 'inline-size',
  // the root carries the game's keyboard shortcuts, so it shows where focus is
  '&:focus-visible': { outline: `2px solid ${line.focus}`, outlineOffset: 2 },
});

const Hud = styled('div')({
  gridColumn: '1 / -1',
  gridRow: 1,
  height: 34,
  borderRadius: 8,
  background: felt.panel,
  border: `0.5px solid ${line.control}`,
  boxSizing: 'border-box',
  display: 'flex',
  alignItems: 'center',
  gap: 20,
  padding: '0 14px',
  // a phone gets two rows instead of energy and sound running off the edge
  '@container (max-width: 560px)': {
    height: 'auto',
    minHeight: 34,
    flexWrap: 'wrap',
    gap: '8px 14px',
    padding: '6px 12px',
  },
});

const HpTrack = styled('div', { shouldForwardProp: noForward })<{ $pulse: boolean }>(
  ({ $pulse }) => ({
    width: 120,
    height: 8,
    borderRadius: 4,
    background: felt.well,
    overflow: 'hidden',
    animation: $pulse ? `${pulse} 150ms ease 1` : 'none',
    '@container (max-width: 1100px)': { width: 52 },
  }),
);

const HpFill = styled('div')({
  height: '100%',
  borderRadius: 4,
  transition: 'transform .18s ease',
});

const ThreatPill = styled('div')({
  height: 22,
  minWidth: 44,
  padding: '0 8px',
  borderRadius: 6,
  background: foe.groundHot,
  border: `1px solid ${foe.line}`,
  boxSizing: 'border-box',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 4,
  fontSize: 12,
  color: foe.text,
  cursor: 'default',
});

const EnergyPip = styled('span')({
  width: 11,
  height: 11,
  borderRadius: 999,
  boxSizing: 'border-box',
});

const HudPillButton = styled('button')({
  height: 22,
  padding: '0 10px',
  borderRadius: 6,
  background: 'transparent',
  border: `1px solid ${line.control}`,
  boxSizing: 'border-box',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 5,
  color: text.primary,
  fontFamily: 'inherit',
  fontSize: 11,
  cursor: 'pointer',
  transition: 'opacity .18s ease',
  '&:hover': { opacity: 0.75 },
  '&:focus-visible': { outline: `2px solid ${line.focus}`, outlineOffset: 2 },
});

const EndTurnButton = styled('button', { shouldForwardProp: noForward })<{ $hot: boolean }>(
  ({ $hot }) => ({
    height: 22,
    padding: '0 12px',
    minWidth: 112,
    borderRadius: 6,
    background: drop.ground,
    border: `1px solid ${$hot ? drop.text : line.focus}`,
    color: drop.text,
    fontFamily: 'inherit',
    fontSize: 11,
    cursor: 'pointer',
    transition: 'transform .18s ease, opacity .18s ease',
    '&:hover': { transform: 'translateY(-1px)' },
    '&:focus-visible': { outline: `2px solid ${line.focus}`, outlineOffset: 2 },
  }),
);

const Rail = styled('div')({
  gridColumn: 1,
  gridRow: 2,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 22,
  '@container (max-width: 1100px)': {
    gridColumn: 1,
    gridRow: 2,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 14,
  },
});

const PLabel = styled('span')({
  fontSize: 9,
  letterSpacing: '.16em',
  textTransform: 'uppercase',
  color: text.secondary,
});

/** The base `dbs-card` face: hand cards, played cards, pile/discard backs. */
const CardFace = styled('div', { shouldForwardProp: noForward })<{ $stripe?: string }>(
  ({ $stripe }) => ({
    position: 'relative',
    borderRadius: 10,
    background: card.ground,
    border: `2px solid ${card.ring}`,
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    padding: '8px 7px',
    overflow: 'hidden',
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 3,
      left: 3,
      right: 3,
      height: 3,
      borderRadius: 1.5,
      background: $stripe ?? card.accent,
      pointerEvents: 'none',
    },
    '&::after': {
      content: '""',
      position: 'absolute',
      top: '50%',
      left: '50%',
      width: 44,
      height: 44,
      transform: 'translate(-50%, -50%)',
    },
  }),
);

const PlayedCardBox = styled(CardFace)({
  position: 'absolute',
  top: 0,
  left: 0,
  cursor: 'pointer',
  alignItems: 'stretch',
  justifyContent: 'flex-start',
  padding: '5px 6px',
});

const HandCardBox = styled(CardFace, { shouldForwardProp: noForward })<{ $dragOrigin?: boolean }>(
  ({ $dragOrigin }) => ({
    position: 'absolute',
    left: '50%',
    bottom: 0,
    transformOrigin: '50% 190%',
    cursor: 'pointer',
    alignItems: 'stretch',
    justifyContent: 'flex-start',
    padding: '7px 8px',
    '&:hover': { zIndex: 40 },
    '@container (max-width: 1100px)': {
      position: 'relative',
      left: 'auto',
      bottom: 'auto',
      transform: 'none !important',
      flex: '0 0 auto',
      scrollSnapAlign: 'center',
    },
    // the fan keeps its gap while a card is being dragged — the origin slot
    // becomes an empty dashed placeholder instead of collapsing
    ...($dragOrigin && {
      background: 'transparent !important',
      borderStyle: 'dashed !important',
      borderColor: `${line.control} !important`,
      '& > *, &::before': { opacity: 0 },
    }),
  }),
);

const CardName = styled('span')({
  maxWidth: '100%',
  fontSize: 10,
  lineHeight: 1.15,
  color: card.text,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

const CardStats = styled('div')({
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  width: '100%',
  fontSize: 9,
  color: card.meta,
});

const CostBadge = styled('span')({
  position: 'absolute',
  top: 6,
  right: 6,
  minWidth: 17,
  height: 15,
  padding: '0 4px',
  borderRadius: 4,
  background: card.badge,
  boxSizing: 'border-box',
  display: 'grid',
  placeItems: 'center',
  fontSize: 11,
  lineHeight: 1,
  color: card.text,
});

const BoardWrap = styled('div')({
  gridColumn: 2,
  gridRow: 2,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 12,
  '@container (max-width: 1100px)': { gridColumn: 1, gridRow: 3 },
});

const EnemyTurnBanner = styled('div')({
  width: 182,
  height: 20,
  borderRadius: 6,
  background: foe.groundHot,
  border: `1px solid ${foe.line}`,
  boxSizing: 'border-box',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 9,
  flex: 'none',
});

const BoardGrid = styled('div')({
  position: 'relative',
  display: 'grid',
});

const Slot = styled('div', { shouldForwardProp: noForward })<{
  $variant: 'enemy' | 'player' | 'player-hint' | 'armed' | 'bad';
  $focused: boolean;
}>(({ $variant, $focused }) => ({
  position: 'relative',
  borderRadius: 10,
  boxSizing: 'border-box',
  display: 'grid',
  placeItems: 'center',
  transition: 'transform .18s ease, opacity .18s ease',
  cursor: $variant === 'armed' ? 'pointer' : 'default',
  ...($variant === 'player' && {
    background: felt.well,
    border: `2px dashed ${line.dashed}`,
  }),
  ...($variant === 'player-hint' && {
    background: felt.well,
    border: `2px dashed ${line.dashed}`,
    animation: `${hintPulse} 2s ease-in-out infinite`,
  }),
  ...($variant === 'enemy' && { background: foe.slot, border: `2px dashed ${foe.ring}` }),
  ...($variant === 'armed' && {
    background: drop.ground,
    border: `1.5px solid ${line.focus}`,
    '&:hover': { transform: 'scale(1.04)' },
  }),
  ...($variant === 'bad' && { background: foe.ground, border: `1px dashed ${foe.line}` }),
  ...($focused && { border: `1.5px solid ${text.primary}` }),
  '&:hover [data-role="slot-coord"]': { opacity: 0.7 },
}));

const SlotCoord = styled('span')({
  position: 'absolute',
  top: 5,
  left: 6,
  fontFamily: 'ui-monospace, Menlo, monospace',
  fontSize: 9,
  lineHeight: 1,
  color: text.primary,
  opacity: 0,
  transition: 'opacity .18s ease',
});

const SlotTip = styled('span', { shouldForwardProp: noForward })<{ $focused?: boolean }>(
  ({ $focused }) => ({
    position: 'relative',
    zIndex: 1,
    lineHeight: 1,
    fontWeight: 300,
    fontSize: $focused ? 15 : 20,
    color: $focused ? text.primary : text.primary,
  }),
);

const SlotLabel = styled('span')({
  position: 'absolute',
  padding: '0 4px',
  textAlign: 'center',
  fontSize: 10,
  lineHeight: 1.25,
});

const CombatLine = styled('div')({
  position: 'absolute',
  left: 0,
  right: 0,
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  pointerEvents: 'none',
  transform: 'translateY(-50%)',
});

const CombatLineRule = styled('span')({
  flex: 1,
  height: 0,
  borderTop: `0.5px dashed ${text.secondary}`,
});

const EnemyBox = styled('div', { shouldForwardProp: noForward })<{
  $targetable: boolean;
  $highlighted: boolean;
}>(({ $targetable, $highlighted }) => ({
  position: 'absolute',
  top: 0,
  left: 0,
  borderRadius: 10,
  boxSizing: 'border-box',
  background: $targetable ? foe.groundHot : foe.ground,
  border: `${$targetable ? 2 : 1}px solid ${
    $targetable ? foe.line : $highlighted ? foe.line : foe.ring
  }`,
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  padding: '5px 6px',
  transition: 'transform .18s ease',
  cursor: $targetable ? 'pointer' : 'default',
  '&:hover': { transform: 'translateY(-4px)' },
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 3,
    left: 3,
    right: 3,
    height: 3,
    borderRadius: 1.5,
    background: foe.line,
    pointerEvents: 'none',
  },
  '&::after': {
    content: '""',
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 44,
    height: 44,
    transform: 'translate(-50%, -50%)',
  },
  '@container (max-width: 1100px)': { justifyContent: 'center', alignItems: 'center' },
}));

const EnemyHeader = styled('div')({
  display: 'flex',
  alignItems: 'flex-start',
  gap: 5,
  width: '100%',
  '@container (max-width: 1100px)': { justifyContent: 'center' },
});

const EnemyName = styled('span')({
  flex: 1,
  minWidth: 0,
  fontSize: 10,
  lineHeight: 1.1,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  '@container (max-width: 1100px)': { display: 'none' },
});

const IntentBadge = styled('span')({
  flex: 'none',
  width: 18,
  height: 13,
  borderRadius: 3,
  display: 'grid',
  placeItems: 'center',
  fontSize: 11,
  lineHeight: 1,
  color: foe.text,
  '@container (max-width: 1100px)': { width: 24, height: 18, fontSize: 12 },
});

const EnemyStats = styled(CardStats)({
  '@container (max-width: 1100px)': { display: 'none' },
});

const EnemyHpTrack = styled('div')({
  width: 'calc(100% - 8px)',
  height: 3,
  margin: '3px 4px 0',
  borderRadius: 999,
  background: foe.track,
  flex: 'none',
});

const EnemyHpFill = styled('div', { shouldForwardProp: noForward })<{ $pulse: boolean }>(
  ({ $pulse }) => ({
    height: '100%',
    borderRadius: 999,
    background: status.bad,
    animation: $pulse ? `${pulse} 150ms ease 1` : 'none',
  }),
);

const RingHighlight = styled('div')({
  position: 'absolute',
  top: 0,
  left: 0,
  borderRadius: 13,
  border: `1.5px solid ${foe.text}`,
  opacity: 0.8,
  pointerEvents: 'none',
  zIndex: 26,
});

const FloatSpan = styled('span')({
  position: 'absolute',
  pointerEvents: 'none',
  zIndex: 130,
  fontSize: 16,
  lineHeight: 1,
  animation: `${floatRise} 600ms cubic-bezier(.2,.7,.3,1) forwards`,
});

const SidePanel = styled(Box)({
  gridColumn: 3,
  gridRow: 2,
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  minHeight: 0,
  overflowY: 'auto',
  '@container (max-width: 1100px)': { display: 'none' },
});

const Panel = styled('div')({
  borderRadius: 10,
  background: felt.panelSoft,
  border: `1px solid ${line.card}`,
  padding: '10px 11px',
  boxSizing: 'border-box',
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
});

const KeyCap = styled('span')({
  minWidth: 34,
  height: 18,
  padding: '0 6px',
  borderRadius: 4,
  border: `1px solid ${line.control}`,
  boxSizing: 'border-box',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 10,
  color: text.primary,
});

const HandRow = styled('div')({
  gridColumn: '1 / -1',
  gridRow: 3,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'stretch',
  gap: 14,
  paddingTop: 18,
  '@container (max-width: 1100px)': { gridColumn: 1, gridRow: 4 },
});

const Fan = styled('div')({
  position: 'relative',
  width: '100%',
  '@container (max-width: 1100px)': {
    display: 'flex',
    height: 'auto !important',
    gap: 8,
    overflowX: 'auto',
    scrollSnapType: 'x mandatory',
    paddingBottom: 4,
  },
});

// `display: contents` keeps the wrapper out of the flex layout so it doesn't
// disturb the HUD's gap — only visibility toggles at the breakpoint.
const DesktopOnly = styled('span')({
  display: 'contents',
  '@container (max-width: 1100px)': { display: 'none' },
});

const MobileOnly = styled('span')({
  display: 'none',
  '@container (max-width: 1100px)': { display: 'contents' },
});

const DebugDrawer = styled('div', { shouldForwardProp: noForward })<{ $open: boolean }>(
  ({ $open }) => ({
    position: 'absolute',
    top: 0,
    right: 0,
    height: '100%',
    width: 244,
    background: felt.well,
    borderLeft: `1px solid ${line.card}`,
    padding: '14px 15px',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    gap: 11,
    transform: $open ? 'translateX(0)' : 'translateX(100%)',
    opacity: $open ? 1 : 0,
    transition: 'transform .2s ease, opacity .2s ease',
    zIndex: 60,
  }),
);

const RangeInput = styled('input')({
  WebkitAppearance: 'none',
  appearance: 'none',
  width: '100%',
  height: 3,
  borderRadius: 999,
  background: line.card,
  outline: 'none',
  cursor: 'pointer',
  '&::-webkit-slider-thumb': {
    WebkitAppearance: 'none',
    width: 13,
    height: 13,
    borderRadius: 999,
    background: card.accent,
    cursor: 'pointer',
  },
  '&::-moz-range-thumb': {
    width: 13,
    height: 13,
    border: 'none',
    borderRadius: 999,
    background: card.accent,
    cursor: 'pointer',
  },
  '&:focus-visible': { outline: `2px solid ${card.accent}`, outlineOffset: 4 },
});

const DebugButton = styled('button')({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 2,
  padding: '9px 13px',
  borderRadius: 10,
  border: `1px solid ${line.control}`,
  background: 'transparent',
  color: text.primary,
  fontFamily: 'inherit',
  cursor: 'pointer',
  transition: 'opacity .18s ease',
  '&:hover': { opacity: 0.72 },
  '&:focus-visible': { outline: `2px solid ${line.focus}`, outlineOffset: 2 },
});

const Ghost = styled(CardFace)({
  position: 'absolute',
  top: 0,
  left: 0,
  opacity: 0.62,
  pointerEvents: 'none',
  zIndex: 140,
  alignItems: 'stretch',
  justifyContent: 'flex-start',
  padding: '7px 8px',
});

const OverlayBackdrop = styled('div')({
  position: 'absolute',
  inset: 0,
  background: felt.scrim,
  zIndex: 150,
  display: 'grid',
  placeItems: 'center',
  padding: 32,
  boxSizing: 'border-box',
});

const LogOverlayBackdrop = styled('div')({
  position: 'absolute',
  inset: 0,
  background: felt.scrimSoft,
  zIndex: 70,
  display: 'grid',
  placeItems: 'center',
  cursor: 'pointer',
});

const HandThumbTrack = styled('div')({
  display: 'none',
  height: 3,
  borderRadius: 999,
  background: line.card,
  overflow: 'hidden',
  '@container (max-width: 1100px)': { display: 'block' },
});

export {
  BoardGrid,
  BoardWrap,
  CardFace,
  CardName,
  CardStats,
  CombatLine,
  CombatLineRule,
  CostBadge,
  DebugButton,
  DebugDrawer,
  DesktopOnly,
  EndTurnButton,
  EnemyBox,
  EnemyHeader,
  EnemyHpFill,
  EnemyHpTrack,
  EnemyName,
  EnemyStats,
  EnemyTurnBanner,
  EnergyPip,
  Fan,
  FloatSpan,
  Ghost,
  HandCardBox,
  HandRow,
  HandThumbTrack,
  Hud,
  HudPillButton,
  HpFill,
  HpTrack,
  IntentBadge,
  KeyCap,
  LogOverlayBackdrop,
  MobileOnly,
  OverlayBackdrop,
  Panel,
  PLabel,
  PlayedCardBox,
  RangeInput,
  Rail,
  RingHighlight,
  Root,
  SidePanel,
  Slot,
  SlotCoord,
  SlotLabel,
  SlotTip,
  ThreatPill,
};
