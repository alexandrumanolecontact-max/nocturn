import { useState } from 'react';
import {
  ArrowRight,
  Crown,
  Gavel,
  Pause,
  Play,
  Scale,
  SkipForward,
  Skull,
  ThumbsDown,
  ThumbsUp,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ROLES,
  type ClientGameView,
  type PublicPlayerView,
  type TrialVoteChoice,
} from '@nocturn/engine';
import { emitAck } from '../lib/socket';
import { factionBadgeClasses, formatTimer, useCountdown } from '../lib/ui';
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
  mafiaTeamHidden: boolean;
  onToggleMafiaTeam: () => void;
}

export function DayScreen({ view, mafiaTeamHidden, onToggleMafiaTeam }: Props) {
  const {
    me,
    players,
    phase,
    dayNumber,
    nominationCounts,
    nominationVoters,
    votesNeededForTrial,
    trialsUsedToday,
    settings,
    trial,
  } = view;

  const seconds = useCountdown(
    view.phaseEndsAt,
    view.phaseRemainingMs,
    view.paused,
    view.serverNow,
  );

  const [inspectDead, setInspectDead] = useState<PublicPlayerView | null>(null);
  const [confirmMayor, setConfirmMayor] = useState(false);

  const alivePlayers = players.filter((p) => p.alive);
  const deadPlayers = players.filter((p) => !p.alive);
  const canMayorReveal =
    me.alive &&
    me.role === 'mayor' &&
    !me.mayorRevealed &&
    (phase === 'day_discussion' || phase === 'trial_defense' || phase === 'trial_vote');

  const handleNominatePlayer = (p: PublicPlayerView) => {
    if (
      phase !== 'day_discussion' ||
      !me.alive ||
      !p.alive ||
      p.id === me.id ||
      trialsUsedToday >= settings.maxTrialsPerDay
    ) {
      return;
    }
    const iNominated = me.myNomination === p.id;
    void emitAck('game:nominate', { targetId: iNominated ? null : p.id });
  };

  return (
    <div className="relative min-h-dvh px-4 pt-4 pb-28">
      <AlpineBackdrop scene="day" dimmer />

      <div className="relative z-10 max-w-6xl mx-auto space-y-4">
        {/* Top Phase Header — pr-22 preserves room for top-right floating [🔊][🚪] controls */}
        <header className="flex items-center justify-between gap-2 pr-22">
          <div className="min-w-0">
            <div className="font-display text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#ecd299] font-semibold">
              Ziua {dayNumber} · {alivePlayers.length} în viață
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-brass-glow leading-tight truncate">
              {phase === 'day_discussion' && 'Sfatul & Nominalizări'}
              {phase === 'trial_defense' && 'Scaunul Acuzaților'}
              {phase === 'trial_vote' && 'Judecata Satului'}
              {phase === 'trial_verdict' && 'Verdict Final'}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {me.isHost && phase !== 'trial_verdict' && (
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void emitAck('host:pause')}
                  className="btn-medieval-stone px-2.5 py-1.5 rounded-lg text-[11px] inline-flex items-center gap-1"
                >
                  {view.paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                  {view.paused ? 'Reia' : 'Pauză'}
                </button>
                <button
                  type="button"
                  onClick={() => void emitAck('host:skip')}
                  className="btn-medieval-stone px-2.5 py-1.5 rounded-lg text-[11px] inline-flex items-center gap-1"
                >
                  <SkipForward className="w-3 h-3" />
                  {phase === 'day_discussion' ? 'Skip → Noapte' : 'Skip'}
                </button>
              </div>
            )}
            {phase !== 'trial_verdict' && (
              <div
                className={`font-mono text-lg sm:text-2xl font-extrabold px-3.5 py-1 rounded-xl border shadow-lg ${
                  seconds <= 15 && !view.paused
                    ? 'bg-[#451317]/90 border-[#d6666b]/80 text-[#fde2e2] animate-pulse'
                    : 'panel-hearth text-[#f2d99d]'
                }`}
              >
                {view.paused ? 'PAUZĂ' : formatTimer(seconds)}
              </div>
            )}
          </div>
        </header>

        {/* Mobile host controls */}
        {me.isHost && phase !== 'trial_verdict' && (
          <div className="flex sm:hidden items-center gap-2 justify-end">
            <button
              type="button"
              onClick={() => void emitAck('host:pause')}
              className="btn-medieval-stone px-2.5 py-1.5 rounded-lg text-[11px] inline-flex items-center gap-1"
            >
              {view.paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
              {view.paused ? 'Reia' : 'Pauză'}
            </button>
            <button
              type="button"
              onClick={() => void emitAck('host:skip')}
              className="btn-medieval-stone px-2.5 py-1.5 rounded-lg text-[11px] inline-flex items-center gap-1"
            >
              <SkipForward className="w-3 h-3" />
              {phase === 'day_discussion' ? 'Skip ziua → Noapte' : 'Treci mai departe'}
            </button>
          </div>
        )}

        {/* Blackmailed Persistent Reminder */}
        {me.alive && me.blackmailedToday && (
          <MedievalCard variant="crimson" filigree={false} className="px-4 py-3 flex items-center gap-3">
            <VolumeX className="w-5 h-5 text-[#f2a8ac] shrink-0" />
            <div className="text-xs text-[#fce4e5]">
              <strong className="font-display uppercase tracking-wider">Șantajat — Taci!</strong> Nu
              vorbi, nu mima.
              {phase === 'trial_defense' && trial?.accusedId === me.id && (
                <span className="block mt-0.5 text-[#f5de9c] font-bold">
                  Poți rosti doar: „Sunt șantajat.”
                </span>
              )}
            </div>
          </MedievalCard>
        )}

        {/* Mayor Reveal Button */}
        {canMayorReveal && (
          <MedievalCard variant="hearth" className="p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <WaxSeal tone="gold" glyph="♛" size={34} />
              <div className="text-xs text-[#f6e8c8] min-w-0">
                <div className="font-display font-bold flex items-center gap-1.5 tracking-wide">
                  <Crown className="w-3.5 h-3.5 text-[#f2d080]" />
                  Decret de Primar
                </div>
                <div className="text-[11px] text-[#d9c8a4]">
                  Votul tău devine ×3, dar Doctorul nu te mai poate vindeca.
                </div>
              </div>
            </div>
            {!confirmMayor ? (
              <button
                type="button"
                onClick={() => setConfirmMayor(true)}
                className="btn-medieval-gold shrink-0 px-3.5 py-2 rounded-xl font-display text-xs font-bold tracking-wide"
              >
                Dezvăluie-te!
              </button>
            ) : (
              <div className="flex gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmMayor(false);
                    void emitAck('game:mayor_reveal');
                  }}
                  className="btn-medieval-gold px-3 py-2 rounded-xl font-display text-xs font-bold"
                >
                  Sigur!
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmMayor(false)}
                  className="btn-medieval-stone px-2.5 py-2 rounded-xl text-xs"
                >
                  Nu
                </button>
              </div>
            )}
          </MedievalCard>
        )}

        {/* MAIN 2-COLUMN RESPONSIVE STAGE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: Iconic Village Square */}
          <div className="lg:col-span-7 lg:sticky lg:top-5">
            <TownSquare
              view={view}
              mood="day"
              onSelectAlive={phase === 'day_discussion' ? handleNominatePlayer : undefined}
              onSelectDead={(deadP) => setInspectDead(deadP)}
            />
          </div>

          {/* RIGHT: Interactive Panel (Nominations / Defense / Trial Vote / Verdict) */}
          <div className="lg:col-span-5 max-w-lg w-full mx-auto lg:max-w-none space-y-4">
            {/* ── PHASE A: DAY DISCUSSION & NOMINATIONS ──────────────────────── */}
            {phase === 'day_discussion' && (
              <>
                <MedievalCard variant="stone" className="p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-display font-bold uppercase tracking-[0.14em] text-[#ecd5a0] flex items-center gap-1.5">
                      <Gavel className="w-4 h-4 text-[#d5b26b]" />
                      Registrul Acuzărilor ({votesNeededForTrial} voturi)
                    </span>
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-black/35 border border-[#c9a35b]/25 text-[#d9ccb2]">
                      {trialsUsedToday}/{settings.maxTrialsPerDay}
                    </span>
                  </div>

                  {trialsUsedToday >= settings.maxTrialsPerDay && (
                    <div className="text-xs font-serif-medieval italic text-[#f2d99d] bg-[#2a1f0f]/80 border border-[#c9a35b]/35 rounded-xl p-2.5 text-center">
                      S-au ținut deja maxim {settings.maxTrialsPerDay} judecăți astăzi.
                    </div>
                  )}

                  <div className="space-y-1.5 max-h-[440px] overflow-y-auto pr-0.5">
                    {alivePlayers.map((p) => {
                      const seatIdx = players.findIndex((pl) => pl.id === p.id) + 1;
                      const count = nominationCounts[p.id] ?? 0;
                      const voters = nominationVoters[p.id] ?? [];
                      const pct = Math.min(100, Math.round((count / votesNeededForTrial) * 100));
                      const iNominated = me.myNomination === p.id;
                      const privateClaim = me.privateNotes[p.id];
                      const canVote =
                        me.alive &&
                        p.id !== me.id &&
                        trialsUsedToday < settings.maxTrialsPerDay;

                      return (
                        <button
                          key={p.id}
                          type="button"
                          disabled={!canVote}
                          onClick={() => handleNominatePlayer(p)}
                          className={`w-full text-left rounded-xl px-3 py-2 border relative overflow-hidden transition ${
                            iNominated
                              ? 'border-[#c85a60] bg-[#361317]/75'
                              : 'border-[#c9a35b]/20 bg-[#0d1017]/65 hover:border-[#c9a35b]/50'
                          } disabled:cursor-default`}
                        >
                          {count > 0 && (
                            <div
                              className="absolute inset-y-0 left-0 bg-[#9c2a31]/28 transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          )}
                          <div className="relative flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <CharacterSprite
                                avatarId={p.avatarId}
                                mayorRevealed={p.mayorRevealed}
                                size={32}
                                className="shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-[#f3e9d6] flex items-center gap-1.5 flex-wrap">
                                  <span className="font-mono text-[10px] text-[#9e917a]">
                                    {seatIdx}.
                                  </span>
                                  <span className="truncate">
                                    {p.name}
                                    {p.id === me.id ? ' (Tu)' : ''}
                                  </span>
                                  {p.mayorRevealed && (
                                    <span className="text-[10px] font-display font-bold px-1.5 py-0.5 rounded-full bg-[#c9a35b]/25 text-[#f7e2b0] border border-[#e0be72]/60">
                                      Mayor ×3
                                    </span>
                                  )}
                                  {privateClaim && (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#1d1711] text-[#ebd29b] border border-[#c9a35b]/35">
                                      {privateClaim}
                                    </span>
                                  )}
                                </div>
                                {voters.length > 0 && (
                                  <div className="text-[10px] text-[#f0b4b7] truncate">
                                    Votat de: {voters.join(', ')}
                                  </div>
                                )}
                              </div>
                            </div>

                            <span
                              className={`shrink-0 font-mono text-xs font-bold px-2 py-1 rounded-lg border ${
                                count > 0
                                  ? 'bg-[#5c181d]/80 border-[#cf656a]/65 text-[#fde8e8]'
                                  : 'bg-[#12151d] border-[#c9a35b]/18 text-[#8f8472]'
                              }`}
                            >
                              {count}/{votesNeededForTrial}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </MedievalCard>

                {/* Graveyard */}
                {deadPlayers.length > 0 && (
                  <MedievalCard variant="stone" className="p-4 space-y-2.5">
                    <h3 className="font-display text-[11px] font-bold uppercase tracking-[0.18em] text-[#cbbca0] flex items-center gap-1.5">
                      <Skull className="w-3.5 h-3.5 text-[#d9777b]" />
                      Cimitirul Satului ({deadPlayers.length}) — apasă pt Will
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {deadPlayers.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setInspectDead(p)}
                          className={`text-xs px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 transition hover:brightness-125 ${
                            p.revealedRole
                              ? factionBadgeClasses(ROLES[p.revealedRole].faction)
                              : 'bg-[#151821] border-[#c9a35b]/25 text-[#d6cab2]'
                          }`}
                        >
                          <span className="line-through opacity-80">{p.name}</span>
                          {p.revealedRole && (
                            <span className="font-bold">({ROLES[p.revealedRole].name})</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </MedievalCard>
                )}
              </>
            )}

            {/* ── PHASE B: TRIAL DEFENSE ─────────────────────────────────────── */}
            {phase === 'trial_defense' && trial && (
              <MedievalCard variant="hearth" className="p-6 text-center space-y-3.5 animate-card">
                <WaxSeal
                  tone="gold"
                  glyph="⚖"
                  size={40}
                  className="absolute -top-3 -right-2.5 rotate-6"
                />
                <div className="flex justify-center pt-1">
                  <CharacterSprite
                    avatarId={players.find((p) => p.id === trial.accusedId)?.avatarId ?? 0}
                    size={76}
                  />
                </div>
                <div>
                  <div className="font-display text-[11px] uppercase tracking-[0.24em] text-[#e5cb94]">
                    Pe scaunul acuzaților
                  </div>
                  <h3 className="font-display text-3xl font-extrabold text-brass-glow mt-0.5">
                    {trial.accusedName}
                  </h3>
                </div>
                <MedievalDivider label="Cuvânt de Apărare" />
                <p className="font-serif-medieval italic text-base text-[#e3d7be] leading-relaxed max-w-xs mx-auto">
                  {trial.accusedId === me.id
                    ? me.blackmailedToday
                      ? 'Ești șantajat! Poți rosti o singură replică: „Sunt șantajat.”'
                      : 'Apără-te în fața satului! Spune-ți rolul, citește notițele sau convinge-i să te ierte.'
                    : `Ascultați apărarea lui ${trial.accusedName}. Urmează votul secret cu peceți.`}
                </p>
              </MedievalCard>
            )}

            {/* ── PHASE C: SECRET TRIAL VOTE ─────────────────────────────────── */}
            {phase === 'trial_vote' && trial && (
              <section className="space-y-3.5 animate-card">
                <MedievalCard variant="crimson" className="p-4 text-center space-y-1">
                  <div className="font-display text-[10px] uppercase tracking-[0.25em] text-[#ebb8ba]">
                    Pecetluiește soarta lui
                  </div>
                  <h3 className="font-display text-2xl font-extrabold text-[#fbf2df]">
                    {trial.accusedName}
                  </h3>
                  <p className="font-serif-medieval italic text-sm text-[#e6c9ca]">
                    Voturile se dezvăluie public peste personaje la final.
                    {me.mayorRevealed && ' (Votul tău valorează ×3!)'}
                  </p>
                </MedievalCard>

                {me.alive && me.id !== trial.accusedId ? (
                  <div className="grid grid-cols-1 gap-2.5">
                    {(
                      [
                        [
                          'guilty',
                          'GUILTY · Vinovat',
                          'Elimină acuzatul — atenție la Jester!',
                          'crimson',
                          '✕',
                          'panel-crimson border-[#dc787d]',
                          <ThumbsDown key="g" className="w-4 h-4 text-[#f3a8ac]" />,
                        ],
                        [
                          'innocent',
                          'INNOCENT · Nevinovat',
                          'Cruță și iartă acuzatul',
                          'emerald',
                          '✓',
                          'panel-emerald border-[#74cfa8]',
                          <ThumbsUp key="i" className="w-4 h-4 text-[#9be2c2]" />,
                        ],
                        [
                          'abstain',
                          'ABSTAIN · Abținere',
                          'Nu înclini balanța judecății',
                          'slate',
                          '⚖',
                          'panel-hearth border-[#d5b26b]',
                          <Scale key="a" className="w-4 h-4 text-[#e0ceaa]" />,
                        ],
                      ] as [
                        TrialVoteChoice,
                        string,
                        string,
                        'crimson' | 'emerald' | 'slate',
                        string,
                        string,
                        React.ReactNode,
                      ][]
                    ).map(([choice, label, sub, sealTone, sealGlyph, activeClasses, icon]) => {
                      const active = me.myTrialVote === choice;
                      return (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => void emitAck('game:trial_vote', { choice })}
                          className={`p-3.5 rounded-2xl border flex items-center gap-3.5 text-left transition active:scale-[0.985] ${
                            active
                              ? `${activeClasses} ring-1 ring-[#f2d99d]/45`
                              : 'panel-medieval hover:border-[#c9a35b]/60'
                          }`}
                        >
                          <WaxSeal tone={sealTone} glyph={sealGlyph} size={40} />
                          <div className="min-w-0">
                            <div className="font-display font-bold text-sm sm:text-base text-[#f7ebd2] flex items-center gap-1.5">
                              {icon}
                              <span>{label}</span>
                            </div>
                            <div className="font-serif-medieval italic text-sm text-[#d4c7ae]">
                              {sub}
                            </div>
                          </div>
                          {active && (
                            <span className="ml-auto shrink-0 font-display text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg bg-black/40 border border-[#f2d99d]/45 text-[#f7e5be]">
                              Ales ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <MedievalCard variant="stone" className="p-5 text-center font-serif-medieval italic text-base text-[#dcd0b8]">
                    {me.id === trial.accusedId
                      ? 'Ești pe scaunul acuzaților — aștepți verdictul satului...'
                      : 'Sătenii căzuți nu mai pot vota.'}
                  </MedievalCard>
                )}

                <div className="panel-medieval rounded-2xl p-3 text-center text-xs text-[#cfc2a8]">
                  Peceți depuse:{' '}
                  <strong className="font-mono text-[#f2d99d]">
                    {trial.votedPlayerIds.length} / {alivePlayers.length - 1}
                  </strong>
                </div>
              </section>
            )}

            {/* ── PHASE D: PUBLIC TRIAL VERDICT ──────────────────────────────── */}
            {phase === 'trial_verdict' && trial && (
              <section className="space-y-4 animate-card">
                <MedievalCard
                  variant={
                    trial.lynchAnnouncement?.role === 'jester'
                      ? 'amethyst'
                      : trial.verdict === 'guilty'
                        ? 'crimson'
                        : 'emerald'
                  }
                  className="p-5 text-center space-y-3"
                >
                  <WaxSeal
                    tone={
                      trial.lynchAnnouncement?.role === 'jester'
                        ? 'amethyst'
                        : trial.verdict === 'guilty'
                          ? 'crimson'
                          : 'emerald'
                    }
                    glyph={
                      trial.lynchAnnouncement?.role === 'jester'
                        ? '✦'
                        : trial.verdict === 'guilty'
                          ? '✕'
                          : '✓'
                    }
                    size={42}
                    className="absolute -top-3 -right-2.5 rotate-12"
                  />

                  <div className="font-display text-[11px] uppercase tracking-[0.26em] font-bold text-[#f2dfb5]">
                    {trial.verdict === 'guilty' ? '⚖️ Verdict: Vinovat' : '🕊️ Verdict: Nevinovat'}
                  </div>
                  <h3 className="font-display text-3xl font-extrabold text-[#fcf5e6]">
                    {trial.accusedName}
                  </h3>

                  <div className="inline-flex items-center gap-4 px-5 py-2 rounded-xl bg-black/45 border border-[#c9a35b]/35 font-mono text-lg font-bold">
                    <span className="text-[#f29b9f]">{trial.guiltyWeight} G</span>
                    <span className="text-[#c9a35b]/45">·</span>
                    <span className="text-[#8adcb7]">{trial.innocentWeight} I</span>
                    <span className="text-[#c9a35b]/45">·</span>
                    <span className="text-[#cfc3ac]">{trial.abstainWeight} A</span>
                  </div>

                  {trial.lynchAnnouncement && (
                    <div className="pt-1 space-y-2">
                      <MedievalDivider />
                      <span
                        className={`inline-flex items-center gap-1.5 text-sm font-display font-bold px-4 py-1.5 rounded-full border ${factionBadgeClasses(ROLES[trial.lynchAnnouncement.role].faction)}`}
                      >
                        <span>{ROLES[trial.lynchAnnouncement.role].icon}</span>
                        <span>Rol: {ROLES[trial.lynchAnnouncement.role].name}</span>
                      </span>
                      {trial.lynchAnnouncement.role === 'jester' && (
                        <div className="font-display text-sm font-bold text-[#e9d5ff] animate-pulse">
                          🃏 Ați linșat Jesterul! Jester câștigă SOLO!
                        </div>
                      )}
                    </div>
                  )}
                </MedievalCard>

                {trial.votes && (
                  <MedievalCard variant="stone" className="p-4 space-y-2.5">
                    <div className="font-display text-[11px] font-bold uppercase tracking-[0.2em] text-[#e5cb94]">
                      Cum a votat satul
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                      {Object.entries(trial.votes).map(([voterId, choice]) => {
                        const voter = players.find((p) => p.id === voterId);
                        if (!voter) return null;
                        const badge =
                          choice === 'guilty'
                            ? 'text-[#f8c6c8] bg-[#3b1418]/80 border-[#b85056]/45'
                            : choice === 'innocent'
                              ? 'text-[#b7ebd3] bg-[#123026]/80 border-[#4ea17d]/45'
                              : 'text-[#cbc0aa] bg-[#161922]/80 border-[#c9a35b]/20';
                        return (
                          <div
                            key={voterId}
                            className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border ${badge}`}
                          >
                            <span className="truncate font-medium">
                              {voter.name}
                              {voter.mayorRevealed ? ' ×3' : ''}
                            </span>
                            <span className="font-mono font-bold uppercase text-[10px] ml-1">
                              {choice === 'guilty' ? 'G' : choice === 'innocent' ? 'I' : 'A'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </MedievalCard>
                )}

                {trial.lynchAnnouncement && (
                  <ParchmentScroll
                    title={`Last Will — ${trial.lynchAnnouncement.playerName}`}
                    ruled
                    sealTone={trial.lynchAnnouncement.role === 'jester' ? 'amethyst' : 'crimson'}
                    sealGlyph="†"
                  >
                    <pre className="font-will text-[19px] leading-[28px] whitespace-pre-wrap break-words text-[#271c11]">
                      {trial.lynchAnnouncement.lastWill || 'Nu a lăsat niciun testament.'}
                    </pre>
                  </ParchmentScroll>
                )}

                {me.isHost ? (
                  <button
                    type="button"
                    onClick={() => void emitAck('game:continue_verdict')}
                    className="btn-medieval-primary w-full py-4 rounded-2xl font-display font-bold tracking-wider text-sm sm:text-base flex items-center justify-center gap-2"
                  >
                    {view.winResult
                      ? 'Deschide cronica finală'
                      : trial.verdict === 'guilty'
                        ? 'Treci la Noaptea următoare'
                        : 'Continuă Ziua'}
                    <ArrowRight className="w-5 h-5" />
                  </button>
                ) : (
                  <div className="panel-medieval rounded-2xl text-center font-serif-medieval italic text-sm text-[#d9ccb2] py-3 px-4">
                    Hostul apasă pentru a continua...
                  </div>
                )}
              </section>
            )}

            <MafiaTeamCard
              view={view}
              hidden={mafiaTeamHidden}
              onToggleHidden={onToggleMafiaTeam}
            />
          </div>
        </div>
      </div>

      {/* Inspect Dead Player Will Modal */}
      {inspectDead && (
        <div
          className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-center justify-center p-5"
          onClick={() => setInspectDead(null)}
        >
          <div
            className="w-full max-w-md space-y-3 animate-card"
            onClick={(e) => e.stopPropagation()}
          >
            <MedievalCard variant="hearth" className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <CharacterSprite
                  avatarId={inspectDead.avatarId}
                  pose="fallen"
                  size={48}
                  className="shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-display font-bold text-lg text-[#f7ebd2] truncate">
                    {inspectDead.name}
                  </div>
                  <div className="font-serif-medieval italic text-sm text-[#d4c4a6]">
                    {inspectDead.revealedRole ? ROLES[inspectDead.revealedRole].name : ''} ·{' '}
                    {inspectDead.causesOfDeathRo.join(', ')}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectDead(null)}
                className="btn-medieval-stone p-2 rounded-lg shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </MedievalCard>
            <ParchmentScroll title="Last Will" ruled sealTone="slate" sealGlyph="†">
              <pre className="font-will text-[19px] leading-[28px] whitespace-pre-wrap break-words text-[#271c11]">
                {inspectDead.revealedLastWill?.trim() || 'Fără testament.'}
              </pre>
            </ParchmentScroll>
          </div>
        </div>
      )}
    </div>
  );
}
