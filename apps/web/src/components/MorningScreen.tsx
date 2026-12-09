import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Eye,
  Plus,
  Skull,
  Sun,
  VolumeX,
} from 'lucide-react';
import { ROLES, type ClientGameView } from '@nocturn/engine';
import { audioEngine } from '../lib/audio';
import { emitAck } from '../lib/socket';
import { factionBadgeClasses } from '../lib/ui';
import { DeathBloodEdgeRim, DeathBloodOverlay } from './DeathBloodOverlay';
import {
  AlpineBackdrop,
  MedievalCard,
  MedievalDivider,
  ParchmentScroll,
  WaxSeal,
} from './MedievalChrome';
import { MafiaTeamCard } from './MafiaTeamCard';
import { CharacterSprite } from './TownAssets';
import { TownSquare } from './TownSquare';

interface Props {
  view: ClientGameView;
  onAppendWill: (line: string) => void;
  mafiaTeamHidden: boolean;
  onToggleMafiaTeam: () => void;
}

export function MorningScreen({
  view,
  onAppendWill,
  mafiaTeamHidden,
  onToggleMafiaTeam,
}: Props) {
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
  const [showBloodOverlay, setShowBloodOverlay] = useState(false);
  const seenDeathKeyRef = useRef<string | null>(null);

  const tonightMsgs = me.nightLog.filter((m) => m.night === nightNumber);
  const currentDeath = morningDeaths[morningRevealIndex] ?? null;
  const currentVictimPlayer = currentDeath
    ? players.find((p) => p.id === currentDeath.playerId)
    : null;
  const hasMoreDeaths = morningRevealIndex + 1 < morningDeaths.length;
  const myDeathEntry = morningDeaths.find((d) => d.playerId === me.id) ?? null;
  const isMyDeathRevealedNow = currentDeath?.playerId === me.id;
  const myDeathAlreadyRevealed =
    myDeathEntry !== null &&
    morningDeaths.findIndex((d) => d.playerId === me.id) <= morningRevealIndex;

  useEffect(() => {
    if (!isMyDeathRevealedNow || !myDeathEntry) return;
    const key = `${view.roomCode}:${nightNumber}:${me.id}`;
    if (seenDeathKeyRef.current === key) return;
    seenDeathKeyRef.current = key;
    setShowBloodOverlay(true);
    if (view.settings.vibrateOnWake) {
      audioEngine.vibrateDeath();
    }
  }, [isMyDeathRevealedNow, myDeathEntry, view.roomCode, nightNumber, me.id, view.settings.vibrateOnWake]);

  const handleAddTag = (tag: string) => {
    onAppendWill(tag);
    setAddedTags((prev) => new Set(prev).add(tag));
  };

  return (
    <div className="relative min-h-dvh px-4 pt-5 pb-28">
      <AlpineBackdrop scene="day" />

      {showBloodOverlay && myDeathEntry && (
        <DeathBloodOverlay
          nightNumber={nightNumber}
          role={myDeathEntry.role}
          causesRo={myDeathEntry.causesRo}
          onDismiss={() => setShowBloodOverlay(false)}
        />
      )}
      {!showBloodOverlay && myDeathAlreadyRevealed && <DeathBloodEdgeRim />}

      <div className="relative z-10 max-w-6xl mx-auto space-y-4">
        {/* Header — px-16 on mobile keeps floating [🔊][🚪] buttons clear */}
        <div className="text-center space-y-1 px-16 sm:px-0">
          <div className="inline-flex items-center gap-1.5 font-display text-[11px] uppercase tracking-[0.26em] text-[#ecd299] font-semibold drop-shadow">
            <Sun className="w-3.5 h-3.5 text-[#f2d080]" />
            Zorii · Ziua {dayNumber}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-brass-glow">
            Satul iese din case
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: Animated Dawn Town Square */}
          <div className="lg:col-span-7 lg:sticky lg:top-6">
            <TownSquare
              view={view}
              mood="dawn"
              spotlightPlayerId={currentDeath?.playerId ?? null}
            />
          </div>

          {/* RIGHT: Private Night Result + Death Reveal Parchment */}
          <div className="lg:col-span-5 max-w-lg w-full mx-auto lg:max-w-none space-y-4">
            {/* Persistent reminder for the player eliminated tonight */}
            {myDeathAlreadyRevealed && myDeathEntry && (
              <MedievalCard
                variant="crimson"
                filigree={false}
                className="px-4 py-3 flex items-center gap-3 animate-card border-[#cf555b]/65"
              >
                <Skull className="w-5 h-5 text-[#f4a8ac] shrink-0" />
                <div className="text-xs text-[#fde6e7]">
                  <strong className="font-display uppercase tracking-wider">
                    Ai fost eliminat în Noaptea {nightNumber}.
                  </strong>{' '}
                  Păstrează liniștea până la finalul meciului.
                </div>
              </MedievalCard>
            )}

            {/* Blackmailed Alert */}
            {me.alive && me.blackmailedToday && (
              <MedievalCard variant="crimson" className="p-4 flex items-start gap-3 animate-card">
                <WaxSeal tone="crimson" glyph="✕" size={38} className="mt-0.5" />
                <div className="min-w-0">
                  <div className="font-display font-bold text-[#fde4e4] tracking-wider flex items-center gap-1.5 text-sm">
                    <VolumeX className="w-4 h-4 text-[#f0a5a8]" />
                    AI FOST ȘANTAJAT!
                  </div>
                  <p className="font-serif-medieval text-sm text-[#f4d7d8] mt-1 leading-snug">
                    Nu ai voie să vorbești și să mimezi cuvinte astăzi (votezi normal). Pe scaunul
                    acuzaților poți rosti doar: <strong>„Sunt șantajat.”</strong>
                  </p>
                </div>
              </MedievalCard>
            )}

            {/* Private Night Results Card */}
            {tonightMsgs.length > 0 && (
              <MedievalCard variant="hearth" className="p-4 space-y-3">
                <button
                  type="button"
                  onClick={() => setRevealPrivate((s) => !s)}
                  className="w-full flex items-center justify-between text-left gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Eye className="w-4 h-4 text-[#e6c47a] shrink-0" />
                    <span className="font-display text-[11px] font-bold uppercase tracking-[0.16em] text-[#f2dfb5] truncate">
                      Scrisoarea ta secretă (N{nightNumber}) · {tonightMsgs.length}
                    </span>
                  </div>
                  <span className="shrink-0 text-[11px] font-display font-bold px-2.5 py-1 rounded-lg bg-[#c9a35b]/15 text-[#f2d99d] border border-[#c9a35b]/40">
                    {revealPrivate ? 'Ascunde' : 'Desigilează'}
                  </span>
                </button>

                {revealPrivate && (
                  <div className="space-y-2 pt-1 animate-card">
                    {tonightMsgs.map((msg, i) => {
                      const tone =
                        msg.kind === 'danger'
                          ? 'bg-[#361215]/85 border-[#c45b61]/50 text-[#fce5e5]'
                          : msg.kind === 'success'
                            ? 'bg-[#122e24]/85 border-[#59b08a]/45 text-[#dcf5e9]'
                            : msg.kind === 'promotion'
                              ? 'bg-[#2a173d]/85 border-[#b37fe0]/50 text-[#f1e5fc]'
                              : msg.kind === 'warning'
                                ? 'bg-[#302310]/85 border-[#d5b26b]/50 text-[#faefd5]'
                                : 'bg-[#12161f]/85 border-[#c9a35b]/25 text-[#ede2cc]';
                      const tagAdded = msg.quickTag ? addedTags.has(msg.quickTag) : false;

                      return (
                        <div key={i} className={`rounded-xl border p-3 text-xs space-y-1.5 ${tone}`}>
                          <div className="font-display font-bold tracking-wide flex items-center gap-1.5">
                            {msg.kind === 'danger' && <AlertTriangle className="w-3.5 h-3.5" />}
                            {msg.titleRo}
                          </div>
                          <div className="font-serif-medieval text-[15px] leading-snug opacity-95">
                            {msg.bodyRo}
                          </div>
                          {msg.quickTag && me.alive && (
                            <button
                              type="button"
                              disabled={tagAdded}
                              onClick={() => handleAddTag(msg.quickTag!)}
                              className="inline-flex items-center gap-1 mt-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-black/35 border border-[#c9a35b]/35 hover:border-[#e8cc8c] disabled:opacity-50 transition"
                            >
                              <Plus className="w-3 h-3" />
                              {tagAdded ? 'Înscris în Will ✓' : 'Înscrie în Last Will'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </MedievalCard>
            )}

            {/* Public Morning Deaths / Peaceful Night */}
            {morningNoDeaths ? (
              <MedievalCard variant="emerald" className="p-7 text-center space-y-3 animate-card">
                <div className="flex justify-center">
                  <WaxSeal tone="emerald" glyph="☀" size={50} />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#d5f5e6]">
                  Nimeni nu a pierit!
                </h3>
                <MedievalDivider label="Zori Liniștiți" />
                <p className="font-serif-medieval italic text-base text-[#cde2d7]">
                  Toți sătenii au ieșit teferi din casele lor în dimineața Zilei {dayNumber}.
                </p>
              </MedievalCard>
            ) : (
              currentDeath && (
                <section key={currentDeath.playerId} className="space-y-4 animate-card">
                  {morningDeaths.length > 1 && (
                    <div className="text-center font-display text-[11px] uppercase tracking-[0.22em] text-[#f2d99d] drop-shadow">
                      ✦ Căzut {morningRevealIndex + 1} din {morningDeaths.length} ✦
                    </div>
                  )}

                  <MedievalCard variant="crimson" className="p-5 text-center space-y-3">
                    <WaxSeal
                      tone="crimson"
                      glyph="†"
                      size={38}
                      className="absolute -top-3 -right-2.5 rotate-12"
                    />
                    <div className="flex justify-center pt-1">
                      <CharacterSprite
                        avatarId={currentVictimPlayer?.avatarId ?? 0}
                        pose="fallen"
                        size={74}
                      />
                    </div>
                    <div>
                      <div className="font-display text-[10px] uppercase tracking-[0.25em] text-[#ebb4b6]/90">
                        Anunț Funerar
                      </div>
                      <h3 className="font-display text-2xl font-extrabold text-[#faf1e0] mt-0.5">
                        {currentDeath.playerName}
                      </h3>
                      <div className="font-serif-medieval italic text-sm text-[#f3bfc1] mt-1">
                        {currentDeath.causesRo.join(' · ')}
                      </div>
                    </div>
                    <MedievalDivider />
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 text-sm font-display font-bold px-4 py-1.5 rounded-full border ${factionBadgeClasses(ROLES[currentDeath.role].faction)}`}
                      >
                        <span>{ROLES[currentDeath.role].icon}</span>
                        <span>Rol: {ROLES[currentDeath.role].name}</span>
                      </span>
                    </div>
                  </MedievalCard>

                  <ParchmentScroll
                    title={`Last Will — ${currentDeath.playerName}`}
                    ruled
                    sealTone="gold"
                    sealGlyph="✦"
                  >
                    <pre className="font-will text-[19px] leading-[28px] whitespace-pre-wrap break-words text-[#271c11] min-h-[3.5rem]">
                      {currentDeath.lastWill || 'Nu a lăsat niciun testament.'}
                    </pre>
                  </ParchmentScroll>

                  {currentDeath.deathNotes.map((dn, idx) => (
                    <MedievalCard key={idx} variant="crimson" className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 border-b border-[#d46a6f]/25 pb-1.5">
                        <div className="text-[11px] font-display font-bold uppercase tracking-[0.2em] text-[#f2a8ac] flex items-center gap-1.5">
                          <span>🩸</span>
                          <span>{dn.fromLabelRo}</span>
                        </div>
                        <WaxSeal tone="crimson" glyph="§" size={26} />
                      </div>
                      <p className="font-will italic text-lg text-[#fceaea] whitespace-pre-wrap break-words pt-1">
                        „{dn.text}”
                      </p>
                    </MedievalCard>
                  ))}
                </section>
              )
            )}

            <div className="pt-1">
              {me.isHost ? (
                <button
                  type="button"
                  onClick={() => void emitAck('game:advance_morning')}
                  className="btn-medieval-primary w-full py-4 rounded-2xl font-display font-bold tracking-wider text-sm sm:text-base flex items-center justify-center gap-2"
                >
                  {hasMoreDeaths
                    ? `Următoarea victimă (${morningRevealIndex + 2}/${morningDeaths.length})`
                    : `Începe adunarea (Ziua ${dayNumber})`}
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <div className="panel-medieval rounded-2xl text-center font-serif-medieval italic text-sm text-[#d9ccb2] py-3 px-4">
                  Hostul continuă după ce toată lumea citește testamentul...
                </div>
              )}
            </div>

            <MafiaTeamCard
              view={view}
              hidden={mafiaTeamHidden}
              onToggleHidden={onToggleMafiaTeam}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
