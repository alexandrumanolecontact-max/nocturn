import { useState } from 'react';
import { ChevronDown, ChevronUp, LogOut, RotateCcw, ScrollText, Trophy } from 'lucide-react';
import { ROLES, type ClientGameView } from '@nocturn/engine';
import { emitAck } from '../lib/socket';
import { factionBadgeClasses } from '../lib/ui';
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

  const bannerTone =
    winResult.winner === 'town'
      ? 'border-emerald-400/70 bg-emerald-950/45 shadow-[0_0_55px_rgba(16,185,129,0.28)]'
      : winResult.winner === 'mafia'
        ? 'border-red-500/80 bg-red-950/55 shadow-[0_0_55px_rgba(220,38,38,0.35)]'
        : winResult.winner === 'jester' || winResult.winner === 'executioner'
          ? 'border-purple-400/80 bg-purple-950/60 shadow-[0_0_65px_rgba(168,85,247,0.45)]'
          : winResult.winner === 'serial_killer'
            ? 'border-blue-400/70 bg-blue-950/50 shadow-[0_0_55px_rgba(59,130,246,0.3)]'
            : 'border-amber-400/60 bg-stone-900/70';

  return (
    <div className={`min-h-dvh px-4 pt-6 pb-28 ${isJesterWin ? 'bg-jester' : 'bg-noir'}`}>
      <div className="max-w-6xl mx-auto space-y-5 animate-card">
        {/* Victory Banner */}
        <section className={`rounded-3xl p-6 text-center space-y-2.5 border-2 max-w-2xl mx-auto ${bannerTone}`}>
          {isAborted ? (
            <LogOut className="w-8 h-8 mx-auto text-stone-300" />
          ) : (
            <Trophy className="w-9 h-9 mx-auto text-amber-300" />
          )}
          <div className="text-[11px] uppercase tracking-[0.28em] font-bold text-amber-300">
            {isAborted ? 'Joc întrerupt' : iWon ? '✨ AI CÂȘTIGAT! ✨' : 'Sfârșitul Meciului'}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight">
            {winResult.headlineRo}
          </h1>
          <p className="text-sm text-stone-200/90 max-w-md mx-auto">{winResult.reasonRo}</p>

          {winResult.extraWinners.length > 0 && (
            <div className="pt-1 flex flex-wrap justify-center gap-1.5">
              {winResult.extraWinners.map((ew) => (
                <span
                  key={ew.playerId}
                  className="text-xs font-semibold px-3 py-1 rounded-full bg-purple-500/25 border border-purple-400/50 text-purple-100"
                >
                  🪓 + {ew.playerName} — {ew.labelRo}
                </span>
              ))}
            </div>
          )}
        </section>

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

          {/* RIGHT: All Roles + Night-by-Night Timeline */}
          <div className="lg:col-span-5 max-w-lg w-full mx-auto lg:max-w-none space-y-4">
            <section className="card-noir rounded-3xl p-4 space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-widest text-amber-300">
                Toate Rolurile (apasă pt Last Will)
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
                            ? 'bg-amber-500/10 border-amber-400/40'
                            : 'bg-black/35 border-stone-800'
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
                            <div className="text-sm font-semibold text-stone-100 flex items-center gap-1.5">
                              <span className={!p.alive ? 'line-through opacity-70' : ''}>
                                {p.name}
                              </span>
                              {won && <span title="Câștigător">🏆</span>}
                            </div>
                            {promoted && (
                              <div className="text-[10px] text-amber-300/80">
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
                        <div className="parchment rounded-xl p-3.5 text-sm animate-card">
                          <pre className="font-will text-base whitespace-pre-wrap break-words">
                            {info.lastWill.trim() || 'Nu a scris testament.'}
                          </pre>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {timeline && timeline.length > 0 && (
              <section className="card-noir rounded-3xl p-4 space-y-3">
                <button
                  type="button"
                  onClick={() => setShowTimeline((s) => !s)}
                  className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-widest text-stone-200"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <ScrollText className="w-4 h-4 text-amber-400" />
                    Timeline complet ({timeline.length} faze)
                  </span>
                  {showTimeline ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {showTimeline && (
                  <div className="space-y-3 pt-1">
                    {timeline.map((entry, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl bg-black/40 border border-stone-800/90 p-3 space-y-1.5"
                      >
                        <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                          {entry.phase === 'night' ? `🌙 Noaptea ${entry.number}` : `☀️ Ziua ${entry.number}`}
                        </div>
                        <ul className="space-y-1 text-xs text-stone-300">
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
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="fixed bottom-0 inset-x-0 z-20 bg-gradient-to-t from-[#080a0f] via-[#080a0f]/95 to-transparent px-4 pt-6 pb-safe">
        <div className="max-w-lg mx-auto flex gap-2.5">
          <button
            type="button"
            onClick={onLeave}
            className="px-4 py-4 rounded-2xl bg-stone-900 border border-stone-700 text-stone-300 text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" />
            Ieși
          </button>
          {me.isHost ? (
            <button
              type="button"
              onClick={() => void emitAck('host:play_again')}
              className="flex-1 py-4 rounded-2xl font-display font-bold tracking-wider text-base bg-gradient-to-r from-red-800 via-red-700 to-amber-700 text-amber-50 border border-amber-400/50 shadow-xl inline-flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <RotateCcw className="w-5 h-5" />
              Joacă din nou
            </button>
          ) : (
            <div className="flex-1 py-4 rounded-2xl card-noir text-center text-xs text-stone-300 flex items-center justify-center">
              Așteptăm hostul pentru revanșă...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
