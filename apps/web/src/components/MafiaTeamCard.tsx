import { Eye, EyeOff, Users } from 'lucide-react';
import { ROLES, type ClientGameView, type MafiaTeamSelection } from '@nocturn/engine';
import { MedievalCard } from './MedievalChrome';
import { CharacterSprite } from './TownAssets';

interface MafiaTeamListProps {
  view: ClientGameView;
  /** Compact low-glare styling for active night turn */
  nightMode?: boolean;
  /** Show live selected night targets & checkmarks */
  showTargets?: boolean;
  /** Show only other teammates vs entire Mafia squad (default: entire squad with "(Tu)" badge) */
  excludeSelf?: boolean;
}

/**
 * Clean structured list of Mafia members with seat index, portrait sprite,
 * exact live role (updated automatically after promotions), and alive/fallen state.
 */
export function MafiaTeamList({
  view,
  nightMode = false,
  showTargets = false,
  excludeSelf = false,
}: MafiaTeamListProps) {
  const { me, players } = view;
  if (me.mafiaTeam.length === 0) return null;

  const teammatesOnly = me.mafiaTeam.filter((m) => m.playerId !== me.id);
  const rawList: MafiaTeamSelection[] = excludeSelf ? teammatesOnly : me.mafiaTeam;

  if (teammatesOnly.length === 0) {
    return (
      <div
        className={`rounded-xl px-3 py-2 text-xs italic font-serif-medieval border ${
          nightMode
            ? 'bg-black/45 border-[#a13d42]/30 text-[#d8b4b6]'
            : 'bg-black/35 border-[#b8464c]/35 text-[#ebd0d1]'
        }`}
      >
        Ești singurul membru al Mafiei în acest meci.
      </div>
    );
  }

  const seatOf = (playerId: string) => players.findIndex((p) => p.id === playerId) + 1;
  const sorted = [...rawList].sort((a, b) => {
    if (a.alive !== b.alive) return a.alive ? -1 : 1;
    if ((a.playerId === me.id) !== (b.playerId === me.id)) {
      return a.playerId === me.id ? 1 : -1;
    }
    return seatOf(a.playerId) - seatOf(b.playerId);
  });

  return (
    <ul className="space-y-1.5">
      {sorted.map((m) => {
        const player = players.find((p) => p.id === m.playerId);
        const roleDef = ROLES[m.role];
        const isSelf = m.playerId === me.id;
        const seat = seatOf(m.playerId);
        const chosenName =
          showTargets && m.alive && m.targetId
            ? players.find((p) => p.id === m.targetId)?.name ?? null
            : null;

        return (
          <li
            key={m.playerId}
            className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 border ${
              !m.alive
                ? 'bg-black/35 border-[#7a3a3d]/30 opacity-60'
                : nightMode
                  ? m.confirmed && showTargets
                    ? 'bg-[#401216]/75 border-[#b84b52]/65'
                    : 'bg-black/50 border-[#a13d42]/35'
                  : isSelf
                    ? 'bg-black/30 border-[#c9a35b]/30'
                    : 'bg-black/45 border-[#c4565c]/45'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <CharacterSprite
                avatarId={player?.avatarId ?? 0}
                pose={m.alive ? 'idle' : 'tombstone'}
                size={26}
                dimmed={nightMode}
                className="shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#fce8e9] flex items-center gap-1 truncate">
                  {seat > 0 && (
                    <span className="font-mono text-[10px] text-[#d9a2a5]/75">{seat}.</span>
                  )}
                  <span className={!m.alive ? 'line-through text-[#c9a7a9]' : 'truncate'}>
                    {m.playerName}
                  </span>
                  {isSelf && (
                    <span className="text-[10px] font-normal text-[#ebd29b]/90 shrink-0">
                      (Tu)
                    </span>
                  )}
                  {!m.alive && (
                    <span className="text-[9.5px] uppercase tracking-wider text-[#cfa1a3]/80 shrink-0">
                      · căzut
                    </span>
                  )}
                </div>
                {showTargets && m.alive && (
                  <div className="text-[10px] text-[#e6b5b7]/90 truncate">
                    Țintă: <strong className="text-[#fff0f0]">{chosenName ?? '...'}</strong>
                    {m.confirmed ? ' ✓' : ''}
                  </div>
                )}
              </div>
            </div>

            <span
              className={`shrink-0 inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg border ${
                !m.alive
                  ? 'bg-black/35 border-[#7a3a3d]/35 text-[#caa6a8]'
                  : 'bg-[#5c161b]/85 border-[#cf6167]/55 text-[#fde8e8]'
              }`}
            >
              <span>{roleDef.icon}</span>
              <span>{roleDef.name}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

interface MafiaTeamCardProps {
  view: ClientGameView;
  hidden: boolean;
  onToggleHidden: () => void;
  className?: string;
}

/**
 * Private collapsible panel shown ONLY to Mafia members during pre-night,
 * morning, and day phases so teammates and exact roles are always one glance away,
 * with a quick hide toggle for face-to-face IRL privacy.
 */
export function MafiaTeamCard({
  view,
  hidden,
  onToggleHidden,
  className = '',
}: MafiaTeamCardProps) {
  const { me } = view;
  const teammates = me.mafiaTeam.filter((m) => m.playerId !== me.id);
  if (teammates.length === 0) return null;

  const aliveCount = me.mafiaTeam.filter((m) => m.alive).length;

  return (
    <MedievalCard variant="crimson" className={`p-3.5 space-y-2.5 text-left ${className}`}>
      <button
        type="button"
        onClick={onToggleHidden}
        className="w-full flex items-center justify-between gap-2 text-left"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Users className="w-4 h-4 text-[#f0a5a8] shrink-0" />
          <span className="font-display text-[11px] font-bold uppercase tracking-[0.16em] text-[#fce0e2] truncate">
            Frăția Mafiei · {aliveCount}/{me.mafiaTeam.length} în viață
          </span>
        </div>
        <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-display font-bold px-2 py-1 rounded-lg bg-black/40 border border-[#d46a6f]/45 text-[#f7c8ca] hover:border-[#f0a5a8] transition">
          {hidden ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
          {hidden ? 'Arată' : 'Ascunde'}
        </span>
      </button>

      {!hidden && (
        <div className="space-y-1.5 animate-card">
          <div className="text-[10px] text-[#e8b8ba]/85 italic font-serif-medieval">
            Vizibil doar pentru tine (apasă „Ascunde” dacă stă cineva lângă tine).
          </div>
          <MafiaTeamList view={view} />
        </div>
      )}
    </MedievalCard>
  );
}
