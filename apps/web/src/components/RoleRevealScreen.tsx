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

interface Props {
  view: ClientGameView;
  onRequestExit: () => void;
}

type Stage = 'rolling' | 'landed' | 'revealed' | 'hidden';

const ITEM_H = 92;
const VIEW_H = ITEM_H * 3; // Shows top, center (active), and bottom rows cleanly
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
  if (f === 'mafia') return 'bg-red-700/80';
  if (f === 'neutral') return 'bg-purple-600/80';
  return 'bg-emerald-700/80';
}

function factionSubtleBg(role: RoleId, active: boolean): string {
  if (!active) return 'from-[#141720] to-[#0f1219] border-stone-800/80';
  const f = ROLES[role].faction;
  if (f === 'mafia') return 'from-[#291115] to-[#160a0d] border-red-700/65';
  if (f === 'neutral') return 'from-[#221430] to-[#130b1c] border-purple-600/65';
  return 'from-[#102620] to-[#0a1714] border-emerald-700/65';
}

export function RoleRevealScreen({ view, onRequestExit }: Props) {
  const { me, players, roomCode, slots } = view;
  const myRole = me.role;

  // Build deterministic vertical reel strip from eligible roles in this match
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
      // Avoid repeating the exact same role back-to-back
      let candidate = pool[Math.floor(rng() * pool.length)];
      let guard = 0;
      while (pool.length > 1 && candidate === list[i - 1] && guard < 12) {
        candidate = pool[Math.floor(rng() * pool.length)];
        guard++;
      }
      list.push(candidate);
    }

    // Place dramatic roles immediately above & below WIN_INDEX for suspenseful near-miss!
    const dramaticPool = others.filter(
      (r) => r === 'godfather' || r === 'jester' || r === 'serial_killer' || r === 'blackmailer' || r === 'vigilante',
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

    // Subtle mechanical detent overshoot past center before settling onto WIN_INDEX
    const ov = 0.22 + rng() * 0.14;
    return { strip: list, overshoot: ov };
  }, [myRole, roomCode, me.id, players.length, slots]);

  const [stage, setStage] = useState<Stage>('rolling');
  const [scrollIdx, setScrollIdx] = useState<number>(1);
  const [sfxOn, setSfxOn] = useState<boolean>(true);
  const [holding, setHolding] = useState<boolean>(false);

  const sfxRef = useRef<boolean>(sfxOn);
  sfxRef.current = sfxOn;

  // Auto-start the vertical role tumbler immediately when role_reveal opens!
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
      const settleSplit = 0.87; // 87% deceleration to slight overshoot, 13% smooth settle back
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
          if (sfxRef.current) audioEngine.playWheelWin(); // Faction-neutral antique bronze chord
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

  const borderGlow =
    def.faction === 'mafia'
      ? 'border-red-700/75 shadow-[0_0_40px_rgba(153,27,27,0.32)]'
      : def.faction === 'town'
        ? 'border-emerald-700/75 shadow-[0_0_40px_rgba(6,95,70,0.3)]'
        : 'border-purple-600/75 shadow-[0_0_40px_rgba(107,33,168,0.35)]';

  const showTumbler = stage === 'rolling' || stage === 'landed';
  const minVis = Math.max(0, Math.floor(scrollIdx) - 2);
  const maxVis = Math.min(strip.length - 1, Math.ceil(scrollIdx) + 2);
  const visibleIndices: number[] = [];
  for (let i = minVis; i <= maxVis; i++) visibleIndices.push(i);

  return (
    <div className="min-h-dvh bg-noir relative overflow-hidden flex flex-col justify-between px-4 py-6">
      {/* Subtle candlelit backdrop */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(180, 132, 58, 0.09) 0%, rgba(10, 10, 14, 0.08) 45%, rgba(0, 0, 0, 0.65) 100%)',
        }}
      />

      {/* Top Header + subtle exit & audio toggles */}
      <div className="relative z-10 max-w-md w-full mx-auto text-center space-y-1">
        <button
          type="button"
          onClick={onRequestExit}
          className="absolute left-0 top-0 p-2 rounded-full bg-black/45 border border-stone-800/90 text-stone-400 hover:text-red-300 hover:border-red-500/45 transition"
          title="Ieși din meci (oprește jocul pentru toți)"
        >
          <LogOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setSfxOn((s) => !s)}
          className="absolute right-0 top-0 p-2 rounded-full bg-black/45 border border-stone-800/90 text-stone-400 hover:text-amber-200 hover:border-amber-600/40 transition"
          title="Sunet (identic pentru toate facțiunile)"
        >
          {sfxOn ? (
            <Volume2 className="w-4 h-4 text-amber-300/85" />
          ) : (
            <VolumeX className="w-4 h-4 text-stone-600" />
          )}
        </button>

        <div className="text-[11px] uppercase tracking-[0.28em] text-amber-400/80 font-semibold">
          Distribuire Rol
        </div>
        <h2 className="font-display text-2xl font-bold text-stone-100 px-10">
          {stage === 'rolling' && 'Se alege rolul tău...'}
          {stage === 'landed' && def.name}
          {stage === 'revealed' && 'Rolul tău secret'}
          {stage === 'hidden' && 'Rol ascuns'}
        </h2>
        <p className="text-xs text-stone-400">
          {stage === 'rolling' && 'Ferește ecranul de privirile celorlalți.'}
          {stage === 'landed' && `${factionLabelRo(def.faction)} · ${def.categoryLabelRo}`}
          {stage === 'revealed' && 'Apasă „Ascunde” după ce citești ca să nu vadă nimeni.'}
          {stage === 'hidden' && 'Ține apăsat pe carte dacă vrei să revezi rolul.'}
        </p>
      </div>

      {/* CENTER STAGE: ANTIQUE VERTICAL 3-ROW TUMBLER OR ROLE CARD */}
      <div className="relative z-10 max-w-md w-full mx-auto my-4 flex flex-col items-center">
        {showTumbler ? (
          <div className="w-full max-w-[360px] space-y-4">
            {/* Carved dark obsidian & antique bronze vertical frame */}
            <div className="relative rounded-3xl p-2 bg-gradient-to-b from-[#231b14] via-[#131012] to-[#231b14] border border-amber-700/45 shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(226,196,131,0.2)]">
              {/* Inner curved viewport (top / center / bottom rows) */}
              <div
                className="relative w-full overflow-hidden rounded-2xl bg-[#090b10] border border-black/90"
                style={{ height: `${VIEW_H}px`, perspective: '720px' }}
              >
                {/* Visible cards along the curved vertical cylinder */}
                {visibleIndices.map((idx) => {
                  const role = strip[idx];
                  const rDef = ROLES[role];
                  const delta = idx - scrollIdx; // 0 = center, -1 = top, +1 = bottom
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
                        {/* Quiet vertical faction stripe */}
                        <span
                          className={`absolute left-0 inset-y-2.5 w-1 rounded-r-full ${factionAccentBar(role)}`}
                        />

                        <span className="text-3xl leading-none shrink-0 ml-1 drop-shadow">
                          {rDef.icon}
                        </span>

                        <div className="min-w-0 text-left flex-1">
                          <div className="font-display text-lg font-bold tracking-wide text-stone-100 truncate">
                            {rDef.name}
                          </div>
                          <div className="text-[11px] text-stone-400 truncate">
                            {factionLabelRo(rDef.faction)} · {rDef.categoryLabelRo}
                          </div>
                        </div>

                        {isCenterLocked && (
                          <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-amber-500/15 text-amber-200 border border-amber-500/35 shrink-0">
                            Ales
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Soft top & bottom cylinder depth fade masks */}
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-[92px] z-10"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(9,11,16,0.96) 0%, rgba(9,11,16,0.58) 58%, rgba(9,11,16,0) 100%)',
                  }}
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[92px] z-10"
                  style={{
                    background:
                      'linear-gradient(0deg, rgba(9,11,16,0.96) 0%, rgba(9,11,16,0.58) 58%, rgba(9,11,16,0) 100%)',
                  }}
                />

                {/* Antique bronze center selection hairlines */}
                <div
                  className={`pointer-events-none absolute inset-x-0 z-20 transition-colors duration-300 border-y ${
                    stage === 'landed'
                      ? 'border-amber-400/75 bg-amber-400/[0.04]'
                      : 'border-amber-700/50'
                  }`}
                  style={{ top: `${ITEM_H}px`, height: `${ITEM_H}px` }}
                >
                  {/* Left & right small bronze chevron notches */}
                  <span
                    className={`absolute left-0 top-1/2 -translate-y-1/2 w-0 h-0 border-y-[6px] border-y-transparent border-l-[7px] transition-colors ${
                      stage === 'landed' ? 'border-l-amber-300' : 'border-l-amber-600/80'
                    }`}
                  />
                  <span
                    className={`absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-y-[6px] border-y-transparent border-r-[7px] transition-colors ${
                      stage === 'landed' ? 'border-r-amber-300' : 'border-r-amber-600/80'
                    }`}
                  />
                </div>
              </div>
            </div>

            <div className="text-center text-xs text-stone-500 h-5">
              {stage === 'rolling' ? 'Încetinește...' : 'Se deschid detaliile rolului...'}
            </div>
          </div>
        ) : stage === 'revealed' ? (
          /* CLEAN NOIR ROLE CARD (single subtle shimmer on entry) */
          <div
            className={`relative w-full overflow-hidden rounded-3xl p-5 bg-gradient-to-b from-[#161923] to-[#0d1017] border-2 ${borderGlow} anim-reveal-soft space-y-3.5`}
          >
            <div
              className="pointer-events-none absolute inset-y-0 w-1/3 anim-foil-once"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(226,196,131,0.22) 50%, transparent 100%)',
              }}
            />

            <div className="relative text-center space-y-2">
              <div className="text-5xl drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)]">{def.icon}</div>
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
                  Te vei trezi separat, când naratorul strigă „{def.name} number {me.instanceIndex}”!
                </p>
              )}
              <p className="text-sm text-stone-300">{def.shortSummaryRo}</p>
            </div>

            <ul className="relative space-y-1.5 text-xs text-stone-300 bg-black/45 rounded-2xl p-3.5 border border-stone-800">
              {def.rulesRo.map((rule, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-amber-400">•</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>

            {me.mafiaTeam.length > 0 && (
              <div className="relative rounded-2xl bg-red-950/45 border border-red-700/50 p-3 space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-red-300">
                  Echipa ta Mafia
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {me.mafiaTeam.map((m) => (
                    <span
                      key={m.playerId}
                      className="text-xs px-2.5 py-1 rounded-lg bg-red-950/80 border border-red-700/40 text-red-100 font-medium"
                    >
                      {m.playerName} — {ROLES[m.role].name}
                      {m.playerId === me.id ? ' (Tu)' : ''}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {myRole === 'executioner' && me.exeTargetName && (
              <div className="relative rounded-2xl bg-purple-950/45 border border-purple-600/45 p-3 flex items-center gap-3">
                <ShieldAlert className="w-5 h-5 text-purple-300 shrink-0" />
                <div className="text-xs text-purple-100">
                  Ținta ta secretă:{' '}
                  <strong className="text-base text-purple-200">{me.exeTargetName}</strong>
                  <div className="text-purple-300/80">Convinge orașul să îl voteze Guilty ziua!</div>
                </div>
              </div>
            )}

            <div className="relative flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-stone-400 truncate">
                Invest: <strong className="text-stone-200">{group.label}</strong>
              </span>
              <button
                type="button"
                onClick={() => setStage('hidden')}
                className="shrink-0 inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-700 text-stone-200 hover:border-amber-500/50"
              >
                <EyeOff className="w-3.5 h-3.5" />
                Ascunde
              </button>
            </div>
          </div>
        ) : (
          /* HIDDEN PRIVACY CARD (Hold to peek again) */
          <div
            onPointerDown={() => setHolding(true)}
            onPointerUp={() => setHolding(false)}
            onPointerLeave={() => setHolding(false)}
            onPointerCancel={() => setHolding(false)}
            onContextMenu={(e) => e.preventDefault()}
            className={`no-select w-full cursor-pointer rounded-3xl p-6 transition-all duration-200 border-2 ${
              holding
                ? `bg-[#12151f] ${borderGlow}`
                : 'card-noir border-amber-600/30 hover:border-amber-500/55'
            }`}
          >
            {!holding ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full mx-auto bg-amber-500/10 border border-amber-500/35 flex items-center justify-center">
                  <Eye className="w-7 h-7 text-amber-300/90" />
                </div>
                <div>
                  <div className="font-display text-xl font-bold text-amber-100">
                    Ține apăsat ca să revezi rolul
                  </div>
                  <p className="text-xs text-stone-400 mt-1">
                    Se ascunde automat când ridici degetul.
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-2 py-4">
                <div className="text-5xl">{def.icon}</div>
                <span
                  className={`inline-block text-[11px] font-bold uppercase tracking-widest px-3 py-0.5 rounded-full border ${factionBadgeClasses(def.faction)}`}
                >
                  {factionLabelRo(def.faction)} · {def.categoryLabelRo}
                </span>
                <h3 className="font-display text-3xl font-extrabold text-white">
                  {roleLabel(myRole, me.instanceIndex)}
                </h3>
                <p className="text-xs text-stone-300 max-w-xs mx-auto">{def.shortSummaryRo}</p>
                {me.mafiaTeam.length > 0 && (
                  <div className="pt-2 flex flex-wrap justify-center gap-1">
                    {me.mafiaTeam.map((m) => (
                      <span
                        key={m.playerId}
                        className="text-[11px] px-2 py-0.5 rounded bg-red-950/80 text-red-100 border border-red-700/45"
                      >
                        {m.playerName} ({ROLES[m.role].name})
                      </span>
                    ))}
                  </div>
                )}
                {myRole === 'executioner' && me.exeTargetName && (
                  <div className="pt-1 text-xs text-purple-200">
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
        <div className="text-center text-xs text-stone-400">
          Gata de joc: <strong className="text-amber-300">{readyCount} / {players.length}</strong>
        </div>
        <button
          type="button"
          disabled={showTumbler}
          onClick={() => {
            if (stage === 'revealed') setStage('hidden');
            void emitAck('game:ready');
          }}
          className={`w-full py-3.5 rounded-2xl font-display font-bold tracking-wider text-base flex items-center justify-center gap-2 border transition active:scale-[0.98] disabled:opacity-40 ${
            me.ready
              ? 'bg-emerald-950/75 text-emerald-200 border-emerald-600/50'
              : 'bg-gradient-to-r from-amber-800 to-red-900 text-amber-50 border-amber-500/45 shadow-lg'
          }`}
        >
          <Check className="w-5 h-5" />
          {showTumbler
            ? 'Se alege rolul...'
            : me.ready
              ? 'Ești gata! (Așteptăm restul...)'
              : 'Sunt gata!'}
        </button>

        {me.isHost && stage !== 'rolling' && (
          <button
            type="button"
            onClick={() => void emitAck('host:skip')}
            className="w-full py-2 rounded-xl text-xs text-stone-400 hover:text-stone-200 flex items-center justify-center gap-1.5"
          >
            <SkipForward className="w-3.5 h-3.5" />
            Host: Treci direct la Noaptea 1
          </button>
        )}
      </div>
    </div>
  );
}
