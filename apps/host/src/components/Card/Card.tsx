import { Link } from 'react-router-dom';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

import { motion } from 'framer-motion';

import type { CardProps } from './types';

// Cards sit at elevation 1 with an 8px radius on the page ground. Title `h2`,
// metadata `body2` in `text.secondary`. The 24px pillow radii are gone.
// Hover lifts the hairline to the control border (140ms state); keyboard focus
// on the covering link draws the accent ring around the whole card.
function Card({ card }: CardProps) {
  const theme = useTheme();
  const { motion: m } = theme.shell;

  return (
    <Box
      component={motion.article}
      layoutId={`card-${card.id}`}
      // entrance driven by the feed grid's stagger
      variants={{
        // position only: the DS forbids fading route content in
        hidden: { y: m.rise },
        shown: {
          y: 0,
          transition: { duration: m.duration.enter / 1000, ease: [0, 0, 0.2, 1] },
        },
      }}
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 1,
        overflow: 'hidden',
        backgroundColor: 'background.paper',
        boxShadow: (t) => t.shell.ring[1],
        transition: `box-shadow ${m.duration.state}ms ${m.easing.state}`,
        '&:hover': { boxShadow: (t) => `0 0 0 1px ${t.shell.border.control}` },
        '&:has(a:focus-visible)': {
          outline: (t) => `2px solid ${t.palette.primary.main}`,
          outlineOffset: 2,
        },
        '& > a:focus-visible': { outline: 'none' },
      }}
    >
      <Box
        component={motion.div}
        layoutId={`card-cover-${card.id}`}
        sx={{
          height: 132,
          // the module's own hue, inside the module
          background: `linear-gradient(140deg, ${card.accent}, ${card.accent}55)`,
        }}
      />

      <Box sx={{ p: 2, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <Typography variant="overline" sx={{ color: 'text.secondary' }}>
          {card.category}
        </Typography>
        <Typography component={motion.h2} layoutId={`card-title-${card.id}`} variant="h2">
          {card.title}
        </Typography>
        {/* pinned to the foot so stretched cards keep one baseline per row */}
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 'auto', pt: 1 }}>
          {card.readingTime}
        </Typography>
      </Box>

      {/* the whole card is the target — a detail state of the feed */}
      <Box
        component={Link}
        to={`/card/${card.id}`}
        aria-label={card.title}
        sx={{ position: 'absolute', inset: 0 }}
      />
    </Box>
  );
}

export default Card;
