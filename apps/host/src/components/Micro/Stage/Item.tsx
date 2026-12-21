import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';

import { motion } from 'framer-motion';

import { Mono } from '@/components/styled';

import { Columns, Rows, Surface, SurfaceHeader } from './styled';

const rows = Array.from({ length: 10 }, (_, index) => `Row ${String(index + 1).padStart(2, '0')}`);

/**
 * A column layout test: one main area and a two-part side column, built only
 * from shell tokens. It holds placeholders, and says so.
 */
function Item() {
  const theme = useTheme();
  const { duration, rise, stagger } = theme.shell.motion;

  const parent = { hidden: {}, shown: { transition: { staggerChildren: stagger } } };
  const child = {
    // position only: the DS forbids fading route content in
    hidden: { y: rise },
    shown: {
      y: 0,
      transition: { duration: duration.enter / 1000, ease: [0, 0, 0.2, 1] },
    },
  };
  const area = (name: string) => ({ gridArea: name, minHeight: 0, display: 'flex' });

  return (
    // variants reach the three areas through context, across the grid; the
    // wrapper is the container the grid's query measures
    <motion.div
      variants={parent}
      initial="hidden"
      animate="shown"
      style={{ height: '100%', containerType: 'inline-size' }}
    >
      <Columns>
        <motion.div variants={child} style={area('main')}>
          <Surface
            sx={(t) => ({
              flex: 1,
              placeItems: 'center',
              display: 'grid',
              backgroundImage: `radial-gradient(${t.shell.border.card} 1px, transparent 1px)`,
              backgroundSize: '18px 18px',
            })}
          >
            <Box sx={{ textAlign: 'center' }}>
              <Box sx={{ fontSize: 14, fontWeight: 500 }}>Main column</Box>
              <Mono style={{ fontSize: 11, color: theme.palette.text.secondary }}>
                1fr · layout test
              </Mono>
            </Box>
          </Surface>
        </motion.div>

        <motion.div variants={child} style={area('list')}>
          <Surface sx={{ flex: 1 }}>
            <SurfaceHeader>
              List
              <Mono style={{ fontSize: 11, color: theme.palette.text.secondary }}>
                {rows.length} rows
              </Mono>
            </SurfaceHeader>
            <Rows>
              {rows.map((row, index) => (
                <li key={row}>
                  {row}
                  <Mono style={{ fontSize: 11, color: theme.palette.text.secondary }}>
                    0x{(index + 1).toString(16)}
                  </Mono>
                </li>
              ))}
            </Rows>
          </Surface>
        </motion.div>

        <motion.div variants={child} style={area('aside')}>
          <Surface sx={{ flex: 1 }}>
            <SurfaceHeader>Aside</SurfaceHeader>
            <Box sx={{ p: 2, fontSize: 13, color: 'text.secondary' }}>
              296px side column. Stacks under the main area when the module is narrower than{' '}
              {theme.shell.layout.panelSplit}px.
            </Box>
          </Surface>
        </motion.div>
      </Columns>
    </motion.div>
  );
}

export default Item;
