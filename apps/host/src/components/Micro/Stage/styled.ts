import Box from '@mui/material/Box';
// `styled` from @mui/material/styles (not @mui/system) so `theme.shell` is typed
import { styled } from '@mui/material/styles';

/**
 * Main area | side column. When the module's own box (not the viewport: the rail
 * takes its share) is narrower than `panelSplit`, the column drops under the main area.
 */
export const Columns = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) 296px',
  gridTemplateRows: 'minmax(0, 1fr) minmax(0, 1fr)',
  gridTemplateAreas: `
    "main list"
    "main aside"
  `,
  gap: theme.spacing(3),
  height: '100%',
  minHeight: 480,
  maxWidth: theme.shell.layout.contentMax,
  marginInline: 'auto',
  [`@container (width < ${theme.shell.layout.panelSplit}px)`]: {
    gridTemplateColumns: 'minmax(0, 1fr)',
    gridTemplateRows: '280px auto 200px',
    gridTemplateAreas: `
      "main"
      "list"
      "aside"
    `,
    gap: theme.spacing(2),
    height: 'auto',
  },
}));

/** Elevation 1: level-1 surface, a hairline, the 8px radius. */
export const Surface = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  minHeight: 0,
  overflow: 'hidden',
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.shell.surface.level1,
  boxShadow: theme.shell.ring[1],
}));

export const SurfaceHeader = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(1),
  padding: '12px 16px',
  borderBottom: `1px solid ${theme.shell.border.subtle}`,
  fontSize: 13,
  fontWeight: 500,
}));

/** Rows separated by hairlines; the list scrolls inside its own column. */
export const Rows = styled('ul')(({ theme }) => ({
  listStyle: 'none',
  margin: 0,
  padding: 0,
  overflowY: 'auto',
  '& > li': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    fontSize: 13,
    borderBottom: `1px solid ${theme.shell.border.subtle}`,
  },
  '& > li:last-child': { borderBottom: 'none' },
}));
