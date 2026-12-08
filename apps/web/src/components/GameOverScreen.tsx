import { useState } from 'react';
import { ChevronDown, ChevronUp, LogOut, RotateCcw, ScrollText, Trophy } from 'lucide-react';
import { ROLES, type ClientGameView } from '@nocturn/engine';
import { emitAck } from '../lib/socket';
import { factionBadgeClasses } from '../lib/ui';
import {
  AlpineBackdrop,
  MedievalCard,
  MedievalDivider,
  ParchmentScroll,
  WaxSeal,
} from './MedievalChrome';
import { CharacterSprite } from './TownAssets';
import { TownSquare } from './TownSquare';

interface Props {
  view: ClientGameView;
  onLeave: () => void;
}

export function GameOverScreen({ view, onLeave }: Props) {
  const { winResult, players, finalRoles, timeline, me } = view;
  const [showTimeline, setShowTimeline] = useState(true);
  const [selectedWillId, setSelectedWillId] = useState<string | null>(null);

  if (!winResult) return null;

  const isAborted = winResult.winner === 'draw' && winResult.headlineRo === 'Meci oprit';
  const isJesterWin = winResult.winner === 'jester';
  const iWon =
    winResult.winningPlayerIds.includes(me.id) ||
    winResult.extraWinners.some((e) => e.playerId === me.id);

  const bannerVariant =
    winResult.winner === 'town'
      ? 'emerald'
      : winResult.winner === 'mafia'
        ? 'crimson'
        : winResult.winner === 'jester' || winResult.winner === 'executioner'
          ? 'amethyst'
          : isAborted
            ? 'stone'
            : 'hearth';

  const sealTone =
    winResult.winner === 'town'
      ? 'emerald'
      : winResult.winner === 'mafia'
        ? 'crimson'
        : winResult.winner === 'jester' || winResult.winner === 'executioner'
          ? 'amethyst'
          : isAborted
            ? 'slate'
            : 'gold';

  return (
    <div className="relative min-h-dvh px-4 pt-6 pb-28">
      <AlpineBackdrop scene={isJesterWin ? 'jester' : 'dusk'} />

      <div className="relative z-10 max-w-6xl mx-auto space-y-5 animate-card">
        {/* Royal Decree Victory Banner */}
        <MedievalCard
          variant={bannerVariant}
          className={`p-6 text-center space-y-3 max-w-2xl mx-auto ${
            winResult.winner === 'serial_killer' ? 'border-[#74a7d6]/65' : ''
          }`}
        >
          <WaxSeal
            tone={sealTone}
            glyph={isAborted ? '!' : winResult.winner === 'jester' ? '✦' : '♛'}
            size={46}
            className="mx-auto"
          />

          <div className="flex items-center justify-center gap-2 font-display text-[11px] uppercase tracking-[0.28em] font-bold text-[#f2d99d]">
            {isAborted ? (
              <LogOut className="w-3.5 h-3.5 text-[#cfc3ac]" />
            ) : (
              <Trophy className="w-3.5 h-3.5 text-[#f2d080]" />
            )}
            <span>
              {isAborted ? 'Cronica întreruptă' : iWon ? 'Victorie Glorioasă' : 'Sfârșitul Cronicii'}
            </span>
          </div>

          <h1 className="font-crest text-2xl sm:text-3xl font-bold text-brass-glow leading-tight">
            {winResult.headlineRo}
          </h1>

          <MedievalDivider />

          <p className="font-serif-medieval italic text-base text-[#e6dac2] max-w-md mx-auto">
            {winResult.reasonRo}
          </p>

          {winResult.extraWinners.length > 0 && (
            <div className="pt-1 flex flex-wrap justify-center gap-1.5">
              {winResult.extraWinners.map((ew) => (
                <span
                  key={ew.playerId}
                  className="text-xs font-display font-semibold px-3 py-1 rounded-full bg-[#4a236b]/65 border border-[#c698ed]/55 text-[#f3e8ff]"
                >
                  🪓 + {ew.playerName} — {ew.labelRo}
                </span>
              ))}
            </div>
          )}
        </MedievalCard>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: Celebrating Town Square with every true role unveiled! */}
          <div className="lg:col-span-7 lg:sticky lg:top-6">
            <TownSquare
              view={view}
              mood="victory"
              onSelectDead={(p) => setSelectedWillId(p.id)}
              onSelectAlive={(p) => setSelectedWillId(p.id)}
            />
          </div>

          {/* RIGHT: All Roles + Night-by-Night Chronicle */}
          <div className="lg:col-span-5 max-w-lg w-full mx-auto lg:max-w-none space-y-4">
            <MedievalCard variant="hearth" className="p-4 space-y-3">
              <h2 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#f2d99d]">
                ✦ Toate Rolurile (apasă pt Will)
              </h2>
              <div className="space-y-1.5">
                {players.map((p) => {
                  const info = finalRoles?.[p.id];
                  const role = info?.role ?? p.revealedRole;
                  const orig = info?.originalRole;
                  const promoted = orig && role && orig !== role;
                  const won =
                    winResult.winningPlayerIds.includes(p.id) ||
                    winResult.extraWinners.some((e) => e.playerId === p.id);
                  const expanded = selectedWillId === p.id;

                  return (
                    <div key={p.id} className="space-y-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedWillId(expanded ? null : p.id)}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition ${
                          won
                            ? 'bg-[#c9a35b]/14 border-[#e0be72]/50 hover:border-[#f2d99d]'
                            : 'bg-[#0e1016]/65 border-[#c9a35b]/18 hover:border-[#c9a35b]/45'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <CharacterSprite
                            avatarId={p.avatarId}
                            pose={p.alive ? (won ? 'celebrate' : 'idle') : 'tombstone'}
                            size={32}
                            className="shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#f5ebda] flex items-center gap-1.5">
                              <span className={!p.alive ? 'line-through opacity-70' : ''}>
                                {p.name}
                              </span>
                              {won && <span title="Câștigător">🏆</span>}
                            </div>
                            {promoted && (
                              <div className="text-[10px] text-[#e6c88a]">
                                Start: {ROLES[orig].name} → {ROLES[role].name}
                              </div>
                            )}
                          </div>
                        </div>
                        {role && (
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-lg border shrink-0 ${factionBadgeClasses(ROLES[role].faction)}`}
                          >
                            {ROLES[role].icon} {ROLES[role].name}
                          </span>
                        )}
                      </button>
                      {expanded && info && (
                        <div className="animate-card pt-0.5 pb-1">
                          <ParchmentScroll
                            title={`Testament — ${p.name}`}
                            ruled
                            className="p-3.5"
                          >
                            <pre className="font-will text-[17px] leading-[26px] whitespace-pre-wrap break-words text-[#271c11]">
                              {info.lastWill.trim() || 'Nu a scris testament.'}
                            </pre>
                          </ParchmentScroll>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </MedievalCard>

            {timeline && timeline.length > 0 && (
              <MedievalCard variant="stone" className="p-4 space-y-3">
                <button
                  type="button"
                  onClick={() => setShowTimeline((s) => !s)}
                  className="w-full flex items-center justify-between font-display text-xs font-bold uppercase tracking-[0.18em] text-[#ecd5a0]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <ScrollText className="w-4 h-4 text-[#d5b26b]" />
                    Cronica Nopților ({timeline.length} faze)
                  </span>
                  {showTimeline ? (
                    <ChevronUp className="w-4 h-4 text-[#d5b26b]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#d5b26b]" />
                  )}
                </button>

                {showTimeline && (
                  <div className="space-y-2.5 pt-1">
                    {timeline.map((entry, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-[#0d1017]/75 border border-[#c9a35b]/22 p-3 space-y-1.5"
                      >
                        <div className="font-display text-[11px] font-bold uppercase tracking-[0.16em] text-[#e6c47a] border-b border-[#c9a35b]/15 pb-1">
                          {entry.phase === 'night'
                            ? `🌙 Noaptea ${entry.number}`
                            : `☀️ Ziua ${entry.number}`}
                        </div>
                        <ul className="space-y-1 font-serif-medieval text-[15px] text-[#ded2ba]">
                          {entry.eventsRo.map((ev, j) => (
                            <li key={j} className="leading-snug">
                              • {ev}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </MedievalCard>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="fixed bottom-0 inset-x-0 z-20 dock-medieval px-4 py-3 pb-safe">
        <div className="max-w-lg mx-auto flex gap-2.5">
          <button
            type="button"
            onClick={onLeave}
            className="btn-medieval-stone px-4 py-3.5 rounded-2xl text-sm font-display font-semibold inline-flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" />
            Ieși
          </button>
          {me.isHost ? (
            <button
              type="button"
              onClick={() => void emitAck('host:play_again')}
              className="btn-medieval-primary flex-1 py-3.5 rounded-2xl font-display font-bold tracking-wider text-sm sm:text-base inline-flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Joacă din nou
            </button>
          ) : (
            <div className="flex-1 py-3.5 rounded-2xl panel-medieval text-center font-serif-medieval italic text-sm text-[#d9ccb2] flex items-center justify-center">
              Așteptăm hostul pentru revanșă...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
