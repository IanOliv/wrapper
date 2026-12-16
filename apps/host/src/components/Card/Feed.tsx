import { useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

import { Cards, MagnifyingGlassMinus } from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'framer-motion';

import ErrorScreen from '@/components/ErrorScreen';
import routes from '@/routes';
import { Pages } from '@/routes/types';

import Card from './Card';
import Detail from './Detail';
import cards from './data';
import useScrollLock from './useScrollLock';

const ALL = 'All';

// Card grid on the page ground: 24px gaps on desktop, 16px on mobile. The page
// heading is the module's own — the shell already says which module you're in.
function Feed() {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const [filter, setFilter] = useState(ALL);

  const categories = useMemo(
    () => [ALL, ...Array.from(new Set(cards.map((card) => card.category)))],
    [],
  );

  const visible = filter === ALL ? cards : cards.filter((card) => card.category === filter);
  const selected = cards.find((card) => card.id === id);

  // the feed must not slide around behind the centred detail
  const rootRef = useRef<HTMLDivElement>(null);
  useScrollLock(rootRef, Boolean(selected));

  // `/card/<unknown>` used to fall back to the bare feed with no word about why.
  if (id && !selected) {
    return (
      <ErrorScreen
        icon={MagnifyingGlassMinus}
        severity="info"
        title="This card isn't in the deck."
        body="It may have been removed, or the link is off by a letter."
        code={`card-not-found · ${id}`}
        actions={
          <Button
            color="primary"
            startIcon={<Cards size={16} />}
            onClick={() => navigate(routes[Pages.Card].path)}
          >
            Back to Cards
          </Button>
        }
      />
    );
  }

  return (
    <Box ref={rootRef} sx={{ maxWidth: (t) => t.shell.layout.contentMax, mx: 'auto' }}>
      <Typography variant="h1">Feed</Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
        {cards.length} cards · updated 4 min ago
      </Typography>

      {/* one scrollable row on a phone (no 3-line wrap pushing the grid down),
          wrapping from tablet up */}
      <Box
        role="toolbar"
        aria-label="Filter by category"
        sx={{
          display: 'flex',
          flexWrap: { xs: 'nowrap', sm: 'wrap' },
          gap: 1,
          mt: 3,
          mb: 3,
          mx: { xs: -2, sm: 0 },
          px: { xs: 2, sm: 0 },
          overflowX: { xs: 'auto', sm: 'visible' },
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          '& > *': { flexShrink: 0 },
        }}
      >
        {categories.map((category) => (
          <Chip
            key={category}
            label={category}
            variant="outlined"
            clickable
            aria-pressed={category === filter}
            onClick={() => setFilter(category)}
            sx={
              category === filter
                ? {
                    borderColor: 'primary.main',
                    color: 'primary.main',
                    backgroundColor: (theme) => theme.shell.tint,
                  }
                : undefined
            }
          />
        ))}
      </Box>

      {/* 1 / 2 / 3 columns; 3 from 1100px as the DS asks. Rows stretch, so a
          two-line title never leaves its neighbours short. Cards stagger in on
          mount and whenever the filter brings new ones. */}
      <Box
        component={motion.div}
        initial="hidden"
        animate="shown"
        variants={{ shown: { transition: { staggerChildren: theme.shell.motion.stagger } } }}
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
          '@media (min-width:1100px)': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
          gap: { xs: 2, md: 3 },
        }}
      >
        {visible.map((card) => (
          <Card key={card.id} card={card} />
        ))}
      </Box>

      <AnimatePresence>
        {selected && (
          <Detail
            key={selected.id}
            card={selected}
            onClose={() => navigate(routes[Pages.Card].path)}
          />
        )}
      </AnimatePresence>
    </Box>
  );
}

export default Feed;
