import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  LogOut,
  ShieldAlert,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ALL_ROLES,
  INVEST_GROUPS,
  ROLES,
  getEligibleRolesForSlot,
  type ClientGameView,
  type RoleId,
} from '@nocturn/engine';
import { audioEngine } from '../lib/audio';
import { emitAck } from '../lib/socket';
import { factionBadgeClasses, factionLabelRo, roleLabel } from '../lib/ui';
import {
  AlpineBackdrop,
  CornerFiligree,
  MedievalDivider,
  MountainCrest,
  WaxSeal,
} from './MedievalChrome';

interface Props {
  view: ClientGameView;
  onRequestExit: () => void;
}

type Stage = 'rolling' | 'landed' | 'revealed' | 'hidden';

const ITEM_H = 92;
const VIEW_H = ITEM_H * 3;
const WIN_INDEX = 32;
const STRIP_LENGTH = 36;

function hashSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function factionAccentBar(role: RoleId): string {
  const f = ROLES[role].faction;
  if (f === 'mafia') return 'bg-[#a82e34]';
  if (f === 'neutral') return 'bg-[#7d49b0]';
  return 'bg-[#2c7d5e]';
}

function factionSubtleBg(role: RoleId, active: boolean): string {
  if (!active) return 'from-[#181c24] to-[#11141a] border-[#c9a35b]/15';
  const f = ROLES[role].faction;
  if (f === 'mafia') return 'from-[#331418] to-[#1c0b0e] border-[#c2555a]/65';
  if (f === 'neutral') return 'from-[#281738] to-[#160c20] border-[#a270cf]/65';
  return 'from-[#132c24] to-[#0b1b16] border-[#4ca07a]/65';
}

export function RoleRevealScreen({ view, onRequestExit }: Props) {
  const { me, players, roomCode, slots } = view;
  const myRole = me.role;

  const { strip, overshoot } = useMemo(() => {
    const fallback: RoleId = myRole ?? 'doctor';
    const seed = hashSeed(`${roomCode}:${me.id}:${fallback}:${players.length}`);
    const rng = makeRng(seed);

    const eligibleSet = new Set<RoleId>();
    for (const s of slots) {
      if (s.role) eligibleSet.add(s.role);
      else for (const r of getEligibleRolesForSlot(s)) eligibleSet.add(r);
    }
    eligibleSet.add(fallback);

    const pool = eligibleSet.size > 0 ? [...eligibleSet] : [...ALL_ROLES];
    const others = pool.filter((r) => r !== fallback);

    const list: RoleId[] = [];
    for (let i = 0; i < STRIP_LENGTH; i++) {
      if (i === WIN_INDEX) {
        list.push(fallback);
        continue;
      }
      let candidate = pool[Math.floor(rng() * pool.length)];
      let guard = 0;
      while (pool.length > 1 && candidate === list[i - 1] && guard < 12) {
        candidate = pool[Math.floor(rng() * pool.length)];
        guard++;
      }
      list.push(candidate);
    }

    const dramaticPool = others.filter(
      (r) =>
        r === 'godfather' ||
        r === 'jester' ||
        r === 'serial_killer' ||
        r === 'blackmailer' ||
        r === 'vigilante',
    );
    const neighborPool = dramaticPool.length > 0 ? dramaticPool : others;
    if (neighborPool.length > 0) {
      const above = neighborPool[Math.floor(rng() * neighborPool.length)];
      list[WIN_INDEX - 1] = above;
      const belowChoices = neighborPool.filter((r) => r !== above);
      list[WIN_INDEX + 1] =
        belowChoices.length > 0
          ? belowChoices[Math.floor(rng() * belowChoices.length)]
          : (others.find((r) => r !== above) ?? above);
    }

    const ov = 0.22 + rng() * 0.14;
    return { strip: list, overshoot: ov };
  }, [myRole, roomCode, me.id, players.length, slots]);

  const [stage, setStage] = useState<Stage>('rolling');
  const [scrollIdx, setScrollIdx] = useState<number>(1);
  const [sfxOn, setSfxOn] = useState<boolean>(true);
  const [holding, setHolding] = useState<boolean>(false);

  const sfxRef = useRef<boolean>(sfxOn);
  sfxRef.current = sfxOn;

  useEffect(() => {
    if (!myRole) return;

    setStage('rolling');
    setScrollIdx(1);

    let rafId: number | null = null;
    let landedTimer: number | null = null;
    let lastTickIdx = 1;

    const startDelay = window.setTimeout(() => {
      if (sfxRef.current) audioEngine.playWheelSpinStart();

      const startIdx = 1;
      const peakIdx = WIN_INDEX + overshoot;
      const durationMs = 4300;
      const settleSplit = 0.87;
      const t0 = performance.now();

      const frame = (now: number) => {
        const elapsed = now - t0;
        const t = Math.min(1, elapsed / durationMs);

        let cur: number;
        if (t <= settleSplit) {
          const u = t / settleSplit;
          const eased = 1 - Math.pow(1 - u, 4.1);
          cur = startIdx + (peakIdx - startIdx) * eased;
        } else {
          const v = (t - settleSplit) / (1 - settleSplit);
          const back = 1 - Math.pow(1 - v, 2.6);
          cur = peakIdx - overshoot * back;
        }

        setScrollIdx(cur);

        const rounded = Math.round(cur);
        if (rounded !== lastTickIdx) {
          lastTickIdx = rounded;
          if (sfxRef.current) audioEngine.playWheelTick(t);
          if (t > 0.58 && view.settings.vibrateOnWake) {
            audioEngine.vibrateTick(t > 0.84 ? 12 : 6);
          }
        }

        if (t < 1) {
          rafId = requestAnimationFrame(frame);
        } else {
          setScrollIdx(WIN_INDEX);
          setStage('landed');
          if (sfxRef.current) audioEngine.playWheelWin();
          if (view.settings.vibrateOnWake) audioEngine.vibrateTick(24);
          landedTimer = window.setTimeout(() => {
            setStage('revealed');
          }, 1050);
        }
      };

      rafId = requestAnimationFrame(frame);
    }, 260);

    return () => {
      window.clearTimeout(startDelay);
      if (rafId) cancelAnimationFrame(rafId);
      if (landedTimer) window.clearTimeout(landedTimer);
    };
  }, [myRole, overshoot, roomCode, me.id, view.settings.vibrateOnWake]);

  if (!myRole) return null;

  const def = ROLES[myRole];
  const group = INVEST_GROUPS[def.investGroupId];
  const readyCount = players.filter((p) => p.ready).length;

  const panelTone =
    def.faction === 'mafia'
      ? 'panel-crimson'
      : def.faction === 'town'
        ? 'panel-emerald'
        : 'panel-amethyst';

  const sealTone =
    def.faction === 'mafia' ? 'crimson' : def.faction === 'town' ? 'emerald' : 'amethyst';

  const showTumbler = stage === 'rolling' || stage === 'landed';
  const minVis = Math.max(0, Math.floor(scrollIdx) - 2);
  const maxVis = Math.min(strip.length - 1, Math.ceil(scrollIdx) + 2);
  const visibleIndices: number[] = [];
  for (let i = minVis; i <= maxVis; i++) visibleIndices.push(i);

  return (
    <div className="relative min-h-dvh overflow-hidden flex flex-col justify-between px-4 py-6">
      <AlpineBackdrop scene="dusk" />

      {/* Top Header + exit & audio toggles */}
      <div className="relative z-10 max-w-md w-full mx-auto text-center space-y-1">
        <button
          type="button"
          onClick={onRequestExit}
          className="absolute left-0 top-0 p-2 rounded-full btn-medieval-stone hover:text-red-300 hover:border-red-500/50"
          title="Ieși din meci (oprește jocul pentru toți)"
        >
          <LogOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setSfxOn((s) => !s)}
          className="absolute right-0 top-0 p-2 rounded-full btn-medieval-stone"
          title="Sunet (identic pentru toate facțiunile)"
        >
          {sfxOn ? (
            <Volume2 className="w-4 h-4 text-[#ebd29b]" />
          ) : (
            <VolumeX className="w-4 h-4 text-[#7c7260]" />
          )}
        </button>

        <div className="font-display text-[10px] uppercase tracking-[0.28em] text-[#e5c888] font-bold">
          ✦ Pecetea Destinului ✦
        </div>
        <h2 className="font-display text-2xl sm:text-[1.7rem] font-bold text-brass-glow px-10">
          {stage === 'rolling' && 'Se scrie soarta ta...'}
          {stage === 'landed' && def.name}
          {stage === 'revealed' && 'Rolul tău secret'}
          {stage === 'hidden' && 'Carte pecetluită'}
        </h2>
        <p className="font-serif-medieval italic text-base text-[#dfd1b5]/85">
          {stage === 'rolling' && 'Ferește ecranul de privirile celorlalți.'}
          {stage === 'landed' && `${factionLabelRo(def.faction)} · ${def.categoryLabelRo}`}
          {stage === 'revealed' && 'Apasă „Ascunde” după ce citești ca să nu vadă nimeni.'}
          {stage === 'hidden' && 'Ține apăsat pe carte dacă vrei să revezi rolul.'}
        </p>
      </div>

      {/* CENTER STAGE: CARVED OAK & BRASS 3-ROW TUMBLER OR ILLUMINATED ROLE CARD */}
      <div className="relative z-10 max-w-md w-full mx-auto my-4 flex flex-col items-center">
        {showTumbler ? (
          <div className="w-full max-w-[368px] space-y-4">
            <div className="relative rounded-3xl p-2.5 panel-hearth">
              <CornerFiligree size={18} />

              <div
                className="relative w-full overflow-hidden rounded-2xl bg-[#0c0f15] border border-[#c9a35b]/30 shadow-inner"
                style={{ height: `${VIEW_H}px`, perspective: '720px' }}
              >
                {visibleIndices.map((idx) => {
                  const role = strip[idx];
                  const rDef = ROLES[role];
                  const delta = idx - scrollIdx;
                  const absD = Math.abs(delta);
                  const yTop = (1 + delta) * ITEM_H;
                  const scale = 1 - Math.min(1.2, absD) * 0.11;
                  const rotX = -delta * 25;
                  const isCenterLocked = stage === 'landed' && idx === WIN_INDEX;
                  const isNearCenter = absD < 0.35;
                  const opacity =
                    stage === 'landed' && idx !== WIN_INDEX
                      ? 0.14
                      : Math.max(0.08, 1 - absD * 0.62);

                  return (
                    <div
                      key={idx}
                      className="absolute inset-x-3 flex items-center"
                      style={{
                        top: 0,
                        height: `${ITEM_H}px`,
                        transform: `translate3d(0, ${yTop.toFixed(2)}px, 0) rotateX(${rotX.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
                        opacity,
                        transformOrigin: '50% 50%',
                        willChange: 'transform, opacity',
                      }}
                    >
                      <div
                        className={`w-full h-[76px] rounded-xl border bg-gradient-to-r px-4 flex items-center gap-3.5 relative overflow-hidden transition-colors duration-200 ${factionSubtleBg(
                          role,
                          isCenterLocked || isNearCenter,
                        )}`}
                      >
                        <span
                          className={`absolute left-0 inset-y-2.5 w-1 rounded-r-full ${factionAccentBar(role)}`}
                        />

                        <span className="text-3xl leading-none shrink-0 ml-1 drop-shadow">
                          {rDef.icon}
                        </span>

                        <div className="min-w-0 text-left flex-1">
                          <div className="font-display text-lg font-bold tracking-wide text-[#f6ecd6] truncate">
                            {rDef.name}
                          </div>
                          <div className="font-serif-medieval italic text-xs text-[#c5b69a] truncate">
                            {factionLabelRo(rDef.faction)} · {rDef.categoryLabelRo}
                          </div>
                        </div>

                        {isCenterLocked && (
                          <span className="font-display text-[9.5px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-[#c9a35b]/20 text-[#f5dfb0] border border-[#d5b26b]/50 shrink-0">
                            Ales
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Soft curved cylinder fade masks */}
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-[92px] z-10"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(12,15,21,0.97) 0%, rgba(12,15,21,0.58) 58%, rgba(12,15,21,0) 100%)',
                  }}
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[92px] z-10"
                  style={{
                    background:
                      'linear-gradient(0deg, rgba(12,15,21,0.97) 0%, rgba(12,15,21,0.58) 58%, rgba(12,15,21,0) 100%)',
                  }}
                />

                {/* Engraved brass center selection hairlines */}
                <div
                  className={`pointer-events-none absolute inset-x-0 z-20 transition-colors duration-300 border-y ${
                    stage === 'landed'
                      ? 'border-[#e6c478]/85 bg-[#e6c478]/[0.05]'
                      : 'border-[#c9a35b]/50'
                  }`}
                  style={{ top: `${ITEM_H}px`, height: `${ITEM_H}px` }}
                >
                  <span
                    className={`absolute left-0 top-1/2 -translate-y-1/2 w-0 h-0 border-y-[6px] border-y-transparent border-l-[7px] transition-colors ${
                      stage === 'landed' ? 'border-l-[#f0d592]' : 'border-l-[#c9a35b]/80'
                    }`}
                  />
                  <span
                    className={`absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-y-[6px] border-y-transparent border-r-[7px] transition-colors ${
                      stage === 'landed' ? 'border-r-[#f0d592]' : 'border-r-[#c9a35b]/80'
                    }`}
                  />
                </div>
              </div>
            </div>

            <MedievalDivider
              label={stage === 'rolling' ? 'Încetinește' : 'Pecetluit'}
              className="max-w-[220px] mx-auto opacity-80"
            />
          </div>
        ) : stage === 'revealed' ? (
          /* ILLUMINATED MEDIEVAL ROLE CARD */
          <div
            className={`relative w-full overflow-hidden rounded-3xl p-5 ${panelTone} anim-reveal-soft space-y-3.5`}
          >
            <CornerFiligree size={18} />
            <div
              className="pointer-events-none absolute inset-y-0 w-1/3 anim-foil-once"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(235,210,155,0.22) 50%, transparent 100%)',
              }}
            />

            <div className="relative text-center space-y-2 pt-1">
              <div className="inline-flex items-center justify-center relative">
                <WaxSeal tone={sealTone} glyph={def.icon} size={64} />
              </div>
              <div>
                <span
                  className={`inline-block font-display text-[10px] font-bold uppercase tracking-[0.2em] px-3 py-0.5 rounded-full border ${factionBadgeClasses(def.faction)}`}
                >
                  {factionLabelRo(def.faction)} · {def.categoryLabelRo}
                </span>
              </div>
              <h3 className="font-crest text-3xl font-bold text-brass-glow tracking-wide">
                {roleLabel(myRole, me.instanceIndex)}
              </h3>
              {me.instanceIndex && (
                <p className="text-xs text-[#f0d391] font-semibold">
                  Te vei trezi separat, când naratorul strigă „{def.name} number {me.instanceIndex}”!
                </p>
              )}
              <p className="font-serif-medieval italic text-base text-[#ede2cc]">
                {def.shortSummaryRo}
              </p>
            </div>

            <MedievalDivider />

            <ul className="relative space-y-1.5 font-serif-medieval text-[15px] leading-snug text-[#e6dac3] bg-black/35 rounded-xl p-3.5 border border-[#c9a35b]/20">
              {def.rulesRo.map((rule, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-[#d5b26b] text-xs mt-1">◆</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>

            {me.mafiaTeam.length > 0 && (
              <div className="relative rounded-xl bg-[#3d1014]/75 border border-[#c2555a]/50 p-3 space-y-1.5">
                <div className="font-display text-[10px] font-bold uppercase tracking-[0.2em] text-[#f5b7b7]">
                  ✦ Frăția ta (Mafia)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {me.mafiaTeam.map((m) => (
                    <span
                      key={m.playerId}
                      className="text-xs px-2.5 py-1 rounded-lg bg-black/40 border border-[#b8464c]/45 text-[#fce2e2] font-medium"
                    >
                      {m.playerName} — {ROLES[m.role].name}
                      {m.playerId === me.id ? ' (Tu)' : ''}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {myRole === 'executioner' && me.exeTargetName && (
              <div className="relative rounded-xl bg-[#2a153d]/80 border border-[#a270cf]/50 p-3 flex items-center gap-3">
                <ShieldAlert className="w-5 h-5 text-[#dfbfff] shrink-0" />
                <div className="text-xs text-[#f1e4ff]">
                  Mandatul tău secret:{' '}
                  <strong className="font-display text-sm text-white">{me.exeTargetName}</strong>
                  <div className="font-serif-medieval italic text-sm text-[#d9bdf7]">
                    Convinge satul să îl voteze Guilty ziua!
                  </div>
                </div>
              </div>
            )}

            <div className="relative flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-[#c2b399] truncate">
                Invest: <strong className="text-[#f2e4c7]">{group.label}</strong>
              </span>
              <button
                type="button"
                onClick={() => setStage('hidden')}
                className="shrink-0 inline-flex items-center gap-1.5 font-display text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg btn-medieval-stone"
              >
                <EyeOff className="w-3.5 h-3.5" />
                Ascunde
              </button>
            </div>
          </div>
        ) : (
          /* SEALED CARD BACK (Hold to peek!) */
          <div
            onPointerDown={() => setHolding(true)}
            onPointerUp={() => setHolding(false)}
            onPointerLeave={() => setHolding(false)}
            onPointerCancel={() => setHolding(false)}
            onContextMenu={(e) => e.preventDefault()}
            className={`no-select relative w-full cursor-pointer rounded-3xl p-6 transition-all duration-200 ${
              holding ? panelTone : 'panel-hearth hover:brightness-105'
            }`}
          >
            <CornerFiligree size={18} />
            {!holding ? (
              <div className="py-10 text-center space-y-3.5">
                <div className="flex justify-center opacity-90">
                  <MountainCrest size={76} />
                </div>
                <MedievalDivider className="max-w-[180px] mx-auto" />
                <div>
                  <div className="font-display text-lg font-bold text-[#f4e2bc] flex items-center justify-center gap-2">
                    <Eye className="w-4 h-4 text-[#d5b26b]" />
                    Ține apăsat pentru rol
                  </div>
                  <p className="font-serif-medieval italic text-sm text-[#bfb198] mt-0.5">
                    Se pecetluiește la loc când ridici degetul.
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-2 py-4">
                <div className="flex justify-center">
                  <WaxSeal tone={sealTone} glyph={def.icon} size={58} />
                </div>
                <span
                  className={`inline-block font-display text-[10px] font-bold uppercase tracking-widest px-3 py-0.5 rounded-full border ${factionBadgeClasses(def.faction)}`}
                >
                  {factionLabelRo(def.faction)} · {def.categoryLabelRo}
                </span>
                <h3 className="font-crest text-3xl font-bold text-brass-glow">
                  {roleLabel(myRole, me.instanceIndex)}
                </h3>
                <p className="font-serif-medieval italic text-base text-[#e6dac2] max-w-xs mx-auto">
                  {def.shortSummaryRo}
                </p>
                {me.mafiaTeam.length > 0 && (
                  <div className="pt-2 flex flex-wrap justify-center gap-1">
                    {me.mafiaTeam.map((m) => (
                      <span
                        key={m.playerId}
                        className="text-[11px] px-2 py-0.5 rounded bg-black/45 text-[#fce2e2] border border-[#b8464c]/45"
                      >
                        {m.playerName} ({ROLES[m.role].name})
                      </span>
                    ))}
                  </div>
                )}
                {myRole === 'executioner' && me.exeTargetName && (
                  <div className="pt-1 text-xs text-[#e3c7ff]">
                    Ținta ta: <strong>{me.exeTargetName}</strong>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Ready Bar */}
      <div className="relative z-10 max-w-md w-full mx-auto space-y-2 pb-safe">
        <div className="text-center font-serif-medieval italic text-sm text-[#d4c6ab]">
          Pregătiți:{' '}
          <strong className="font-mono not-italic text-[#f0d391]">
            {readyCount} / {players.length}
          </strong>
        </div>
        <button
          type="button"
          disabled={showTumbler}
          onClick={() => {
            if (stage === 'revealed') setStage('hidden');
            void emitAck('game:ready');
          }}
          className={`w-full py-3.5 rounded-xl font-display font-bold tracking-[0.14em] uppercase text-sm flex items-center justify-center gap-2 disabled:opacity-40 ${
            me.ready ? 'btn-medieval-pine' : 'btn-medieval-primary'
          }`}
        >
          <Check className="w-4 h-4" />
          {showTumbler
            ? 'Se alege rolul...'
            : me.ready
              ? 'Ești pregătit (așteptăm satul...)'
              : 'Sunt gata'}
        </button>

        {me.isHost && stage !== 'rolling' && (
          <button
            type="button"
            onClick={() => void emitAck('host:skip')}
            className="w-full py-2 rounded-xl text-xs text-[#c2b399] hover:text-[#f4e6c9] flex items-center justify-center gap-1.5"
          >
            <SkipForward className="w-3.5 h-3.5" />
            Host: Treci direct la Noaptea 1
          </button>
        )}
      </div>
    </div>
  );
}
