import { useEffect, useState } from 'react';
import {
  Check,
  FileText,
  LogOut,
  Moon,
  Pause,
  Play,
  Shield,
  SkipForward,
  Skull,
  Zap,
} from 'lucide-react';
import { ROLES, isMafiaRole, type ClientGameView } from '@nocturn/engine';
import { emitAck } from '../lib/socket';
import { formatTimer, roleLabel, useCountdown } from '../lib/ui';
import { CharacterSprite } from './TownAssets';
import { TownSquare } from './TownSquare';

interface Props {
  view: ClientGameView;
  onOpenWill: () => void;
  onRequestExit: () => void;
}

export function NightScreen({ view, onOpenWill, onRequestExit }: Props) {
  const { me, players, phase, nightNumber, currentNightStep, noKillTonight } = view;
  const seconds = useCountdown(
    view.phaseEndsAt,
    view.phaseRemainingMs,
    view.paused,
    view.serverNow,
  );

  const [selectedTarget, setSelectedTarget] = useState<string | null>(
    me.myNightAction?.targetId ?? null,
  );
  const [alertChoice, setAlertChoice] = useState<boolean>(
    Boolean(me.myNightAction?.selfAlert),
  );

  useEffect(() => {
    setSelectedTarget(me.myNightAction?.targetId ?? null);
    setAlertChoice(Boolean(me.myNightAction?.selfAlert));
  }, [currentNightStep?.id, me.myNightAction?.targetId, me.myNightAction?.selfAlert]);

  // ── 1. PRE-NIGHT (DUSK): Characters walk back INTO their houses & windows light up! ──
  if (phase === 'pre_night') {
    const aliveList = players.filter((p) => p.alive);
    const readyAlive = aliveList.filter((p) => p.ready).length;
    return (
      <div className="min-h-dvh bg-noir px-4 pt-14 lg:pt-6 pb-28">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Dusk Town Square: everyone enters their cottages */}
          <div className="lg:col-span-7">
            <TownSquare view={view} mood="dusk" />
          </div>

          <div className="lg:col-span-5 max-w-md w-full mx-auto text-center space-y-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-xs font-semibold text-amber-300">
                <Moon className="w-3.5 h-3.5" />
                Urmează Noaptea {nightNumber}
              </div>
              <h2 className="font-display text-3xl font-bold text-stone-100">
                Personajele intră în case
              </h2>
              <p className="text-xs sm:text-sm text-stone-400">
                Toată lumea privește telefonul simultan — actualizează-ți <strong>Last Will</strong>-ul înainte de somn!
              </p>
              {noKillTonight && (
                <div className="inline-block text-xs px-3 py-1 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-200 font-medium">
                  Noaptea 1 fără crimă (doar recunoaștere & informații)
                </div>
              )}
            </div>

            <div className="font-mono text-5xl font-extrabold text-amber-300 tracking-wider">
              {view.paused ? 'PAUZĂ' : formatTimer(seconds)}
            </div>

            {me.alive ? (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={onOpenWill}
                  className="w-full py-3.5 rounded-2xl parchment font-semibold text-base flex items-center justify-center gap-2 active:scale-[0.98] transition"
                >
                  <FileText className="w-5 h-5" />
                  Editează Last Will / Death Note
                </button>

                <button
                  type="button"
                  onClick={() => void emitAck('game:ready')}
                  className={`w-full py-3.5 rounded-2xl text-sm font-bold border flex items-center justify-center gap-2 transition ${
                    me.ready
                      ? 'bg-emerald-900/50 border-emerald-500/50 text-emerald-200'
                      : 'bg-stone-900 border-stone-700 text-stone-200 hover:border-amber-500/50'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  Gata de somn ({readyAlive}/{aliveList.length})
                </button>
              </div>
            ) : (
              <div className="card-noir rounded-2xl p-4 text-sm text-stone-400">
                Ești eliminat. Păstrează liniștea în timpul nopții!
              </div>
            )}

            {me.isHost && (
              <div className="flex justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => void emitAck('host:pause')}
                  className="px-3.5 py-2 rounded-xl text-xs bg-stone-900 border border-stone-800 text-stone-300 inline-flex items-center gap-1.5"
                >
                  {view.paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  {view.paused ? 'Reia' : 'Pauză'}
                </button>
                <button
                  type="button"
                  onClick={() => void emitAck('host:skip')}
                  className="px-3.5 py-2 rounded-xl text-xs bg-stone-900 border border-stone-800 text-stone-300 inline-flex items-center gap-1.5"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  Adormi acum
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── 2. OLED PURE BLACK SLEEP SCREEN (anti-leak while eyes are closed IRL!) ──
  if (phase === 'night_intro' || !me.isMyTurnTonight || !me.role) {
    return (
      <div className="min-h-dvh bg-black text-neutral-800 flex flex-col items-center justify-between px-6 py-10 no-select">
        <div className="text-[11px] uppercase tracking-[0.3em] text-neutral-800">
          Noaptea {nightNumber}
        </div>

        <div className="text-center space-y-3">
          <Moon className="w-10 h-10 mx-auto text-neutral-800" strokeWidth={1.3} />
          <p className="font-display text-lg tracking-widest text-neutral-700">
            {phase === 'night_intro' ? 'ORAȘUL ADOARME' : 'ȚINE OCHII ÎNCHIȘI'}
          </p>
          <p className="text-xs text-neutral-800">
            {view.paused
              ? 'Joc pus pe pauză'
              : !me.alive
                ? 'Mod spectator nocturn (OLED)'
                : 'Telefonul e negru ca să nu lumineze fața.'}
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-neutral-700">
          {me.isHost && (
            <>
              <button
                type="button"
                onClick={() => void emitAck('host:pause')}
                className="px-3 py-1.5 rounded-lg border border-neutral-900 hover:text-neutral-400 inline-flex items-center gap-1"
              >
                {view.paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                {view.paused ? 'Reia' : 'Pauză'}
              </button>
              <button
                type="button"
                onClick={() => void emitAck('host:skip')}
                className="px-3 py-1.5 rounded-lg border border-neutral-900 hover:text-neutral-400 inline-flex items-center gap-1"
              >
                <SkipForward className="w-3 h-3" />
                Skip fază
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onRequestExit}
            className="px-3 py-1.5 rounded-lg border border-neutral-900 hover:text-red-400/80 inline-flex items-center gap-1"
          >
            <LogOut className="w-3 h-3" />
            Ieși
          </button>
        </div>
      </div>
    );
  }

  // ── 3. ACTIVE TURN DURING NIGHT (Low-glare dark interface + dimmed character sprites!) ──
  const def = ROLES[me.role];
  const isMafia = def.faction === 'mafia';
  const confirmed = Boolean(me.myNightAction?.confirmed);
  const alivePlayers = players.filter((p) => p.alive);

  const pickTarget = (targetId: string | null, confirmNow = false) => {
    setSelectedTarget(targetId);
    void emitAck('game:night_action', {
      targetId,
      confirmed: confirmNow,
    });
  };

  const confirmAction = () => {
    if (def.targetMode === 'self_toggle') {
      void emitAck('game:night_action', { selfAlert: alertChoice, confirmed: true });
    } else {
      void emitAck('game:night_action', { targetId: selectedTarget, confirmed: true });
    }
  };

  const isTargetDisabled = (targetId: string): { disabled: boolean; tag?: string } => {
    const t = players.find((p) => p.id === targetId);
    if (!t || !t.alive) return { disabled: true };

    if (def.targetMode === 'non_mafia_alive') {
      const mate = me.mafiaTeam.find((m) => m.playerId === targetId);
      if (mate) return { disabled: true, tag: ROLES[mate.role].name };
    }
    if (targetId === me.id) {
      if (def.targetMode !== 'any_alive') return { disabled: true, tag: 'Tu' };
      if (me.selfUsesLeft <= 0) return { disabled: true, tag: 'Epuizat' };
      return {
        disabled: false,
        tag: me.role === 'doctor' ? 'Auto-salvare (1×)' : 'Vestă (1×)',
      };
    }
    if (me.role === 'doctor' && t.mayorRevealed) {
      return { disabled: true, tag: 'Mayor (interzis)' };
    }
    return { disabled: false };
  };

  const teammatesPickingTarget = (targetId: string) =>
    me.mafiaTeam.filter((m) => m.alive && m.playerId !== me.id && m.targetId === targetId);

  return (
    <div className="min-h-dvh bg-[#050608] text-stone-200 px-4 py-6 flex flex-col justify-between">
      <div className="max-w-md w-full mx-auto space-y-4">
        <div className="flex items-center justify-between border-b border-stone-800/80 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl opacity-90">{def.icon}</span>
            <div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-amber-500/90 font-semibold">
                Este rândul tău · Noaptea {nightNumber}
              </div>
              <h2 className="font-display text-lg font-bold text-stone-100">
                {roleLabel(me.role, me.instanceIndex)}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="font-mono text-2xl font-bold text-amber-400/90">
              {view.paused ? '⏸' : `${seconds}s`}
            </div>
            <button
              type="button"
              onClick={onRequestExit}
              title="Ieși din meci"
              className="p-1.5 rounded-lg border border-stone-800 text-stone-500 hover:text-red-400"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {isMafia && (
          <div className="rounded-2xl bg-red-950/30 border border-red-900/60 p-3 space-y-2">
            <div className="text-[11px] text-red-300/90 font-medium">
              🤝 Faceți semne IRL fără zgomot.{' '}
              {me.role === 'godfather'
                ? 'Tu decizi ținta finală de kill!'
                : me.role === 'mafioso'
                  ? 'Decizia Godfather-ului are prioritate.'
                  : 'Alege ținta pentru abilitatea ta.'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {me.mafiaTeam
                .filter((m) => m.alive)
                .map((m) => {
                  const chosenName = m.targetId
                    ? players.find((p) => p.id === m.targetId)?.name
                    : null;
                  return (
                    <span
                      key={m.playerId}
                      className={`text-[11px] px-2 py-0.5 rounded-md border ${
                        m.confirmed
                          ? 'bg-red-900/50 border-red-500/50 text-red-100'
                          : 'bg-black/50 border-stone-800 text-stone-400'
                      }`}
                    >
                      {m.playerName} ({ROLES[m.role].name}):{' '}
                      <strong>{chosenName ?? '...'}</strong>
                      {m.confirmed ? ' ✓' : ''}
                    </span>
                  );
                })}
            </div>
          </div>
        )}

        {(me.role === 'doctor' ||
          me.role === 'bodyguard' ||
          me.role === 'vigilante' ||
          me.role === 'veteran') && (
          <div className="flex items-center gap-2 text-xs text-stone-400">
            {me.role === 'doctor' && (
              <span className="px-2.5 py-1 rounded-lg bg-emerald-950/50 border border-emerald-800/60 text-emerald-300">
                Auto-salvare rămasă: <strong>{me.selfUsesLeft}</strong>
              </span>
            )}
            {me.role === 'bodyguard' && (
              <span className="px-2.5 py-1 rounded-lg bg-emerald-950/50 border border-emerald-800/60 text-emerald-300">
                Vestă antiglonț rămasă: <strong>{me.selfUsesLeft}</strong>
              </span>
            )}
            {me.role === 'vigilante' && (
              <span className="px-2.5 py-1 rounded-lg bg-amber-950/50 border border-amber-800/60 text-amber-300">
                Gloanțe rămase: <strong>{me.usesLeft} / 3</strong>
              </span>
            )}
            {me.role === 'veteran' && (
              <span className="px-2.5 py-1 rounded-lg bg-amber-950/50 border border-amber-800/60 text-amber-300">
                Alerte rămase: <strong>{me.usesLeft} / 3</strong>
              </span>
            )}
          </div>
        )}

        {!me.canActTonight ? (
          <div className="rounded-2xl bg-stone-900/60 border border-stone-800 p-5 text-center space-y-3">
            <Skull className="w-8 h-8 mx-auto text-stone-500" />
            <p className="text-sm text-stone-300">{me.cannotActReasonRo}</p>
            <button
              type="button"
              onClick={() => void emitAck('game:night_action', { targetId: null, confirmed: true })}
              className="px-5 py-2.5 rounded-xl bg-stone-800 text-stone-100 text-xs font-semibold border border-stone-700"
            >
              {confirmed ? 'Confirmat ✓ (Închide ochii)' : 'Am înțeles (OK)'}
            </button>
          </div>
        ) : def.targetMode === 'self_toggle' ? (
          <div className="space-y-3 pt-2">
            <p className="text-sm text-stone-300 text-center">{def.actionPromptRo}</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setAlertChoice(true);
                  void emitAck('game:night_action', { selfAlert: true, confirmed: true });
                }}
                className={`py-8 rounded-2xl border-2 flex flex-col items-center gap-2 transition ${
                  alertChoice && confirmed
                    ? 'bg-amber-900/40 border-amber-500 text-amber-100'
                    : 'bg-stone-900/60 border-stone-800 text-stone-300 hover:border-amber-600/60'
                }`}
              >
                <Zap className="w-8 h-8 text-amber-400" />
                <span className="font-display font-bold">ALERTĂ!</span>
                <span className="text-[11px] text-stone-400">Ucizi orice vizitator</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAlertChoice(false);
                  void emitAck('game:night_action', { selfAlert: false, confirmed: true });
                }}
                className={`py-8 rounded-2xl border-2 flex flex-col items-center gap-2 transition ${
                  !alertChoice && confirmed
                    ? 'bg-stone-800/80 border-stone-500 text-stone-100'
                    : 'bg-stone-900/60 border-stone-800 text-stone-300'
                }`}
              >
                <Shield className="w-8 h-8 text-stone-400" />
                <span className="font-display font-bold">DORM</span>
                <span className="text-[11px] text-stone-400">Păstrezi alerta</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-stone-300">{def.actionPromptRo}</p>
            <div className="grid grid-cols-2 gap-2 max-h-[50dvh] overflow-y-auto pr-0.5">
              {alivePlayers.map((p) => {
                const { disabled, tag } = isTargetDisabled(p.id);
                const isSelected = selectedTarget === p.id;
                const mateVotes = isMafia ? teammatesPickingTarget(p.id) : [];

                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => pickTarget(isSelected ? null : p.id, false)}
                    className={`text-left px-2.5 py-2.5 rounded-xl border transition relative ${
                      isSelected
                        ? isMafia
                          ? 'bg-red-950/70 border-red-500 text-red-50'
                          : 'bg-amber-950/60 border-amber-500 text-amber-50'
                        : 'bg-stone-950 border-stone-800/90 text-stone-200 hover:border-stone-600'
                    } disabled:opacity-35 disabled:pointer-events-none`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <CharacterSprite avatarId={p.avatarId} size={30} dimmed className="shrink-0" />
                      <span className="text-sm font-medium truncate">{p.name}</span>
                    </div>
                    {tag && (
                      <div className="text-[10px] text-amber-400/80 mt-1 truncate">{tag}</div>
                    )}
                    {mateVotes.length > 0 && (
                      <div className="text-[10px] text-red-400 mt-1 truncate">
                        {mateVotes.map((m) => `${m.playerName} (${ROLES[m.role].category})`).join(', ')}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {me.canActTonight && def.targetMode !== 'self_toggle' && (
        <div className="max-w-md w-full mx-auto pt-4 space-y-2 pb-safe">
          <button
            type="button"
            onClick={confirmAction}
            className={`w-full py-3.5 rounded-2xl font-display font-bold tracking-wider text-sm flex items-center justify-center gap-2 border transition ${
              confirmed
                ? 'bg-emerald-950/70 border-emerald-600/60 text-emerald-200'
                : isMafia && isMafiaRole(me.role)
                  ? 'bg-red-900/70 border-red-500/60 text-red-50'
                  : 'bg-amber-900/60 border-amber-500/60 text-amber-50'
            }`}
          >
            <Check className="w-4 h-4" />
            {confirmed
              ? selectedTarget
                ? `Confirmat: ${players.find((p) => p.id === selectedTarget)?.name} — închide ochii`
                : 'Confirmat: fără acțiune — închide ochii'
              : selectedTarget
                ? `Confirmă: ${players.find((p) => p.id === selectedTarget)?.name}`
                : 'Dormi (fără acțiune)'}
          </button>
          {view.settings.preset === 'ranked' && !isMafia && (
            <p className="text-[10px] text-center text-stone-600">
              Mod Ranked: timerul continuă până la 0 ca să nu dea de gol rolurile.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
