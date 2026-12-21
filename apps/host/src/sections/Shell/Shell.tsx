import { useLocation } from 'react-router-dom';

import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

import { motion } from 'framer-motion';

import { useActiveRoute } from '@/routes/utils';
import Header from '@/sections/Header';
import { BottomBar, Rail } from '@/sections/Navigation';

import type { ShellProps } from './types';

// A phone on its side clears `md` by width, so it gets the rail and the header —
// but only ~330px of height. There the page drops its 48px top/bottom and a
// full-bleed module scrolls instead of being cut.
// shortcut: 500px is a local constant, not a token; move it to theme/tokens.ts.
const SHORT_LANDSCAPE = '@media (orientation: landscape) and (max-height: 500px)';

// Everything here is chrome. The module never draws any of it, and the shell
// never draws inside the module.
function Shell({ children }: ShellProps) {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const route = useActiveRoute();
  const { pathname } = useLocation();
  // The "room" is the first path segment: /card → /card/a stays in the same
  // room (no remount, the shared-element expand survives), /modules/a → /modules/b
  // keeps the remote's host mounted.
  const room = pathname.split('/')[1]?.toLowerCase() ?? '';

  // A module can ask for the gutter when its content *is* the page — ARfiti's
  // map. That is the only thing the flag changes; the module still never sets
  // the header, the nav or the toasts.
  const fullBleed = Boolean(route?.fullBleed);
  const chromeless = Boolean(route?.chromeless);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        // inherits the already-correct html/body/#root percentage chain
        // (see global.css) instead of re-querying the viewport with `dvh`,
        // which can resolve a hair short of it in an installed iOS PWA and
        // let the whole document scroll/bounce past this box's own edges.
        height: '100%',
        backgroundColor: 'background.default',
      }}
    >
      {!chromeless && <Header />}

      <Box sx={{ display: 'flex', flexGrow: 1, minHeight: 0 }}>
        {isDesktop && !chromeless && <Rail />}

        {/* Where the shell stops. Desktop gutter 24px, mobile 16px;
            page top/bottom 48px on desktop. The module owns everything inside. */}
        <Box
          component={motion.main}
          key={room}
          // No entrance animation: the DS never fades route content in.
          // Remounting per room starts every room scrolled to the top.
          sx={{
            flexGrow: 1,
            minWidth: 0,
            minHeight: 0,
            overflowY: fullBleed ? 'hidden' : 'auto',
            overflowX: 'hidden',
            px: fullBleed ? 0 : { xs: 2, md: 3 },
            py: fullBleed ? 0 : { xs: 2, md: 6 },
            [SHORT_LANDSCAPE]: { overflowY: 'auto', py: fullBleed ? 0 : 2 },
          }}
        >
          {children}
        </Box>
      </Box>

      {!isDesktop && !chromeless && <BottomBar />}
    </Box>
  );
}

export default Shell;
