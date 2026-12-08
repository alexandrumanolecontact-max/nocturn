import { useEffect, useMemo, useState } from 'react';
import { Check, Eye, ShieldAlert, SkipForward } from 'lucide-react';
import {
  ALL_ROLES,
  INVEST_GROUPS,
  ROLES,
  type ClientGameView,
  type RoleId,
} from '@nocturn/engine';
import { emitAck } from '../lib/socket';
import { factionBadgeClasses, factionLabelRo, roleLabel } from '../lib/ui';

interface Props {
  view: ClientGameView;
}

export function RoleRevealScreen({ view }: Props) {
  const { me, players } = view;
  const myRole = me.role;

  // Roulette spin animation for ~2.6s when entering phase
  const [spinning, setSpinning] = useState(true);
  const [tickerRole, setTickerRole] = useState<RoleId>('godfather');
  const [holding, setHolding] = useState(false);
  const [seenOnce, setSeenOnce] = useState(false);

  const pool = useMemo(() => {
    const fixed = view.slots.map((s) => s.role).filter((r): r is RoleId => Boolean(r));
    return fixed.length >= 4 ? fixed : [...ALL_ROLES];
  }, [view.slots]);

  useEffect(() => {
    setSpinning(true);
    let step = 0;
    let timer: number | undefined;
    const run = () => {
      step++;
      setTickerRole(pool[Math.floor(Math.random() * pool.length)]);
      if (step < 20) {
        const delay = 55 + step * 11;
        timer = window.setTimeout(run, delay);
      } else {
        setSpinning(false);
      }
    };
    run();
    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, [pool]);

  if (!myRole) return null;
  const def = ROLES[myRole];
  const group = INVEST_GROUPS[def.investGroupId];
  const readyCount = players.filter((p) => p.ready).length;

  const startHold = () => {
    setHolding(true);
    setSeenOnce(true);
  };
  const stopHold = () => setHolding(false);

  const borderGlow =
    def.faction === 'mafia'
      ? 'border-red-500/60 shadow-[0_0_50px_rgba(220,38,38,0.28)]'
      : def.faction === 'town'
        ? 'border-emerald-500/60 shadow-[0_0_50px_rgba(16,185,129,0.22)]'
        : 'border-purple-500/60 shadow-[0_0_50px_rgba(168,85,247,0.3)]';

  return (
    <div className="min-h-dvh bg-noir flex flex-col justify-between px-5 py-8">
      <div className="max-w-md w-full mx-auto text-center space-y-1">
        <div className="text-[11px] uppercase tracking-[0.28em] text-amber-400">
          Ruleta Rolurilor
        </div>
        <h2 className="font-display text-2xl font-bold text-stone-100">
          {spinning ? 'Se împart destinele...' : 'Rolul tău secret este pregătit'}
        </h2>
        <p className="text-xs text-stone-400">
          {spinning
            ? 'Nu lăsa pe nimeni să se uite în ecranul tău!'
            : 'Asigură-te că nu trage nimeni cu ochiul, apoi ține apăsat pe carte.'}
        </p>
      </div>

      {/* Center Roulette / Hold-to-Reveal Card */}
      <div className="max-w-md w-full mx-auto my-6">
        {spinning ? (
          <div className="card-noir rounded-3xl p-10 text-center space-y-4 border-amber-500/40 shadow-[0_0_45px_rgba(217,165,50,0.18)]">
            <div className="text-6xl transition-transform duration-75 scale-110">
              {ROLES[tickerRole].icon}
            </div>
            <div className="font-display text-2xl font-bold tracking-wider text-amber-200">
              {ROLES[tickerRole].name}
            </div>
            <div className="w-40 h-1.5 rounded-full bg-stone-800 mx-auto overflow-hidden">
              <div className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-emerald-400 animate-pulse w-full" />
            </div>
          </div>
        ) : (
          <div
            onPointerDown={startHold}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
            onContextMenu={(e) => e.preventDefault()}
            className={`no-select cursor-pointer rounded-3xl p-6 transition-all duration-200 border-2 ${
              holding
                ? `bg-[#12151f] ${borderGlow}`
                : 'card-noir border-amber-500/35 hover:border-amber-400/60'
            }`}
          >
            {!holding ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full mx-auto bg-amber-500/15 border border-amber-500/40 flex items-center justify-center animate-slow-pulse">
                  <Eye className="w-8 h-8 text-amber-300" />
                </div>
                <div>
                  <div className="font-display text-xl font-bold text-amber-100">
                    Ține apăsat pentru rol
                  </div>
                  <p className="text-xs text-stone-400 mt-1">
                    Ecranul se ascunde automat când ridici degetul.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4 animate-card">
                <div className="text-center space-y-2">
                  <div className="text-5xl">{def.icon}</div>
                  <span
                    className={`inline-block text-[11px] font-bold uppercase tracking-widest px-3 py-0.5 rounded-full border ${factionBadgeClasses(def.faction)}`}
                  >
                    {factionLabelRo(def.faction)} · {def.categoryLabelRo}
                  </span>
                  <h3 className="font-display text-3xl font-extrabold text-stone-50 tracking-wide">
                    {roleLabel(myRole, me.instanceIndex)}
                  </h3>
                  {me.instanceIndex && (
                    <p className="text-xs text-amber-300 font-semibold">
                      Te vei trezi separat, când naratorul strigă „{def.name} numărul {me.instanceIndex}”!
                    </p>
                  )}
                  <p className="text-sm text-stone-300">{def.shortSummaryRo}</p>
                </div>

                {/* Rules */}
                <ul className="space-y-1.5 text-xs text-stone-300 bg-black/40 rounded-2xl p-3.5 border border-stone-800">
                  {def.rulesRo.map((rule, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-amber-400">•</span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>

                {/* Mafia teammates */}
                {me.mafiaTeam.length > 0 && (
                  <div className="rounded-2xl bg-red-950/45 border border-red-500/40 p-3.5 space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-red-300">
                      Echipa ta Mafia
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {me.mafiaTeam.map((m) => (
                        <span
                          key={m.playerId}
                          className="text-xs px-2.5 py-1 rounded-lg bg-red-900/50 border border-red-500/35 text-red-100 font-medium"
                        >
                          {m.playerName} — {ROLES[m.role].name}
                          {m.playerId === me.id ? ' (Tu)' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Executioner target */}
                {myRole === 'executioner' && me.exeTargetName && (
                  <div className="rounded-2xl bg-purple-950/50 border border-purple-500/45 p-3.5 flex items-center gap-3">
                    <ShieldAlert className="w-5 h-5 text-purple-300 shrink-0" />
                    <div className="text-xs text-purple-100">
                      Ținta ta secretă: <strong className="text-base text-purple-200">{me.exeTargetName}</strong>
                      <div className="text-purple-300/80">Convinge orașul să îl voteze Guilty ziua!</div>
                    </div>
                  </div>
                )}

                <div className="text-[11px] text-stone-400 text-center pt-1">
                  Grup Investigator: <strong className="text-stone-200">{group.label}</strong>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Ready Bar */}
      <div className="max-w-md w-full mx-auto space-y-2.5 pb-safe">
        <div className="text-center text-xs text-stone-400">
          Gata de joc: <strong className="text-amber-300">{readyCount} / {players.length}</strong>
        </div>
        <button
          type="button"
          disabled={spinning || !seenOnce}
          onClick={() => void emitAck('game:ready')}
          className={`w-full py-4 rounded-2xl font-display font-bold tracking-wider text-base flex items-center justify-center gap-2 border transition active:scale-[0.98] disabled:opacity-40 ${
            me.ready
              ? 'bg-emerald-900/50 text-emerald-200 border-emerald-500/50'
              : 'bg-gradient-to-r from-amber-700 to-red-800 text-amber-50 border-amber-400/50 shadow-lg'
          }`}
        >
          <Check className="w-5 h-5" />
          {!seenOnce
            ? 'Vezi mai întâi rolul (ține apăsat)'
            : me.ready
              ? 'Ești gata! (Așteptăm restul...)'
              : 'Sunt gata!'}
        </button>

        {me.isHost && !spinning && (
          <button
            type="button"
            onClick={() => void emitAck('host:skip')}
            className="w-full py-2.5 rounded-xl text-xs text-stone-400 hover:text-stone-200 flex items-center justify-center gap-1.5"
          >
            <SkipForward className="w-3.5 h-3.5" />
            Host: Treci direct la Noaptea 1
          </button>
        )}
      </div>
    </div>
  );
}
