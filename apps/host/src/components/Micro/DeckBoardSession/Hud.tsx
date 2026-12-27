import { visuallyHidden } from '@mui/utils';

import {
  DesktopOnly,
  EndTurnButton,
  EnergyPip,
  HpFill,
  HpTrack,
  Hud as HudBar,
  HudPillButton,
  MobileOnly,
  ThreatPill,
} from './styled';
import { foe, text } from './tokens';
import type { DeckBoardView } from './view';

interface HudProps {
  view: DeckBoardView;
}

/** Turn, HP, threat, energy and the turn-ending controls — always full width. */
function Hud({ view }: HudProps) {
  return (
    <HudBar>
      {/* always mounted, so turn and HP changes are announced */}
      <span role="status" style={visuallyHidden}>
        {`Turno ${view.turn}${view.banner.length ? ', turno inimigo' : ''}. HP ${view.hp} de ${
          view.maxHp
        }.`}
      </span>
      <DesktopOnly>
        <span style={{ fontSize: 11, letterSpacing: '.12em', color: text.primary }}>
          TURNO {view.turn}
        </span>
      </DesktopOnly>
      <MobileOnly>
        <span style={{ fontSize: 11, letterSpacing: '.06em', color: text.primary }}>
          {view.turnShort}
        </span>
      </MobileOnly>
      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
        <span style={{ fontSize: 11, letterSpacing: '.08em', color: text.secondary }}>HP</span>
        <HpTrack $pulse={view.hpPulse} ref={view.refs.hpBarRef}>
          <HpFill style={{ width: view.hpPct + '%', background: view.hpFill }} />
        </HpTrack>
        <span style={{ fontSize: 12, color: text.primary }}>
          {view.hp}/{view.maxHp}
        </span>
      </div>
      <ThreatPill onMouseEnter={view.onPillEnter} onMouseLeave={view.onPillLeave}>
        <span>↘</span>
        <span>{view.threat}</span>
        <span style={{ color: foe.text }}>{view.threatShare}</span>
      </ThreatPill>
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginLeft: 'auto' }}>
        <span style={{ fontSize: 11, letterSpacing: '.08em', color: text.secondary }}>ENERGIA</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          {view.pips.map((p, i) => (
            <EnergyPip key={i} style={{ background: p.bg, border: `1px solid ${p.ring}` }} />
          ))}
        </div>
      </div>
      <DesktopOnly>
        <HudPillButton
          type="button"
          onClick={view.onUndo}
          style={{ minWidth: 86, opacity: view.undoEnabled ? 1 : 0.4 }}
        >
          ↺ desfazer
        </HudPillButton>
      </DesktopOnly>
      <HudPillButton type="button" onClick={view.onToggleSound} style={{ minWidth: 56 }}>
        {view.soundOn ? 'som ●' : 'som ○'}
      </HudPillButton>
      <DesktopOnly>
        <EndTurnButton type="button" onClick={view.onEndTurn} $hot={view.endTurnHot}>
          Encerrar turno
        </EndTurnButton>
      </DesktopOnly>
    </HudBar>
  );
}

export default Hud;
