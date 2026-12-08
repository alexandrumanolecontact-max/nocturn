import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Compass,
  Eye,
  EyeOff,
  LogOut,
  RotateCw,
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

type Stage = 'ready_to_spin' | 'spinning' | 'landed' | 'revealed' | 'hidden';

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

function polar(cx: number, cy: number, r: number, degFromTop: number): { x: number; y: number } {
  const rad = ((degFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function buildWedgePath(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  startDeg: number,
  endDeg: number,
): string {
  const p1 = polar(cx, cy, rOuter, startDeg);
  const p2 = polar(cx, cy, rOuter, endDeg);
  const p3 = polar(cx, cy, rInner, endDeg);
  const p4 = polar(cx, cy, rInner, startDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

/** Muted, atmospheric Town of Salem velvet palette (no neon/flashy tones). */
function wedgePalette(role: RoleId, index: number): [string, string] {
  const faction = ROLES[role].faction;
  const alt = index % 2 === 0;
  if (faction === 'mafia') {
    return alt ? ['#5e181e', '#2b090d'] : ['#4a1217', '#21070a'];
  }
  if (faction === 'neutral') {
    return alt ? ['#43235e', '#1e0e2d'] : ['#351b4b', '#170a23'];
  }
  return alt ? ['#174238', '#0a1f1a'] : ['#11342c', '#081915'];
}

function shortWheelName(role: RoleId): string {
  switch (role) {
    case 'serial_killer':
      return 'Serial K.';
    case 'investigator':
      return 'Invest.';
    case 'executioner':
      return 'Execut.';
    case 'blackmailer':
      return 'Blackm.';
    case 'consigliere':
      return 'Consig.';
    case 'bodyguard':
      return 'Bodyg.';
    default:
      return ROLES[role].name;
  }
}

const COMPASS_NOTCHES = 36;

export function RoleRevealScreen({ view, onRequestExit }: Props) {
  const { me, players, roomCode, slots } = view;
  const myRole = me.role;

  // Deterministic 8..12 balanced wheel slices based on actual match roles
  const { wedges, winIndex, nearMissJitter } = useMemo(() => {
    const fallback: RoleId = myRole ?? 'doctor';
    const seed = hashSeed(`${roomCode}:${me.id}:${fallback}:${players.length}`);
    const rng = makeRng(seed);

    const eligibleSet = new Set<RoleId>();
    for (const s of slots) {
      if (s.role) eligibleSet.add(s.role);
      else for (const r of getEligibleRolesForSlot(s)) eligibleSet.add(r);
    }
    eligibleSet.add(fallback);

    let unique = [...eligibleSet];
    if (unique.length === 0) unique = [...ALL_ROLES];

    if (unique.length > 12) {
      const others = unique.filter((r) => r !== fallback);
      const priority: RoleId[] = [
        'godfather',
        'jester',
        'serial_killer',
        'blackmailer',
        'consigliere',
        'doctor',
        'sheriff',
        'investigator',
        'vigilante',
        'mayor',
        'veteran',
        'executioner',
      ];
      others.sort((a, b) => {
        const pa = priority.indexOf(a);
        const pb = priority.indexOf(b);
        return (pa === -1 ? 99 : pa) - (pb === -1 ? 99 : pb);
      });
      unique = [fallback, ...others.slice(0, 11)];
    }

    let list = [...unique];
    while (list.length < 8) {
      list = [...list, ...unique];
    }
    if (list.length > 12) list = list.slice(0, 12);

    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }

    // Place a dramatic role beside the winning slice for quiet near-miss suspense
    const wIdx = list.indexOf(fallback);
    const dramatic = list.findIndex(
      (r, idx) =>
        idx !== wIdx &&
        (r === 'godfather' || r === 'jester' || r === 'serial_killer') &&
        r !== fallback,
    );
    if (dramatic !== -1 && list.length >= 6) {
      const nextIdx = (wIdx + 1) % list.length;
      [list[dramatic], list[nextIdx]] = [list[nextIdx], list[dramatic]];
    }

    const dir = rng() < 0.5 ? 1 : -1;
    const jitter = dir * (0.16 + rng() * 0.16);

    return { wedges: list, winIndex: list.indexOf(fallback), nearMissJitter: jitter };
  }, [myRole, roomCode, me.id, players.length, slots]);

  const sliceDeg = 360 / wedges.length;

  const [stage, setStage] = useState<Stage>('ready_to_spin');
  const [angle, setAngle] = useState<number>(0);
  const [flapperDeg, setFlapperDeg] = useState<number>(0);
  const [sfxOn, setSfxOn] = useState<boolean>(true);
  const [holding, setHolding] = useState<boolean>(false);
  const [hasSpun, setHasSpun] = useState<boolean>(false);

  const rafRef = useRef<number | null>(null);
  const lastPegRef = useRef<number>(0);
  const flapperTimeoutRef = useRef<number | null>(null);
  const landedTimeoutRef = useRef<number | null>(null);
  const sfxRef = useRef<boolean>(sfxOn);
  sfxRef.current = sfxOn;

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (flapperTimeoutRef.current) window.clearTimeout(flapperTimeoutRef.current);
      if (landedTimeoutRef.current) window.clearTimeout(landedTimeoutRef.current);
    };
  }, []);

  if (!myRole) return null;

  const def = ROLES[myRole];
  const group = INVEST_GROUPS[def.investGroupId];
  const readyCount = players.filter((p) => p.ready).length;

  const normalizedUnderPointer = ((360 - (angle % 360)) + 360) % 360;
  const currentIdx = Math.floor(normalizedUnderPointer / sliceDeg) % wedges.length;
  const pointerRole = wedges[currentIdx] ?? myRole;

  const triggerSpin = () => {
    if (stage !== 'ready_to_spin') return;
    audioEngine.unlock();
    if (sfxRef.current) audioEngine.playWheelSpinStart();

    setStage('spinning');
    lastPegRef.current = 0;

    // 6 smooth rotations + exact landing inside winIndex with natural near-miss offset
    const targetMod = (360 - (winIndex + 0.5 + nearMissJitter) * sliceDeg + 720) % 360;
    const totalRotation = 6 * 360 + targetMod;
    const durationMs = 5000;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Heavy wooden wheel deceleration: smooth fast pull -> tense slow final seconds
      const eased = 1 - Math.pow(1 - t, 4.4);
      const currentAngle = totalRotation * eased;
      setAngle(currentAngle);

      const pegCount = Math.floor(currentAngle / sliceDeg);
      if (pegCount > lastPegRef.current) {
        lastPegRef.current = pegCount;
        const kick = -(15 + (1 - t) * 16);
        setFlapperDeg(kick);
        if (flapperTimeoutRef.current) window.clearTimeout(flapperTimeoutRef.current);
        flapperTimeoutRef.current = window.setTimeout(
          () => setFlapperDeg(0),
          Math.min(150, 48 + t * 95),
        );

        if (sfxRef.current) {
          audioEngine.playWheelTick(t);
        }
        if (t > 0.62 && view.settings.vibrateOnWake) {
          audioEngine.vibrateTick(t > 0.88 ? 14 : 7);
        }
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setAngle(totalRotation);
        setFlapperDeg(0);
        setStage('landed');
        setHasSpun(true);
        if (sfxRef.current) {
          audioEngine.playWheelWin(); // Faction-neutral antique bronze chord
        }
        if (view.settings.vibrateOnWake) {
          audioEngine.vibrateTick(28);
        }
        landedTimeoutRef.current = window.setTimeout(() => {
          setStage('revealed');
        }, 1050);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const borderGlow =
    def.faction === 'mafia'
      ? 'border-red-700/75 shadow-[0_0_40px_rgba(153,27,27,0.32)]'
      : def.faction === 'town'
        ? 'border-emerald-700/75 shadow-[0_0_40px_rgba(6,95,70,0.3)]'
        : 'border-purple-600/75 shadow-[0_0_40px_rgba(107,33,168,0.35)]';

  const showWheel = stage === 'ready_to_spin' || stage === 'spinning' || stage === 'landed';

  return (
    <div className="min-h-dvh bg-noir relative overflow-hidden flex flex-col justify-between px-4 py-6">
      {/* Subtle candlelit atmospheric vignette */}
      <div
        className="pointer-events-none fixed inset-0 transition-opacity duration-700"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(180, 132, 58, 0.11) 0%, rgba(12, 10, 14, 0.1) 42%, rgba(0, 0, 0, 0.62) 100%)',
          opacity: stage === 'landed' ? 1 : 0.78,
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
          title="Sunet roată (identic pentru toate facțiunile)"
        >
          {sfxOn ? <Volume2 className="w-4 h-4 text-amber-300/85" /> : <VolumeX className="w-4 h-4 text-stone-600" />}
        </button>

        <div className="text-[11px] uppercase tracking-[0.28em] text-amber-400/80 font-semibold flex items-center justify-center gap-1.5">
          <Compass className="w-3.5 h-3.5" />
          Roata Destinului
        </div>
        <h2 className="font-display text-2xl font-bold text-stone-100 px-8">
          {stage === 'ready_to_spin' && 'Alege-ți soarta'}
          {stage === 'spinning' && 'Se decide rolul...'}
          {stage === 'landed' && def.name}
          {stage === 'revealed' && 'Rolul tău secret'}
          {stage === 'hidden' && 'Rol ascuns'}
        </h2>
        <p className="text-xs text-stone-400">
          {stage === 'ready_to_spin' && 'Ferește telefonul de ceilalți, apoi învârte roata.'}
          {stage === 'spinning' && 'Nu lăsa pe nimeni să se uite în ecran.'}
          {stage === 'landed' && `${factionLabelRo(def.faction)} · ${def.categoryLabelRo}`}
          {stage === 'revealed' && 'Apasă „Ascunde” după ce citești ca să nu tragă nimeni cu ochiul.'}
          {stage === 'hidden' && 'Ține apăsat pe carte dacă vrei să revezi rolul.'}
        </p>
      </div>

      {/* CENTER STAGE: ANTIQUE SALEM WOOD & BRONZE WHEEL OR ROLE CARD */}
      <div className="relative z-10 max-w-md w-full mx-auto my-3 flex flex-col items-center">
        {showWheel ? (
          <div className="w-full flex flex-col items-center space-y-4">
            {/* Clean quiet readout pill above pointer */}
            <div
              className={`px-3.5 py-1 rounded-full border text-xs font-display tracking-wider transition-colors duration-150 flex items-center gap-2 ${
                stage === 'ready_to_spin'
                  ? 'bg-black/45 border-stone-800 text-stone-400'
                  : stage === 'landed'
                    ? `${factionBadgeClasses(def.faction)} font-bold`
                    : 'bg-[#121015]/90 border-amber-700/40 text-amber-100/90'
              }`}
            >
              {stage === 'ready_to_spin' ? (
                <span>{wedges.length} roluri pe roată</span>
              ) : (
                <>
                  <span className="text-sm leading-none">{ROLES[pointerRole].icon}</span>
                  <span>{ROLES[pointerRole].name}</span>
                </>
              )}
            </div>

            {/* Antique Carved Walnut & Aged Bronze Wheel */}
            <div className="relative w-[min(85vw,344px)] aspect-square flex items-center justify-center">
              {/* Soft warm halo only when landed */}
              <div
                className="pointer-events-none absolute -inset-3 rounded-full transition-opacity duration-500"
                style={{
                  opacity: stage === 'landed' ? 0.5 : 0.16,
                  background:
                    'radial-gradient(circle, rgba(196,154,75,0.32) 0%, rgba(120,53,15,0.08) 58%, transparent 74%)',
                }}
              />

              <svg
                viewBox="0 0 360 360"
                className="w-full h-full drop-shadow-[0_18px_36px_rgba(0,0,0,0.85)] overflow-visible"
              >
                <defs>
                  <linearGradient id="salem-bronze" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#c7a76c" />
                    <stop offset="45%" stopColor="#7c5e2c" />
                    <stop offset="100%" stopColor="#3d2b12" />
                  </linearGradient>
                  <radialGradient id="salem-wood" cx="50%" cy="50%" r="55%">
                    <stop offset="78%" stopColor="#261a12" />
                    <stop offset="92%" stopColor="#3a271b" />
                    <stop offset="100%" stopColor="#160e09" />
                  </radialGradient>
                  <radialGradient id="salem-hub" cx="38%" cy="32%" r="72%">
                    <stop offset="0%" stopColor="#c9a96e" />
                    <stop offset="55%" stopColor="#6e5226" />
                    <stop offset="100%" stopColor="#291d0c" />
                  </radialGradient>
                  <radialGradient id="salem-vignette" cx="35%" cy="24%" r="76%">
                    <stop offset="0%" stopColor="#fff7e6" stopOpacity="0.09" />
                    <stop offset="55%" stopColor="#000000" stopOpacity="0" />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0.42" />
                  </radialGradient>
                  {wedges.map((role, idx) => {
                    const [cOuter, cInner] = wedgePalette(role, idx);
                    return (
                      <radialGradient
                        key={`swg-${idx}`}
                        id={`swg-${idx}`}
                        cx="50%"
                        cy="50%"
                        r="55%"
                      >
                        <stop offset="22%" stopColor={cInner} />
                        <stop offset="100%" stopColor={cOuter} />
                      </radialGradient>
                    );
                  })}
                </defs>

                {/* Outer antique bronze bevel & carved dark walnut ring */}
                <circle cx="180" cy="180" r="174" fill="url(#salem-bronze)" stroke="#0d0805" strokeWidth="2.8" />
                <circle cx="180" cy="180" r="168.5" fill="url(#salem-wood)" stroke="#0d0805" strokeWidth="1.5" />
                <circle cx="180" cy="180" r="154" fill="none" stroke="#9e7f47" strokeWidth="2.2" strokeOpacity="0.72" />
                <circle cx="180" cy="180" r="165" fill="none" stroke="#9e7f47" strokeWidth="0.7" strokeOpacity="0.35" />

                {/* Fine engraved brass compass notches (classy, NO blinking bulbs!) */}
                {Array.from({ length: COMPASS_NOTCHES }, (_, nIdx) => {
                  const deg = (nIdx * 360) / COMPASS_NOTCHES;
                  const major = nIdx % 3 === 0;
                  const pOut = polar(180, 180, major ? 165.5 : 163.5, deg);
                  const pIn = polar(180, 180, major ? 156.5 : 159, deg);
                  return (
                    <line
                      key={`notch-${nIdx}`}
                      x1={pOut.x}
                      y1={pOut.y}
                      x2={pIn.x}
                      y2={pIn.y}
                      stroke="#b59457"
                      strokeWidth={major ? 1.5 : 0.8}
                      strokeOpacity={major ? 0.72 : 0.35}
                    />
                  );
                })}

                {/* ROTATING WHEEL */}
                <g transform={`rotate(${angle.toFixed(3)} 180 180)`}>
                  {wedges.map((role, idx) => {
                    const startDeg = idx * sliceDeg;
                    const endDeg = (idx + 1) * sliceDeg;
                    const midDeg = startDeg + sliceDeg / 2;
                    const isWinner = stage === 'landed' && idx === winIndex;
                    const iconPos = polar(180, 180, 118, midDeg);
                    const textPos = polar(180, 180, 82, midDeg);

                    return (
                      <g key={`slice-${idx}`}>
                        <path
                          d={buildWedgePath(180, 180, 151, 41, startDeg, endDeg)}
                          fill={`url(#swg-${idx})`}
                          stroke={isWinner ? '#e2c483' : '#8a6d3b'}
                          strokeWidth={isWinner ? 2.6 : 1.25}
                        />
                        {isWinner && (
                          <path
                            d={buildWedgePath(180, 180, 151, 41, startDeg, endDeg)}
                            fill="#e2c483"
                            opacity="0.16"
                          />
                        )}
                        {/* Dim non-winning wedges subtly when landed so the result stands out calmly */}
                        {stage === 'landed' && !isWinner && (
                          <path
                            d={buildWedgePath(180, 180, 151, 41, startDeg, endDeg)}
                            fill="#000000"
                            opacity="0.42"
                          />
                        )}
                        {/* Inner decorative hair-ring */}
                        <path
                          d={buildWedgePath(180, 180, 146, 145, startDeg, endDeg)}
                          fill="#c9a96e"
                          opacity="0.22"
                        />
                        {/* Role icon */}
                        <text
                          x={iconPos.x}
                          y={iconPos.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={wedges.length <= 9 ? '21' : '17.5'}
                          opacity={stage === 'landed' && !isWinner ? 0.5 : 0.95}
                          transform={`rotate(${midDeg} ${iconPos.x.toFixed(1)} ${iconPos.y.toFixed(1)})`}
                        >
                          {ROLES[role].icon}
                        </text>
                        {/* Radial role name */}
                        <text
                          x={textPos.x}
                          y={textPos.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill={isWinner ? '#fef3c7' : '#e7dcc6'}
                          fontSize={wedges.length <= 9 ? '9.2' : '8'}
                          fontWeight="600"
                          fontFamily="Inter, system-ui, sans-serif"
                          letterSpacing="0.35"
                          opacity={stage === 'landed' && !isWinner ? 0.45 : 0.92}
                          transform={`rotate(${midDeg - 90} ${textPos.x.toFixed(1)} ${textPos.y.toFixed(1)})`}
                        >
                          {shortWheelName(role)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Antique small bronze pegs on each divider rib */}
                  {wedges.map((_, idx) => {
                    const pegPos = polar(180, 180, 149, idx * sliceDeg);
                    return (
                      <circle
                        key={`peg-${idx}`}
                        cx={pegPos.x}
                        cy={pegPos.y}
                        r="3"
                        fill="#c9a96e"
                        stroke="#1c1209"
                        strokeWidth="1.2"
                      />
                    );
                  })}
                </g>

                {/* Subtle candlelit depth overlay */}
                <circle
                  cx="180"
                  cy="180"
                  r="151"
                  fill="url(#salem-vignette)"
                  pointerEvents="none"
                />

                {/* Inner dark carved medallion */}
                <g
                  onClick={triggerSpin}
                  className={stage === 'ready_to_spin' ? 'cursor-pointer' : undefined}
                >
                  <circle cx="180" cy="180" r="42" fill="url(#salem-hub)" stroke="#120c07" strokeWidth="2.6" />
                  <circle cx="180" cy="180" r="35" fill="#14100d" stroke="#a6864c" strokeWidth="1.2" />
                  <circle cx="180" cy="180" r="30.5" fill="none" stroke="#a6864c" strokeWidth="0.6" strokeOpacity="0.4" />
                  <text
                    x="180"
                    y="180"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={stage === 'ready_to_spin' ? '10.5' : '21'}
                    fontWeight="700"
                    fontFamily="Cinzel, Georgia, serif"
                    fill="#dfd0b0"
                    letterSpacing="1.6"
                  >
                    {stage === 'ready_to_spin'
                      ? 'SPIN'
                      : stage === 'landed'
                        ? def.icon
                        : '☾'}
                  </text>
                </g>

                {/* Top 12 o'clock Antique Bronze Dagger Pointer (physically kicks on pegs) */}
                <g transform="translate(180, 10)">
                  <g
                    style={{
                      transform: `rotate(${flapperDeg}deg)`,
                      transformBox: 'fill-box',
                      transformOrigin: '50% 18%',
                      transition: 'transform 70ms ease-out',
                    }}
                  >
                    <polygon
                      points="-10,-2 10,-2 0,34"
                      fill="url(#salem-bronze)"
                      stroke="#120c07"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                    <polygon points="0,-1 0,31 -4,6" fill="#e2c88e" opacity="0.35" />
                    <circle cx="0" cy="4.5" r="4.2" fill="#2b1e12" stroke="#c7a76c" strokeWidth="1.6" />
                  </g>
                </g>
              </svg>
            </div>

            {/* Subtle, classy Noir Launch Button */}
            {stage === 'ready_to_spin' ? (
              <button
                type="button"
                onClick={triggerSpin}
                className="w-full py-3.5 rounded-2xl font-display font-bold tracking-[0.14em] text-sm uppercase bg-gradient-to-r from-[#2c1518] via-[#4a181e] to-[#2c1d12] text-amber-100 border border-amber-500/45 shadow-lg hover:border-amber-400/75 hover:brightness-110 active:scale-[0.98] transition inline-flex items-center justify-center gap-2"
              >
                <RotateCw className="w-4 h-4 text-amber-300" />
                Învârte Roata
              </button>
            ) : (
              <div className="h-[50px] flex items-center justify-center text-xs text-stone-400">
                {stage === 'spinning' ? 'Roata încetinește...' : 'Se deschide cartea rolului...'}
              </div>
            )}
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
          disabled={!hasSpun || stage === 'spinning' || stage === 'landed'}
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
          {!hasSpun
            ? 'Învârte mai întâi roata'
            : me.ready
              ? 'Ești gata! (Așteptăm restul...)'
              : 'Sunt gata!'}
        </button>

        {me.isHost && stage !== 'spinning' && (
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
