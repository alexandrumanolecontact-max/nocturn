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
import { CharacterSprite } from './TownAssets';
import { TownSquare } from './TownSquare';

interface Props {
  view: ClientGameView;
}

export function DayScreen({ view }: Props) {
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
    <div className="min-h-dvh bg-morning px-4 pt-4 pb-28">
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Top Phase Header */}
        <header className="flex items-center justify-between gap-2 pr-11">
          <div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-amber-400 font-semibold">
              Ziua {dayNumber} · {alivePlayers.length} în viață
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-stone-50 leading-tight">
              {phase === 'day_discussion' && 'Discuție & Nominalizare'}
              {phase === 'trial_defense' && 'Scaunul Acuzaților'}
              {phase === 'trial_vote' && 'Judecata Orașului'}
              {phase === 'trial_verdict' && 'Verdict Final'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {me.isHost && phase !== 'trial_verdict' && (
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void emitAck('host:pause')}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] bg-stone-900/90 border border-stone-700 text-stone-300 inline-flex items-center gap-1"
                >
                  {view.paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                  {view.paused ? 'Reia' : 'Pauză'}
                </button>
                <button
                  type="button"
                  onClick={() => void emitAck('host:skip')}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] bg-stone-900/90 border border-stone-700 text-stone-300 inline-flex items-center gap-1"
                >
                  <SkipForward className="w-3 h-3" />
                  {phase === 'day_discussion' ? 'Skip → Noapte' : 'Skip'}
                </button>
              </div>
            )}
            {phase !== 'trial_verdict' && (
              <div
                className={`font-mono text-xl sm:text-2xl font-extrabold px-3 py-1 rounded-xl border ${
                  seconds <= 15 && !view.paused
                    ? 'bg-red-950/70 border-red-500/60 text-red-200 animate-pulse'
                    : 'bg-black/45 border-amber-500/30 text-amber-300'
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
              className="px-2.5 py-1.5 rounded-lg text-[11px] bg-stone-900/90 border border-stone-700 text-stone-300 inline-flex items-center gap-1"
            >
              {view.paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
              {view.paused ? 'Reia' : 'Pauză'}
            </button>
            <button
              type="button"
              onClick={() => void emitAck('host:skip')}
              className="px-2.5 py-1.5 rounded-lg text-[11px] bg-stone-900/90 border border-stone-700 text-stone-300 inline-flex items-center gap-1"
            >
              <SkipForward className="w-3 h-3" />
              {phase === 'day_discussion' ? 'Skip ziua → Noapte' : 'Treci mai departe'}
            </button>
          </div>
        )}

        {/* Blackmailed Persistent Reminder */}
        {me.alive && me.blackmailedToday && (
          <div className="rounded-2xl bg-red-950/90 border-2 border-red-500 px-4 py-3 flex items-center gap-3 shadow-lg">
            <VolumeX className="w-6 h-6 text-red-300 shrink-0" />
            <div className="text-xs text-red-100">
              <strong className="uppercase tracking-wider">Șantajat — Taci!</strong> Nu vorbi, nu mima.
              {phase === 'trial_defense' && trial?.accusedId === me.id && (
                <span className="block mt-0.5 text-amber-200 font-bold">
                  Poți rosti doar: „Sunt șantajat.”
                </span>
              )}
            </div>
          </div>
        )}

        {/* Mayor Reveal Button */}
        {canMayorReveal && (
          <div className="rounded-2xl bg-gradient-to-r from-amber-900/50 via-yellow-800/35 to-amber-900/50 border border-amber-400/60 p-3 flex items-center justify-between gap-2">
            <div className="text-xs text-amber-100">
              <div className="font-display font-bold flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-amber-300" />
                Putere de Primar
              </div>
              <div className="text-[11px] text-amber-200/80">
                Votul tău devine ×3, dar Doctorul nu te mai poate vindeca.
              </div>
            </div>
            {!confirmMayor ? (
              <button
                type="button"
                onClick={() => setConfirmMayor(true)}
                className="shrink-0 px-3 py-2 rounded-xl text-xs font-bold bg-amber-500 text-stone-950 shadow hover:bg-amber-400"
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
                  className="px-2.5 py-2 rounded-xl text-xs font-bold bg-amber-400 text-stone-950"
                >
                  Sigur!
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmMayor(false)}
                  className="px-2.5 py-2 rounded-xl text-xs bg-stone-900 text-stone-300"
                >
                  Nu
                </button>
              </div>
            )}
          </div>
        )}

        {/* MAIN 2-COLUMN RESPONSIVE STAGE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: Iconic Town of Salem Village Square */}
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
                <section className="card-noir rounded-3xl p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
                      <Gavel className="w-4 h-4 text-amber-400" />
                      Nominalizări ({votesNeededForTrial} voturi pt proces)
                    </span>
                    <span className="text-stone-400">
                      {trialsUsedToday}/{settings.maxTrialsPerDay}
                    </span>
                  </div>

                  {trialsUsedToday >= settings.maxTrialsPerDay && (
                    <div className="text-xs text-amber-300 bg-amber-950/50 border border-amber-500/30 rounded-xl p-2.5 text-center">
                      S-au atins maxim {settings.maxTrialsPerDay} procese astăzi.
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
                          className={`w-full text-left rounded-2xl px-3 py-2 border relative overflow-hidden transition ${
                            iNominated
                              ? 'border-red-500 bg-red-950/40'
                              : 'border-stone-800 bg-black/35 hover:border-stone-600'
                          } disabled:cursor-default`}
                        >
                          {count > 0 && (
                            <div
                              className="absolute inset-y-0 left-0 bg-red-600/20 transition-all duration-300"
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
                                <div className="text-sm font-semibold text-stone-100 flex items-center gap-1.5 flex-wrap">
                                  <span className="font-mono text-[10px] text-stone-500">
                                    {seatIdx}.
                                  </span>
                                  <span className="truncate">
                                    {p.name}
                                    {p.id === me.id ? ' (Tu)' : ''}
                                  </span>
                                  {p.mayorRevealed && (
                                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/25 text-amber-200 border border-amber-400/50">
                                      Mayor ×3
                                    </span>
                                  )}
                                  {privateClaim && (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-800 text-amber-300/90 border border-stone-700">
                                      {privateClaim}
                                    </span>
                                  )}
                                </div>
                                {voters.length > 0 && (
                                  <div className="text-[10px] text-red-300/90 truncate">
                                    Votat de: {voters.join(', ')}
                                  </div>
                                )}
                              </div>
                            </div>

                            <span
                              className={`shrink-0 font-mono text-xs font-bold px-2 py-1 rounded-lg border ${
                                count > 0
                                  ? 'bg-red-900/50 border-red-500/50 text-red-100'
                                  : 'bg-stone-900 border-stone-800 text-stone-500'
                              }`}
                            >
                              {count}/{votesNeededForTrial}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Graveyard */}
                {deadPlayers.length > 0 && (
                  <section className="card-noir rounded-3xl p-4 space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 flex items-center gap-1.5">
                      <Skull className="w-3.5 h-3.5 text-red-400" />
                      Cimitir ({deadPlayers.length}) — apasă pentru Will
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
                              : 'bg-stone-900 border-stone-700 text-stone-300'
                          }`}
                        >
                          <span className="line-through opacity-80">{p.name}</span>
                          {p.revealedRole && (
                            <span className="font-bold">({ROLES[p.revealedRole].name})</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}

            {/* ── PHASE B: TRIAL DEFENSE ─────────────────────────────────────── */}
            {phase === 'trial_defense' && trial && (
              <section className="card-noir rounded-3xl p-6 text-center space-y-3 border-amber-500/45 shadow-[0_0_50px_rgba(217,119,6,0.2)] animate-card">
                <div className="flex justify-center">
                  <CharacterSprite
                    avatarId={players.find((p) => p.id === trial.accusedId)?.avatarId ?? 0}
                    size={72}
                  />
                </div>
                <div>
                  <div className="text-xs uppercase tracking-[0.22em] text-amber-400">
                    Pe scaunul acuzaților
                  </div>
                  <h3 className="font-display text-3xl font-extrabold text-stone-50 mt-0.5">
                    {trial.accusedName}
                  </h3>
                </div>
                <p className="text-sm text-stone-300 leading-relaxed max-w-xs mx-auto">
                  {trial.accusedId === me.id
                    ? me.blackmailedToday
                      ? 'Ești șantajat! Poți rosti o singură replică: „Sunt șantajat.”'
                      : 'Apără-te în fața orașului! Spune-ți rolul, dă citire notițelor sau convinge-i să te ierte.'
                    : `Ascultați apărarea lui ${trial.accusedName}. Urmează votul secret Guilty / Innocent / Abstain.`}
                </p>
              </section>
            )}

            {/* ── PHASE C: SECRET TRIAL VOTE ─────────────────────────────────── */}
            {phase === 'trial_vote' && trial && (
              <section className="space-y-3.5 animate-card">
                <div className="card-noir rounded-3xl p-4 text-center space-y-1 border-red-500/35">
                  <div className="text-xs uppercase tracking-widest text-stone-400">
                    Votează soarta lui
                  </div>
                  <h3 className="font-display text-2xl font-extrabold text-amber-100">
                    {trial.accusedName}
                  </h3>
                  <p className="text-[11px] text-stone-400">
                    Voturile se afișează public peste personaje la final!
                    {me.mayorRevealed && ' (Votul tău valorează ×3!)'}
                  </p>
                </div>

                {me.alive && me.id !== trial.accusedId ? (
                  <div className="grid grid-cols-1 gap-2.5">
                    {(
                      [
                        [
                          'guilty',
                          'GUILTY (Vinovat)',
                          'Elimină acuzatul — atenție la Jester!',
                          'from-red-800 to-red-950 border-red-500 text-red-50',
                          <ThumbsDown key="g" className="w-6 h-6 text-red-300" />,
                        ],
                        [
                          'innocent',
                          'INNOCENT (Nevinovat)',
                          'Iartă acuzatul',
                          'from-emerald-800 to-emerald-950 border-emerald-500 text-emerald-50',
                          <ThumbsUp key="i" className="w-6 h-6 text-emerald-300" />,
                        ],
                        [
                          'abstain',
                          'ABSTAIN (Abținere)',
                          'Nu influențezi balanța',
                          'from-stone-700 to-stone-900 border-stone-500 text-stone-100',
                          <Scale key="a" className="w-6 h-6 text-stone-300" />,
                        ],
                      ] as [TrialVoteChoice, string, string, string, React.ReactNode][]
                    ).map(([choice, label, sub, activeClasses, icon]) => {
                      const active = me.myTrialVote === choice;
                      return (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => void emitAck('game:trial_vote', { choice })}
                          className={`p-4 rounded-2xl border-2 flex items-center gap-4 text-left transition active:scale-[0.98] ${
                            active
                              ? `bg-gradient-to-r ${activeClasses} shadow-lg`
                              : 'card-noir border-stone-800 text-stone-300 hover:border-stone-600'
                          }`}
                        >
                          {icon}
                          <div>
                            <div className="font-display font-bold text-base">{label}</div>
                            <div className="text-xs opacity-80">{sub}</div>
                          </div>
                          {active && (
                            <span className="ml-auto text-xs font-bold px-2 py-0.5 rounded bg-black/35">
                              Ales ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="card-noir rounded-2xl p-5 text-center text-sm text-stone-300">
                    {me.id === trial.accusedId
                      ? 'Ești pe scaunul acuzaților — aștepți verdictul orașului...'
                      : 'Jucătorii eliminați nu pot vota.'}
                  </div>
                )}

                <div className="card-noir rounded-2xl p-3 text-center text-xs text-stone-400">
                  Au votat:{' '}
                  <strong className="text-amber-300">
                    {trial.votedPlayerIds.length} / {alivePlayers.length - 1}
                  </strong>
                </div>
              </section>
            )}

            {/* ── PHASE D: PUBLIC TRIAL VERDICT ──────────────────────────────── */}
            {phase === 'trial_verdict' && trial && (
              <section className="space-y-4 animate-card">
                <div
                  className={`rounded-3xl p-5 text-center space-y-2.5 border-2 ${
                    trial.lynchAnnouncement?.role === 'jester'
                      ? 'bg-purple-950/75 border-purple-400 shadow-[0_0_55px_rgba(168,85,247,0.45)]'
                      : trial.verdict === 'guilty'
                        ? 'bg-red-950/65 border-red-500/80 shadow-[0_0_45px_rgba(220,38,38,0.3)]'
                        : 'bg-emerald-950/55 border-emerald-500/60'
                  }`}
                >
                  <div className="text-xs uppercase tracking-[0.25em] font-bold opacity-80">
                    {trial.verdict === 'guilty' ? '⚖️ Verdict: Vinovat' : '🕊️ Verdict: Nevinovat'}
                  </div>
                  <h3 className="font-display text-3xl font-extrabold text-white">
                    {trial.accusedName}
                  </h3>

                  <div className="inline-flex items-center gap-4 px-5 py-2 rounded-2xl bg-black/45 border border-white/10 font-mono text-lg font-bold">
                    <span className="text-red-400">{trial.guiltyWeight} G</span>
                    <span className="text-stone-600">·</span>
                    <span className="text-emerald-400">{trial.innocentWeight} I</span>
                    <span className="text-stone-600">·</span>
                    <span className="text-stone-400">{trial.abstainWeight} A</span>
                  </div>

                  {trial.lynchAnnouncement && (
                    <div className="pt-1 space-y-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-sm font-bold px-4 py-1.5 rounded-full border ${factionBadgeClasses(ROLES[trial.lynchAnnouncement.role].faction)}`}
                      >
                        <span>{ROLES[trial.lynchAnnouncement.role].icon}</span>
                        <span>Rol: {ROLES[trial.lynchAnnouncement.role].name}</span>
                      </span>
                      {trial.lynchAnnouncement.role === 'jester' && (
                        <div className="text-sm font-bold text-purple-200 animate-pulse">
                          🃏 Ați linșat Jesterul! Jester câștigă SOLO!
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {trial.votes && (
                  <div className="card-noir rounded-2xl p-4 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-widest text-stone-400">
                      Cine cum a votat
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                      {Object.entries(trial.votes).map(([voterId, choice]) => {
                        const voter = players.find((p) => p.id === voterId);
                        if (!voter) return null;
                        const badge =
                          choice === 'guilty'
                            ? 'text-red-300 bg-red-950/60 border-red-500/40'
                            : choice === 'innocent'
                              ? 'text-emerald-300 bg-emerald-950/60 border-emerald-500/40'
                              : 'text-stone-400 bg-stone-900 border-stone-700';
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
                  </div>
                )}

                {trial.lynchAnnouncement && (
                  <div className="parchment rounded-2xl p-5 space-y-2 border border-amber-900/30">
                    <div className="font-display text-xs font-bold uppercase tracking-[0.2em] text-amber-950/80 border-b border-amber-900/20 pb-2">
                      📜 Last Will — {trial.lynchAnnouncement.playerName}
                    </div>
                    <pre className="font-will text-lg leading-snug whitespace-pre-wrap break-words text-[#23190f]">
                      {trial.lynchAnnouncement.lastWill || 'Nu a lăsat niciun testament.'}
                    </pre>
                  </div>
                )}

                {me.isHost ? (
                  <button
                    type="button"
                    onClick={() => void emitAck('game:continue_verdict')}
                    className="w-full py-4 rounded-2xl font-display font-bold tracking-wider text-base bg-gradient-to-r from-amber-700 to-red-800 text-amber-50 border border-amber-400/50 shadow-xl flex items-center justify-center gap-2 active:scale-[0.98]"
                  >
                    {view.winResult
                      ? 'Vezi ecranul final'
                      : trial.verdict === 'guilty'
                        ? 'Treci la Noaptea următoare'
                        : 'Continuă Ziua'}
                    <ArrowRight className="w-5 h-5" />
                  </button>
                ) : (
                  <div className="text-center text-xs text-stone-400 py-2">
                    Hostul apasă pentru a continua...
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Inspect Dead Player Will Modal */}
      {inspectDead && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-5"
          onClick={() => setInspectDead(null)}
        >
          <div
            className="w-full max-w-md space-y-3 animate-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="card-noir rounded-2xl p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <CharacterSprite avatarId={inspectDead.avatarId} pose="fallen" size={48} className="shrink-0" />
                <div className="min-w-0">
                  <div className="font-display font-bold text-lg text-stone-100 truncate">
                    {inspectDead.name}
                  </div>
                  <div className="text-xs text-stone-400">
                    {inspectDead.revealedRole ? ROLES[inspectDead.revealedRole].name : ''} ·{' '}
                    {inspectDead.causesOfDeathRo.join(', ')}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectDead(null)}
                className="p-2 rounded-lg bg-stone-800 text-stone-300 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="parchment rounded-2xl p-5">
              <div className="font-display text-xs font-bold uppercase tracking-widest text-amber-950/75 border-b border-amber-900/20 pb-1.5 mb-2">
                📜 Last Will
              </div>
              <pre className="font-will text-lg whitespace-pre-wrap break-words">
                {inspectDead.revealedLastWill?.trim() || 'Fără testament.'}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
