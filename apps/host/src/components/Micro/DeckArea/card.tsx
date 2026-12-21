import { useState } from 'react';

import Box from '@mui/material/Box';

import { Readout } from '../DeckDevelopment/styled';
import { workbench } from '../DeckDevelopment/utils';
import { CardFace } from './styled';

interface CardProps {
  index: number;
  name: string;
  selected: boolean;
  loop: string;
  seconds: number;
  easing: string;
}

/** The deck-development stage card: elevation 1, a 108px image area, a wrapping title. */
function Card({ index, name, selected, loop, seconds, easing }: CardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <CardFace loop={loop} seconds={seconds} easing={easing} selected={selected}>
      <Box
        sx={(theme) => ({
          height: 108,
          display: 'grid',
          placeItems: 'center',
          background: workbench(theme).imageArea,
          color: 'text.disabled',
          fontSize: 11,
        })}
      >
        {imageFailed ? (
          'image'
        ) : (
          <Box
            component="img"
            src="/assets/iso.jpg"
            alt=""
            onError={() => setImageFailed(true)}
            sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        )}
      </Box>
      <Box sx={{ padding: '10px 12px 12px' }}>
        <Box
          sx={{
            fontSize: 10,
            fontWeight: 500,
            letterSpacing: '.14em',
            textTransform: 'uppercase',
            color: 'text.secondary',
            mb: 0.5,
          }}
        >
          Card
        </Box>
        <Box sx={{ fontSize: 14, fontWeight: 600, lineHeight: 1.25, wordBreak: 'break-word' }}>
          {name}
        </Box>
        <Readout sx={{ display: 'block', mt: 0.75 }}>
          id 0x{(index + 1).toString(16)} · deck
        </Readout>
      </Box>
    </CardFace>
  );
}

export default Card;
