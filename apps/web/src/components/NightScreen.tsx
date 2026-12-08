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
import {
  AlpineBackdrop,
  MedievalCard,
  MedievalDivider,
  WaxSeal,
} from './MedievalChrome';
import { CharacterSprite } from './TownAssets';
import { TownSquare } from './TownSquare';

interface Props {
  view: ClientGameView;
  onOpenWill: () => void;
  onRequestExit: () => void;
}

export function NightScreen({ view, onOpenWill, onRequestExit }: Props) {
  const { me, players, phase, nightNumber, currentNightStep } = view;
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
      <div className="relative min-h-dvh px-4 pt-14 lg:pt-6 pb-28">
        <AlpineBackdrop scene="dusk" />

        <div className="relative z-10 max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Dusk Town Square: everyone enters their cottages */}
          <div className="lg:col-span-7">
            <TownSquare view={view} mood="dusk" />
          </div>

          <div className="lg:col-span-5 max-w-md w-full mx-auto">
            <MedievalCard variant="hearth" className="p-6 text-center space-y-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c9a35b]/12 border border-[#c9a35b]/40 font-display text-[10px] uppercase tracking-[0.22em] text-[#ecd5a0]">
                  <Moon className="w-3.5 h-3.5 text-[#e6c47a]" />
                  Amurg · Noaptea {nightNumber}
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-brass-glow">
                  Satul se retrage în case
                </h2>
                <p className="font-serif-medieval italic text-sm sm:text-base text-[#d9ccb2] leading-snug">
                  Toată lumea privește telefonul simultan — înscrie-ți ultimele gânduri în{' '}
                  <strong className="not-italic text-[#f4e2bc]">Last Will</strong> înainte de somn.
                </p>
              </div>

              <MedievalDivider label="Clopotul Nopții" />

              <div className="inline-flex items-center justify-center px-6 py-2 rounded-2xl bg-[#0d0a08]/75 border border-[#c9a35b]/40 shadow-inner">
                <span className="font-mono text-4xl sm:text-5xl font-extrabold text-[#f2d99d] tracking-wider">
                  {view.paused ? 'PAUZĂ' : formatTimer(seconds)}
                </span>
              </div>

              {me.alive ? (
                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onOpenWill}
                    className="relative w-full py-3.5 px-4 rounded-2xl parchment font-display font-bold text-sm tracking-wide flex items-center justify-center gap-2 active:scale-[0.985] hover:brightness-105 transition"
                  >
                    <FileText className="w-4 h-4 text-[#5e3e1b]" />
                    <span>Editează Last Will / Death Note</span>
                    <WaxSeal tone="crimson" glyph="✦" size={26} className="ml-1" />
                  </button>

                  <button
                    type="button"
                    onClick={() => void emitAck('game:ready')}
                    className={`w-full py-3.5 rounded-2xl text-xs font-display font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2 ${
                      me.ready ? 'btn-medieval-pine' : 'btn-medieval-stone'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    Gata de somn ({readyAlive}/{aliveList.length})
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#0d1016]/70 border border-[#c9a35b]/20 p-4 font-serif-medieval italic text-base text-[#bfb39c]">
                  Ești căzut în luptă. Păstrează liniștea în timpul nopții.
                </div>
              )}

              {me.isHost && (
                <div className="flex justify-center gap-2.5 pt-2 border-t border-[#c9a35b]/20">
                  <button
                    type="button"
                    onClick={() => void emitAck('host:pause')}
                    className="btn-medieval-stone px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    {view.paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    {view.paused ? 'Reia' : 'Pauză'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void emitAck('host:skip')}
                    className="btn-medieval-stone px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    Adormi acum
                  </button>
                </div>
              )}
            </MedievalCard>
          </div>
        </div>
      </div>
    );
  }

  // ── 2. OLED PURE BLACK SLEEP SCREEN (anti-leak while eyes are closed IRL!) ──
  if (phase === 'night_intro' || !me.isMyTurnTonight || !me.role) {
    return (
      <div className="min-h-dvh bg-black text-neutral-800 flex flex-col items-center justify-between px-6 py-10 no-select">
        <div className="font-display text-[11px] uppercase tracking-[0.3em] text-neutral-800">
          Noaptea {nightNumber}
        </div>

        <div className="text-center space-y-3">
          <Moon className="w-10 h-10 mx-auto text-neutral-800" strokeWidth={1.3} />
          <p className="font-display text-lg tracking-[0.22em] text-neutral-700">
            {phase === 'night_intro' ? 'SATUL ADOARME' : 'ȚINE OCHII ÎNCHIȘI'}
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

  // ── 3. ACTIVE TURN DURING NIGHT (Low-glare dark bronze interface + dimmed sprites!) ──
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
    <div className="min-h-dvh bg-[#06080b] text-[#e5dac4] px-4 py-6 flex flex-col justify-between">
      <div className="max-w-md w-full mx-auto space-y-4">
        <div className="flex items-center justify-between border-b border-[#c9a35b]/25 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl opacity-85">{def.icon}</span>
            <div>
              <div className="font-display text-[10px] uppercase tracking-[0.22em] text-[#c9a35b]/85 font-semibold">
                Vegherea ta · Noaptea {nightNumber}
              </div>
              <h2 className="font-display text-lg font-bold text-[#f2e4c8]">
                {roleLabel(me.role, me.instanceIndex)}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="font-mono text-2xl font-bold text-[#d9b872]/90 px-2.5 py-0.5 rounded-lg bg-[#0d1015] border border-[#c9a35b]/20">
              {view.paused ? '⏸' : `${seconds}s`}
            </div>
            <button
              type="button"
              onClick={onRequestExit}
              title="Ieși din meci"
              className="p-1.5 rounded-lg border border-[#c9a35b]/20 bg-[#0c0e13] text-[#8d8473] hover:text-red-400 hover:border-red-500/40 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {isMafia && (
          <div className="rounded-2xl bg-[#1a0a0c]/85 border border-[#a13d42]/45 p-3 space-y-2">
            <div className="text-[11px] text-[#e6b5b7] font-medium">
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
                          ? 'bg-[#4f161a]/70 border-[#b84b52]/60 text-[#fae3e4]'
                          : 'bg-black/55 border-[#c9a35b]/15 text-[#a89f8e]'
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
          <div className="flex items-center gap-2 text-xs text-[#b5aa95]">
            {me.role === 'doctor' && (
              <span className="px-2.5 py-1 rounded-lg bg-[#0d241c]/80 border border-[#3e8569]/45 text-[#a8dfca]">
                Auto-salvare rămasă: <strong>{me.selfUsesLeft}</strong>
              </span>
            )}
            {me.role === 'bodyguard' && (
              <span className="px-2.5 py-1 rounded-lg bg-[#0d241c]/80 border border-[#3e8569]/45 text-[#a8dfca]">
                Vestă rămasă: <strong>{me.selfUsesLeft}</strong>
              </span>
            )}
            {me.role === 'vigilante' && (
              <span className="px-2.5 py-1 rounded-lg bg-[#21190c]/80 border border-[#c9a35b]/35 text-[#e6cb90]">
                Gloanțe rămase: <strong>{me.usesLeft} / 3</strong>
              </span>
            )}
            {me.role === 'veteran' && (
              <span className="px-2.5 py-1 rounded-lg bg-[#21190c]/80 border border-[#c9a35b]/35 text-[#e6cb90]">
                Alerte rămase: <strong>{me.usesLeft} / 3</strong>
              </span>
            )}
          </div>
        )}

        {!me.canActTonight ? (
          <div className="rounded-2xl bg-[#0c0f14] border border-[#c9a35b]/25 p-5 text-center space-y-3">
            <Skull className="w-8 h-8 mx-auto text-[#8a7f6c]" />
            <p className="font-serif-medieval italic text-base text-[#d9ccb2]">
              {me.cannotActReasonRo}
            </p>
            <button
              type="button"
              onClick={() => void emitAck('game:night_action', { targetId: null, confirmed: true })}
              className="px-5 py-2.5 rounded-xl bg-[#141820] text-[#ede1c8] text-xs font-display font-bold tracking-wider border border-[#c9a35b]/35 hover:border-[#c9a35b]/60"
            >
              {confirmed ? 'Confirmat ✓ (Închide ochii)' : 'Am înțeles (OK)'}
            </button>
          </div>
        ) : def.targetMode === 'self_toggle' ? (
          <div className="space-y-3 pt-2">
            <p className="font-serif-medieval italic text-base text-[#d9ccb2] text-center">
              {def.actionPromptRo}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setAlertChoice(true);
                  void emitAck('game:night_action', { selfAlert: true, confirmed: true });
                }}
                className={`py-8 rounded-2xl border flex flex-col items-center gap-2 transition ${
                  alertChoice && confirmed
                    ? 'bg-[#2a1f0e] border-[#c9a35b] text-[#f7e5be]'
                    : 'bg-[#0c0f14] border-[#c9a35b]/25 text-[#ccc0a8] hover:border-[#c9a35b]/55'
                }`}
              >
                <Zap className="w-8 h-8 text-[#d9b466]" />
                <span className="font-display font-bold tracking-wider">ALERTĂ!</span>
                <span className="text-[11px] text-[#9c917d]">Ucizi orice vizitator</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAlertChoice(false);
                  void emitAck('game:night_action', { selfAlert: false, confirmed: true });
                }}
                className={`py-8 rounded-2xl border flex flex-col items-center gap-2 transition ${
                  !alertChoice && confirmed
                    ? 'bg-[#171c24] border-[#8b95a5] text-[#eef2f6]'
                    : 'bg-[#0c0f14] border-[#c9a35b]/20 text-[#ccc0a8]'
                }`}
              >
                <Shield className="w-8 h-8 text-[#8f96a3]" />
                <span className="font-display font-bold tracking-wider">DORM</span>
                <span className="text-[11px] text-[#9c917d]">Păstrezi alerta</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="font-serif-medieval italic text-base text-[#d9ccb2]">
              {def.actionPromptRo}
            </p>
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
                          ? 'bg-[#2c0e11] border-[#b84c52] text-[#fae6e7]'
                          : 'bg-[#231b0e] border-[#c9a35b] text-[#f7ebd1]'
                        : 'bg-[#0b0d12] border-[#c9a35b]/18 text-[#dbd0b9] hover:border-[#c9a35b]/45'
                    } disabled:opacity-35 disabled:pointer-events-none`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <CharacterSprite avatarId={p.avatarId} size={30} dimmed className="shrink-0" />
                      <span className="text-sm font-medium truncate">{p.name}</span>
                    </div>
                    {tag && (
                      <div className="text-[10px] text-[#d5b26b]/85 mt-1 truncate">{tag}</div>
                    )}
                    {mateVotes.length > 0 && (
                      <div className="text-[10px] text-[#e08b8f] mt-1 truncate">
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
                ? 'bg-[#102920] border-[#4d9c7d]/60 text-[#d4f2e5]'
                : isMafia && isMafiaRole(me.role)
                  ? 'bg-[#451317] border-[#b84c52]/65 text-[#fae6e7]'
                  : 'bg-[#2b2110] border-[#c9a35b]/65 text-[#f7ebd1]'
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
            <p className="text-[10px] text-center text-[#6b6457]">
              Mod Ranked: timerul continuă până la 0 ca să nu dea de gol rolurile.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
