import { useCallback, useEffect, useState } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

import { ArrowsClockwise, WifiSlash } from '@phosphor-icons/react';
import { motion } from 'framer-motion';

import { Mono } from '@/components/styled';

import SensorRow from './SensorRow';
import StatTile from './StatTile';
import type { Sensor } from './types';
import { placeholderSensors, summarise } from './utils';

// NOTE: still hardcoded to a local sensor server — not wired to any real
// backend yet (see `utils/auth/api.ts` for the env-configured pattern to follow).
const GATEWAY = 'http://localhost:3000/sensors';

const getSensors = async (): Promise<Sensor[]> => {
  const response = await fetch(GATEWAY);

  if (!response.ok) throw new Error('Failed to fetch sensors');

  return response.json();
};

// The densest screen in the app: a stat tile row, then the sensor list.
function Item() {
  const [sensors, setSensors] = useState<Sensor[]>(placeholderSensors);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLive, setIsLive] = useState(false);
  // null until the first answer, so the offline line doesn't flash on load
  const [failedAt, setFailedAt] = useState<string | null>(null);
  const theme = useTheme();

  const refresh = useCallback(async () => {
    setIsRefreshing(true);

    try {
      const data = await getSensors();

      if (Array.isArray(data) && data.length) {
        setSensors(data);
        setIsLive(true);
      }
      setFailedAt(null);
    } catch {
      // The gateway is a local process that is often not running. Keeping the
      // last layout on screen beats an empty panel.
      setIsLive(false);
      setFailedAt(new Date().toISOString());
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const tiles = summarise(sensors);
  const { duration, rise, stagger } = theme.shell.motion;
  const list = { hidden: {}, shown: { transition: { staggerChildren: stagger } } };
  const item = {
    hidden: { opacity: 0, y: rise },
    shown: {
      opacity: 1,
      y: 0,
      transition: { duration: duration.enter / 1000, ease: [0, 0, 0.2, 1] },
    },
  };
  const needsAttention = sensors.filter((sensor) => sensor.outOfRange).length;

  return (
    <Box sx={{ maxWidth: theme.shell.layout.contentMax, mx: 'auto' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 2,
          mb: failedAt ? 2 : 4,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h1">Sensor network</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            {sensors.length} devices · {needsAttention || 'none'}{' '}
            {needsAttention === 1 ? 'needs' : 'need'} attention ·{' '}
            {isLive ? 'live gateway' : 'sample readings'}
          </Typography>
        </Box>
        <Button
          color="primary"
          startIcon={<ArrowsClockwise size={16} />}
          onClick={refresh}
          disabled={isRefreshing}
          aria-label="Refresh"
          // icon-only on a phone, so the title keeps its one line
          sx={{
            flexShrink: 0,
            minWidth: 0,
            '& .MuiButton-startIcon': { margin: { xs: 0, sm: '0 8px 0 -4px' } },
          }}
        >
          <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
            Refresh
          </Box>
        </Button>
      </Box>

      {/* The gateway is often down; say so in one line (a 2px mark, never a
          filled banner) and keep the sample layout below it. */}
      {failedAt && (
        <Box
          role="status"
          component={motion.div}
          initial={{ opacity: 0, y: -rise }}
          animate={{ opacity: 1, y: 0 }}
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 1.5,
            mb: 4,
            pl: 1.5,
            py: 0.5,
            borderLeft: `2px solid ${theme.palette.warning.main}`,
          }}
        >
          <Box sx={{ color: 'warning.main', display: 'flex', pt: '2px' }}>
            <WifiSlash size={16} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2">
              Gateway unreachable. Showing sample readings until it answers.
            </Typography>
            <Mono
              style={{ fontSize: 11, display: 'block', overflowWrap: 'anywhere' }}
              sx={{ color: 'text.secondary', mt: 0.25 }}
            >
              err · gateway-unreachable · {GATEWAY} · {failedAt}
            </Mono>
          </Box>
        </Box>
      )}

      {/* Existing content never disappears for a refresh: it dims to 50% and
          keeps its layout. */}
      <Box
        sx={{
          opacity: isRefreshing ? 0.5 : 1,
          transition: (theme) =>
            `opacity ${theme.shell.motion.duration.state}ms ${theme.shell.motion.easing.state}`,
        }}
      >
        <Box
          component={motion.div}
          variants={list}
          initial="hidden"
          animate="shown"
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(2, minmax(0, 1fr))',
              md: 'repeat(4, minmax(0, 1fr))',
            },
            gap: { xs: 2, md: 3 },
          }}
        >
          {tiles.map((tile) => (
            <motion.div key={tile.label} variants={item}>
              <StatTile {...tile} />
            </motion.div>
          ))}
        </Box>

        <Typography variant="overline" sx={{ color: 'text.secondary', display: 'block', mt: 4 }}>
          All sensors
        </Typography>

        <Box
          sx={{
            mt: 1,
            borderRadius: 1,
            overflow: 'hidden',
            backgroundColor: 'background.paper',
            boxShadow: (theme) => theme.shell.ring[1],
          }}
        >
          {sensors.map((sensor, index) => (
            <motion.div
              key={sensor.name ?? index}
              initial={{ opacity: 0, y: rise }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: duration.enter / 1000,
                ease: [0, 0, 0.2, 1],
                delay: (tiles.length + index) * stagger,
              }}
            >
              <SensorRow sensor={sensor} last={index === sensors.length - 1} />
            </motion.div>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

export default Item;
