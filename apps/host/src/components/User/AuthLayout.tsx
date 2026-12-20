import type { ReactNode } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

import { Broadcast, Cards, PuzzlePiece } from '@phosphor-icons/react';
import { motion } from 'framer-motion';

import Mark from '@/components/Mark';

type AuthLayoutProps = {
  /** the form's own heading, e.g. "Sign in" */
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  /** under the form: the link to the other auth screen */
  footer?: ReactNode;
};

const points = [
  { icon: Cards, text: 'Your feed and cards, in one place' },
  { icon: Broadcast, text: 'Live sensor readings, synced across devices' },
  { icon: PuzzlePiece, text: 'Every module behind one account' },
];

// Sign in / Create account. Desktop is the DS two-panel split — brand copy left,
// form right, both vertically centred; below `md` it folds into one column with
// the brand as a compact header. The brand gets its one moment, then gets out
// of the way.
function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  const theme = useTheme();
  const { motion: m } = theme.shell;

  const rise = {
    // position only: the DS never fades route content in
    hidden: { y: m.rise },
    shown: {
      y: 0,
      transition: { duration: m.duration.enter / 1000, ease: [0, 0, 0.2, 1] },
    },
  };

  return (
    <Box
      component={motion.div}
      initial="hidden"
      animate="shown"
      variants={{ shown: { transition: { staggerChildren: m.stagger * 2 } } }}
      sx={{
        minHeight: '100%',
        // one column stays phone-width on a tablet instead of stretching to 700px+
        maxWidth: { xs: 440, md: theme.shell.layout.contentNarrow },
        mx: 'auto',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 400px)' },
        alignItems: 'center',
        alignContent: { xs: 'start', sm: 'center' },
        columnGap: 8,
        rowGap: 4,
      }}
    >
      {/* brand */}
      <Box component={motion.div} variants={rise}>
        <Mark size={32} wordmark />

        <Typography
          component="p"
          sx={{
            fontSize: { xs: 23, md: 32 },
            fontWeight: 600,
            letterSpacing: '-.02em',
            lineHeight: 1.15,
            mt: { xs: 2, md: 4 },
          }}
        >
          One shell.
          <br />
          Every module.
        </Typography>

        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1.5, maxWidth: 360 }}>
          Sign in to keep your modules, sensors and cards with you on every device.
        </Typography>

        {/* the long pitch is desktop-only; a phone gets straight to the form */}
        <Box
          component="ul"
          sx={{
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            gap: 1.5,
            p: 0,
            m: 0,
            mt: 4,
          }}
        >
          {points.map(({ icon: Icon, text }) => (
            <Box
              component="li"
              key={text}
              sx={{ display: 'flex', alignItems: 'center', gap: 1.5, listStyle: 'none' }}
            >
              <Box
                sx={{
                  display: 'flex',
                  p: 1,
                  borderRadius: 1,
                  color: 'primary.main',
                  boxShadow: (t) => `0 0 0 1px ${t.shell.border.card}`,
                }}
              >
                <Icon size={17} />
              </Box>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {text}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* form — a level-1 card on desktop, flat on a phone */}
      <Box
        component={motion.div}
        variants={rise}
        sx={{
          p: { xs: 0, md: 4 },
          borderRadius: 1,
          backgroundColor: { xs: 'transparent', md: 'background.paper' },
          boxShadow: { xs: 'none', md: theme.shell.ring[1] },
        }}
      >
        <Typography variant="h2" component="h1">
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            {subtitle}
          </Typography>
        )}

        <Box sx={{ mt: 3 }}>{children}</Box>

        {footer && (
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 3 }}>
            {footer}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

export default AuthLayout;
