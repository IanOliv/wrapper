import { useState } from 'react';

import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import { useTheme } from '@mui/material/styles';

import { ArrowsOutCardinal, SlidersHorizontal } from '@phosphor-icons/react';
import { motion } from 'framer-motion';

import SliderRow from '../DeckDevelopment/SliderRow';
import { Group, GroupLabel, PanelHeader, PanelTitle, TagChip } from '../DeckDevelopment/styled';
import {
  dropPosition,
  format,
  ranges,
  seconds,
  spawnPoints,
  workbench,
} from '../DeckDevelopment/utils';
import Card from './card';
import { CardSlot, Controls, Module, Playground, SpawnButton, Stage } from './styled';
import { functionPosition } from './utils';

const animations = [
  { value: 'none', label: 'None' },
  { value: 'breathing', label: 'Breathing' },
  { value: 'ambiant', label: 'Ambient' },
];

const easings = ['ease-out', 'ease-in', 'ease-in-out', 'linear'];

/**
 * The physics playground: a stage of cards and the knobs that place them. Same
 * state as before — quantity, scale, spread, position, animation, easing,
 * duration and the five spawn points — laid out like `/deck-development`.
 */
function Item() {
  const theme = useTheme();
  const [deck, setDeck] = useState({
    qnt: 5,
    scale: 0.8,
    left: 6,
    positionH: 10,
    positionV: 14,
    duration: 1.2,
  });
  const [animation, setAnimation] = useState('none');
  const [easing, setEasing] = useState('ease-in-out');
  const [selection, setSelection] = useState<number[]>([]);

  const set = (patch: Partial<typeof deck>) => setDeck((current) => ({ ...current, ...patch }));
  const toggle = (index: number) =>
    setSelection((current) =>
      current.includes(index) ? current.filter((n) => n !== index) : [...current, index],
    );

  const selectSx = {
    height: 32,
    fontSize: 12,
    backgroundColor: 'background.default',
    '& .MuiSelect-select': { paddingBlock: 0, paddingInline: '10px' },
  };

  const enter = {
    duration: theme.shell.motion.duration.enter / 1000,
    ease: [0, 0, 0.2, 1],
  };

  return (
    <Module>
      <Playground>
        <Stage>
          {Array.from({ length: deck.qnt }, (_, index) => (
            <CardSlot
              key={index}
              aria-pressed={selection.includes(index)}
              aria-label={`Card ${index + 1}`}
              onClick={() => toggle(index)}
              style={{
                left: functionPosition(index, {
                  initial: deck.positionH,
                  scalar: deck.left,
                  metric: '%',
                }),
                top: `${deck.positionV}%`,
                scale: String(deck.scale),
                zIndex: index,
              }}
            >
              <motion.div
                style={{ width: '100%' }}
                // position only: the DS forbids fading route content in
                initial={{ y: theme.shell.motion.rise }}
                animate={{ y: 0 }}
                transition={{ ...enter, delay: index * theme.shell.motion.stagger }}
              >
                <Card
                  index={index}
                  name={`Card ${index + 1}`}
                  selected={selection.includes(index)}
                  loop={animation}
                  seconds={deck.duration}
                  easing={easing}
                />
              </motion.div>
            </CardSlot>
          ))}

          <Box
            component="span"
            sx={{
              position: 'absolute',
              left: 12,
              bottom: 10,
              fontFamily: theme.shell.fontFamilyMono,
              fontSize: 11,
              color: workbench(theme).muted,
              pointerEvents: 'none',
            }}
          >
            x {format(deck.positionH)} | y {format(deck.positionV)} | scale {deck.scale.toFixed(2)}
          </Box>
        </Stage>

        <Controls>
          <PanelHeader>
            <SlidersHorizontal size={15} />
            <PanelTitle>Controls</PanelTitle>
            <TagChip sx={{ ml: 'auto' }}>
              {deck.qnt} {deck.qnt === 1 ? 'card' : 'cards'}
            </TagChip>
          </PanelHeader>

          <Group>
            <GroupLabel>Layout</GroupLabel>
            <SliderRow
              label="Quantity"
              {...ranges.qnt}
              value={deck.qnt}
              display={String(deck.qnt)}
              onChange={(qnt) => {
                set({ qnt });
                setSelection((current) => current.filter((n) => n < qnt));
              }}
            />
            <SliderRow
              label="Scale"
              min={0.2}
              max={ranges.scale.max}
              step={ranges.scale.step}
              value={deck.scale}
              display={deck.scale.toFixed(2)}
              onChange={(scale) => set({ scale })}
            />
            <SliderRow
              label="Spread"
              min={0}
              max={8}
              step={0.05}
              value={deck.left}
              display={format(deck.left)}
              onChange={(left) => set({ left })}
            />
            <SliderRow
              label="Position H"
              {...ranges.positionH}
              value={deck.positionH}
              display={format(deck.positionH)}
              onChange={(positionH) => set({ positionH })}
            />
            <SliderRow
              label="Position V"
              {...ranges.positionV}
              value={deck.positionV}
              display={format(deck.positionV)}
              onChange={(positionV) => set({ positionV })}
            />
          </Group>

          <Group>
            <GroupLabel>Motion</GroupLabel>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
              <Select
                value={animation}
                onChange={(event) => setAnimation(event.target.value)}
                inputProps={{ 'aria-label': 'Animation' }}
                sx={selectSx}
              >
                {animations.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
              <Select
                value={easing}
                onChange={(event) => setEasing(event.target.value)}
                inputProps={{ 'aria-label': 'Easing' }}
                sx={selectSx}
              >
                {easings.map((value) => (
                  <MenuItem key={value} value={value}>
                    {value}
                  </MenuItem>
                ))}
              </Select>
            </Box>
            <SliderRow
              label="Duration"
              {...ranges.duration}
              value={deck.duration}
              display={seconds(deck.duration)}
              onChange={(duration) => set({ duration })}
            />
          </Group>

          <Group>
            <GroupLabel>Spawn</GroupLabel>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
              {spawnPoints.map((point) => (
                <SpawnButton
                  key={point.label}
                  onClick={() => set({ positionH: point.positionH, positionV: point.positionV })}
                >
                  {point.label}
                </SpawnButton>
              ))}
            </Box>
            <SpawnButton
              className="accent"
              onClick={() =>
                set({ positionH: dropPosition.positionH, positionV: dropPosition.positionV })
              }
              sx={{ gap: 1 }}
            >
              <ArrowsOutCardinal size={14} />
              {dropPosition.label}
            </SpawnButton>
          </Group>
        </Controls>
      </Playground>
    </Module>
  );
}

export default Item;
