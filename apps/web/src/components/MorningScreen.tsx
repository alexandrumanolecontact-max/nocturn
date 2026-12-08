import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Eye,
  Plus,
  Sun,
  VolumeX,
} from 'lucide-react';
import { ROLES, type ClientGameView } from '@nocturn/engine';
import { emitAck } from '../lib/socket';
import { factionBadgeClasses } from '../lib/ui';
import { CharacterSprite } from './TownAssets';
import { TownSquare } from './TownSquare';

interface Props {
  view: ClientGameView;
  onAppendWill: (line: string) => void;
}

export function MorningScreen({ view, onAppendWill }: Props) {
  const {
    me,
    players,
    dayNumber,
    nightNumber,
    morningDeaths,
    morningRevealIndex,
    morningNoDeaths,
  } = view;
  const [revealPrivate, setRevealPrivate] = useState(false);
  const [addedTags, setAddedTags] = useState<Set<string>>(() => new Set());

  const tonightMsgs = me.nightLog.filter((m) => m.night === nightNumber);
  const currentDeath = morningDeaths[morningRevealIndex] ?? null;
  const currentVictimPlayer = currentDeath
    ? players.find((p) => p.id === currentDeath.playerId)
    : null;
  const hasMoreDeaths = morningRevealIndex + 1 < morningDeaths.length;

  const handleAddTag = (tag: string) => {
    onAppendWill(tag);
    setAddedTags((prev) => new Set(prev).add(tag));
  };

  return (
    <div className="min-h-dvh bg-morning px-4 pt-5 pb-28">
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Header */}
        <div className="text-center space-y-0.5 px-16 sm:px-0">
          <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.25em] text-amber-400 font-semibold">
            <Sun className="w-4 h-4" />
            Dimineața · Ziua {dayNumber}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-amber-50">
            Orașul iese din case
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: Animated Dawn Town Square (alive walk OUT, dead lie fallen outside with spotlight!) */}
          <div className="lg:col-span-7 lg:sticky lg:top-6">
            <TownSquare
              view={view}
              mood="dawn"
              spotlightPlayerId={currentDeath?.playerId ?? null}
            />
          </div>

          {/* RIGHT: Private Night Result + Death Reveal Parchment */}
          <div className="lg:col-span-5 max-w-lg w-full mx-auto lg:max-w-none space-y-4">
            {/* Blackmailed Red Alert */}
            {me.alive && me.blackmailedToday && (
              <div className="rounded-2xl bg-gradient-to-br from-red-900/90 to-red-950 border-2 border-red-500 p-4 shadow-[0_0_35px_rgba(220,38,38,0.45)] flex items-start gap-3 animate-card">
                <VolumeX className="w-7 h-7 text-red-200 shrink-0 mt-0.5" />
                <div>
                  <div className="font-display font-bold text-red-100 tracking-wide">
                    AI FOST ȘANTAJAT!
                  </div>
                  <p className="text-xs text-red-100/90 mt-1 leading-relaxed">
                    Nu ai voie să vorbești și să mimezi cuvinte astăzi (votezi normal). Pe scaunul acuzaților poți spune doar: <strong>„Sunt șantajat.”</strong>
                  </p>
                </div>
              </div>
            )}

            {/* Private Night Results Card */}
            {tonightMsgs.length > 0 && (
              <section className="card-noir rounded-2xl p-4 border-amber-500/35 space-y-3">
                <button
                  type="button"
                  onClick={() => setRevealPrivate((s) => !s)}
                  className="w-full flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
                      Rezultatul tău privat (N{nightNumber}) — {tonightMsgs.length}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    {revealPrivate ? 'Ascunde' : 'Arată'}
                  </span>
                </button>

                {revealPrivate && (
                  <div className="space-y-2 pt-1 animate-card">
                    {tonightMsgs.map((msg, i) => {
                      const tone =
                        msg.kind === 'danger'
                          ? 'bg-red-950/60 border-red-500/45 text-red-100'
                          : msg.kind === 'success'
                            ? 'bg-emerald-950/60 border-emerald-500/45 text-emerald-100'
                            : msg.kind === 'promotion'
                              ? 'bg-purple-950/60 border-purple-500/45 text-purple-100'
                              : msg.kind === 'warning'
                                ? 'bg-amber-950/60 border-amber-500/45 text-amber-100'
                                : 'bg-stone-900/80 border-stone-700 text-stone-100';
                      const tagAdded = msg.quickTag ? addedTags.has(msg.quickTag) : false;

                      return (
                        <div key={i} className={`rounded-xl border p-3 text-xs space-y-1.5 ${tone}`}>
                          <div className="font-bold flex items-center gap-1.5">
                            {msg.kind === 'danger' && <AlertTriangle className="w-3.5 h-3.5" />}
                            {msg.titleRo}
                          </div>
                          <div className="leading-relaxed opacity-95">{msg.bodyRo}</div>
                          {msg.quickTag && me.alive && (
                            <button
                              type="button"
                              disabled={tagAdded}
                              onClick={() => handleAddTag(msg.quickTag!)}
                              className="inline-flex items-center gap-1 mt-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-black/35 border border-white/20 hover:bg-black/50 disabled:opacity-50"
                            >
                              <Plus className="w-3 h-3" />
                              {tagAdded ? 'Adăugat în Will ✓' : 'Adaugă în Last Will'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* Public Morning Deaths / Peaceful Night */}
            {morningNoDeaths ? (
              <section className="card-noir rounded-3xl p-7 text-center space-y-3 border-emerald-500/35 animate-card">
                <div className="text-4xl">🌅</div>
                <h3 className="font-display text-2xl font-bold text-emerald-200">
                  Nimeni nu a murit!
                </h3>
                <p className="text-sm text-stone-300">
                  Toți sătenii au ieșit teferi din casele lor în dimineața Zilei {dayNumber}.
                </p>
              </section>
            ) : (
              currentDeath && (
                <section key={currentDeath.playerId} className="space-y-4 animate-card">
                  {morningDeaths.length > 1 && (
                    <div className="text-center text-xs text-amber-300/90 font-semibold">
                      Victima {morningRevealIndex + 1} din {morningDeaths.length}
                    </div>
                  )}

                  <div className="card-noir rounded-3xl p-5 border-red-500/45 shadow-[0_0_40px_rgba(185,28,28,0.2)] text-center space-y-2.5">
                    <div className="flex justify-center">
                      <CharacterSprite
                        avatarId={currentVictimPlayer?.avatarId ?? 0}
                        pose="fallen"
                        size={74}
                      />
                    </div>
                    <div>
                      <h3 className="font-display text-2xl font-extrabold text-stone-50">
                        {currentDeath.playerName}
                      </h3>
                      <div className="text-xs text-red-300 mt-1">
                        {currentDeath.causesRo.join(' · ')}
                      </div>
                    </div>
                    <div className="pt-1">
                      <span
                        className={`inline-flex items-center gap-1.5 text-sm font-bold px-4 py-1.5 rounded-full border ${factionBadgeClasses(ROLES[currentDeath.role].faction)}`}
                      >
                        <span>{ROLES[currentDeath.role].icon}</span>
                        <span>Rol: {ROLES[currentDeath.role].name}</span>
                      </span>
                    </div>
                  </div>

                  <div className="parchment rounded-2xl p-5 space-y-2 border border-amber-900/30">
                    <div className="font-display text-xs font-bold uppercase tracking-[0.2em] text-amber-950/80 border-b border-amber-900/20 pb-2">
                      📜 Last Will — {currentDeath.playerName}
                    </div>
                    <pre className="font-will text-lg leading-snug whitespace-pre-wrap break-words text-[#23190f] min-h-[3.2rem]">
                      {currentDeath.lastWill || 'Nu a lăsat niciun testament.'}
                    </pre>
                  </div>

                  {currentDeath.deathNotes.map((dn, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl bg-[#1d0f12] border border-red-600/50 p-4 space-y-1.5 shadow-lg"
                    >
                      <div className="text-[11px] font-display font-bold uppercase tracking-[0.2em] text-red-400 flex items-center gap-1.5">
                        <span>🩸</span>
                        <span>{dn.fromLabelRo}</span>
                      </div>
                      <p className="font-will italic text-lg text-red-50 whitespace-pre-wrap break-words">
                        „{dn.text}”
                      </p>
                    </div>
                  ))}
                </section>
              )
            )}

            <div className="pt-1">
              {me.isHost ? (
                <button
                  type="button"
                  onClick={() => void emitAck('game:advance_morning')}
                  className="w-full py-4 rounded-2xl font-display font-bold tracking-wider text-base bg-gradient-to-r from-amber-700 to-red-800 text-amber-50 border border-amber-400/50 shadow-xl flex items-center justify-center gap-2 active:scale-[0.98] transition"
                >
                  {hasMoreDeaths
                    ? `Următoarea victimă (${morningRevealIndex + 2}/${morningDeaths.length})`
                    : `Începe discuția (Ziua ${dayNumber})`}
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <div className="text-center text-xs text-stone-400 py-3">
                  Hostul continuă după ce toată lumea citește testamentul...
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
