import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
// `styled` from @mui/material/styles (not @mui/system) so `theme.shell` is typed
import { styled } from '@mui/material/styles';

import { keyframes } from '@emotion/react';

import { workbench } from '../DeckDevelopment/utils';

/** The idle loops the animation select offers; each card runs one on its inner face. */
const breathing = keyframes`
  from { transform: scale(1); }
  to { transform: scale(1.04) translateY(-4px); }
`;

const ambiant = keyframes`
  from { transform: scale(0.98) rotate(-1deg) skew(1deg); }
  to { transform: scale(1.02) rotate(1deg) skew(-1deg); }
`;

const loops: Record<string, string> = { breathing, ambiant };

/** The module's own box: the playground's query measures it, not the viewport. */
const Module = styled(Box)({ height: '100%', containerType: 'inline-size' });

/**
 * Stage | controls, the deck-development layout in miniature. When the module
 * is narrower than `panelSplit` the controls follow the stage and the page scrolls.
 */
const Playground = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) 296px',
  height: '100%',
  minHeight: 480,
  borderRadius: theme.shape.borderRadius,
  border: `1px solid ${theme.shell.border.subtle}`,
  overflow: 'hidden',
  [`@container (width < ${theme.shell.layout.panelSplit}px)`]: {
    gridTemplateColumns: 'minmax(0, 1fr)',
    gridTemplateRows: 'auto auto',
    height: 'auto',
    minHeight: 0,
  },
}));

/** Dot grid on the page ground: says "canvas" without a second brand color. */
const Stage = styled(Box)(({ theme }) => ({
  position: 'relative',
  minHeight: 360,
  overflow: 'hidden',
  backgroundColor: theme.palette.background.default,
  backgroundImage: `radial-gradient(${workbench(theme).dot} 1px, transparent 1px)`,
  backgroundSize: '18px 18px',
}));

const Controls = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  minHeight: 0,
  overflowY: 'auto',
  backgroundColor: workbench(theme).panel,
  borderLeft: `1px solid ${theme.shell.border.subtle}`,
  [`@container (width < ${theme.shell.layout.panelSplit}px)`]: {
    borderLeft: 'none',
    borderTop: `1px solid ${theme.shell.border.subtle}`,
  },
}));

/** A card's slot on the stage: position and scale glide, the face loops inside. */
const CardSlot = styled(ButtonBase)(({ theme }) => ({
  position: 'absolute',
  width: 172,
  transformOrigin: 'top left',
  borderRadius: theme.shape.borderRadius,
  transition: ['left', 'top', 'scale']
    .map(
      (property) =>
        `${property} ${theme.shell.motion.duration.layout}ms ${theme.shell.motion.easing.state}`,
    )
    .join(', '),
  '&:focus-visible': {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: 2,
  },
}));

const CardFace = styled(Box, {
  shouldForwardProp: (prop) => !['loop', 'seconds', 'easing', 'selected'].includes(String(prop)),
})<{ loop: string; seconds: number; easing: string; selected: boolean }>(
  ({ theme, loop, seconds, easing, selected }) => ({
    width: '100%',
    textAlign: 'left',
    borderRadius: theme.shape.borderRadius,
    overflow: 'hidden',
    backgroundColor: theme.shell.surface.level1,
    boxShadow: selected
      ? `0 0 0 2px ${theme.palette.primary.main}, 0 18px 46px rgba(0,0,0,.45)`
      : `0 0 0 1px ${theme.shell.border.card}, 0 18px 46px rgba(0,0,0,.35)`,
    transition: `box-shadow ${theme.shell.motion.duration.state}ms ${theme.shell.motion.easing.state}`,
    animation: loops[loop]
      ? `${loops[loop]} ${Math.max(seconds, 0.1)}s ${easing} infinite alternate`
      : 'none',
  }),
);

/** 32px secondary buttons in the spawn grid. */
const SpawnButton = styled(ButtonBase)(({ theme }) => ({
  height: 32,
  padding: '0 10px',
  borderRadius: theme.shape.borderRadius,
  border: `1px solid ${theme.shell.border.card}`,
  backgroundColor: theme.shell.surface.level1,
  color: theme.palette.text.secondary,
  fontSize: 12,
  fontWeight: 500,
  whiteSpace: 'nowrap',
  transition: `color ${theme.shell.motion.duration.state}ms ${theme.shell.motion.easing.state}, border-color ${theme.shell.motion.duration.state}ms ${theme.shell.motion.easing.state}`,
  '&:hover': { color: theme.palette.text.primary, borderColor: theme.shell.border.control },
  '&.accent': {
    backgroundColor: 'transparent',
    borderColor: theme.palette.primary.main,
    color: theme.palette.primary.main,
  },
}));

export { CardFace, CardSlot, Controls, Module, Playground, SpawnButton, Stage };
