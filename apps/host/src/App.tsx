import { BrowserRouter } from 'react-router-dom';

import CssBaseline from '@mui/material/CssBaseline';

import { MotionConfig } from 'framer-motion';

import { withErrorHandler } from '@/error-handling';
import AppErrorBoundaryFallback from '@/error-handling/fallbacks/App';
import Pages from '@/routes/Pages';
import CommandPalette from '@/sections/CommandPalette';
import HotKeys from '@/sections/HotKeys';
import Notifications from '@/sections/Notifications';
import SW from '@/sections/SW';
import Shell from '@/sections/Shell';
import RouteTracker from '@/sections/Shell/RouteTracker';

function App() {
  return (
    // framer-motion ignores the CSS reduced-motion hook in the theme; this is its
    // switch: under `prefers-reduced-motion` transforms/layout snap, opacity stays.
    <MotionConfig reducedMotion="user">
      <CssBaseline />
      <Notifications />
      <SW />
      <BrowserRouter>
        {/* palette and hotkeys navigate, so they live inside the router */}
        <HotKeys />
        <CommandPalette />
        <RouteTracker />
        <Shell>
          <Pages />
        </Shell>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default withErrorHandler(App, AppErrorBoundaryFallback);
