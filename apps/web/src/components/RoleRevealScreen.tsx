import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  ShieldAlert,
  SkipForward,
  Sparkles,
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
}

type Stage = 'ready_to_spin' | 'spinning' | 'landed_flash' | 'revealed' | 'hidden';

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

function wedgePalette(role: RoleId, index: number): [string, string] {
  const faction = ROLES[role].faction;
  const alt = index % 2 === 0;
  if (faction === 'mafia') {
    return alt ? ['#991b1b', '#450a0a'] : ['#7f1d1d', '#310606'];
  }
  if (faction === 'neutral') {
    return alt ? ['#7e22ce', '#3b0764'] : ['#6b21a8', '#290548'];
  }
  // Town rich casino emerald / deep forest alternating
  return alt ? ['#065f46', '#022c22'] : ['#047857', '#064e3b'];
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

const SPARKS = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  const dist = 105 + (i % 3) * 38;
  return {
    sx: `${Math.round(Math.cos(angle) * dist)}px`,
    sy: `${Math.round(Math.sin(angle) * dist)}px`,
    color: i % 3 === 0 ? '#fde047' : i % 3 === 1 ? '#f59e0b' : '#ffffff',
    size: i % 2 === 0 ? 7 : 5,
    delay: `${(i % 4) * 35}ms`,
  };
});

const BULB_COUNT = 24;

export function RoleRevealScreen({ view }: Props) {
  const { me, players, roomCode, slots } = view;
  const myRole = me.role;

  // Build deterministic 8..12 lush casino wheel wedges containing the real role + match roles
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

    // If > 12 roles, keep myRole + a thrilling curated mix of Town / Mafia / Neutral
    if (unique.length > 12) {
      const others = unique.filter((r) => r !== fallback);
      // Prioritize iconic dramatic roles for maximum suspense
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

    // If < 8 roles (e.g. 4-6 player matches), duplicate evenly so the wheel looks full & rich!
    let list = [...unique];
    while (list.length < 8) {
      list = [...list, ...unique];
    }
    if (list.length > 12) list = list.slice(0, 12);

    // Deterministic Fisher-Yates shuffle
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }

    // Place dramatic roles adjacent to winIndex when possible for near-miss excitement!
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

    // Stop slightly near the edge of the winning wedge (±0.22..0.34 of slice) for thrilling tension!
    const dir = rng() < 0.5 ? 1 : -1;
    const jitter = dir * (0.18 + rng() * 0.16);

    return { wedges: list, winIndex: list.indexOf(fallback), nearMissJitter: jitter };
  }, [myRole, roomCode, me.id, players.length, slots]);

  const sliceDeg = 360 / wedges.length;

  const [stage, setStage] = useState<Stage>('ready_to_spin');
  const [angle, setAngle] = useState<number>(0);
  const [flapperDeg, setFlapperDeg] = useState<number>(0);
  const [bulbTick, setBulbTick] = useState<number>(0);
  const [sfxOn, setSfxOn] = useState<boolean>(true);
  const [holding, setHolding] = useState<boolean>(false);
  const [hasSpun, setHasSpun] = useState<boolean>(false);
  const [showSparks, setShowSparks] = useState<boolean>(false);

  const rafRef = useRef<number | null>(null);
  const lastPegRef = useRef<number>(0);
  const flapperTimeoutRef = useRef<number | null>(null);
  const flashTimeoutRef = useRef<number | null>(null);
  const sfxRef = useRef<boolean>(sfxOn);
  sfxRef.current = sfxOn;

  // Chase casino bulbs around the brass bezel!
  useEffect(() => {
    const intervalMs =
      stage === 'spinning' ? 95 : stage === 'landed_flash' ? 110 : 420;
    const id = window.setInterval(() => {
      setBulbTick((t) => (t + 1) % 6);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [stage]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (flapperTimeoutRef.current) window.clearTimeout(flapperTimeoutRef.current);
      if (flashTimeoutRef.current) window.clearTimeout(flashTimeoutRef.current);
    };
  }, []);

  if (!myRole) return null;

  const def = ROLES[myRole];
  const group = INVEST_GROUPS[def.investGroupId];
  const readyCount = players.filter((p) => p.ready).length;

  // Determine which wedge is currently right underneath the 12 o'clock brass pointer
  const normalizedUnderPointer = ((360 - (angle % 360)) + 360) % 360;
  const currentIdx = Math.floor(normalizedUnderPointer / sliceDeg) % wedges.length;
  const pointerRole = wedges[currentIdx] ?? myRole;

  const triggerSpin = () => {
    if (stage !== 'ready_to_spin') return;
    audioEngine.unlock();
    if (sfxRef.current) audioEngine.playWheelSpinStart();

    setStage('spinning');
    setShowSparks(false);
    lastPegRef.current = 0;

    // Exact landing angle: 7 full rotations + offset so winIndex sits under 12 o'clock pointer!
    const targetMod = (360 - (winIndex + 0.5 + nearMissJitter) * sliceDeg + 720) % 360;
    const totalRotation = 7 * 360 + targetMod;
    const durationMs = 5400;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // High-order ease-out: blazing casino spin -> agonizingly slow final 2.5 seconds!
      const eased = 1 - Math.pow(1 - t, 4.7);
      const currentAngle = totalRotation * eased;
      setAngle(currentAngle);

      // Detect every brass peg crossing 12 o'clock!
      const pegCount = Math.floor(currentAngle / sliceDeg);
      if (pegCount > lastPegRef.current) {
        lastPegRef.current = pegCount;
        // Kick the golden flapper backward proportional to speed
        const kick = -(18 + (1 - t) * 20);
        setFlapperDeg(kick);
        if (flapperTimeoutRef.current) window.clearTimeout(flapperTimeoutRef.current);
        flapperTimeoutRef.current = window.setTimeout(
          () => setFlapperDeg(0),
          Math.min(140, 40 + t * 95),
        );

        if (sfxRef.current) {
          audioEngine.playWheelTick(t);
        }
        // Subtle tactile micro-buzz during the suspenseful final slow-down!
        if (t > 0.56 && view.settings.vibrateOnWake) {
          audioEngine.vibrateTick(t > 0.85 ? 16 : 8);
        }
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setAngle(totalRotation);
        setFlapperDeg(0);
        setStage('landed_flash');
        setHasSpun(true);
        setShowSparks(true);
        if (sfxRef.current) {
          audioEngine.playWheelWin(); // Faction-neutral chime — zero info leak!
        }
        if (view.settings.vibrateOnWake) {
          audioEngine.vibrateTick(45);
        }
        flashTimeoutRef.current = window.setTimeout(() => {
          setStage('revealed');
        }, 1250);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const borderGlow =
    def.faction === 'mafia'
      ? 'border-red-500/80 shadow-[0_0_60px_rgba(220,38,38,0.42)]'
      : def.faction === 'town'
        ? 'border-emerald-400/75 shadow-[0_0_60px_rgba(16,185,129,0.34)]'
        : 'border-purple-400/80 shadow-[0_0_65px_rgba(168,85,247,0.48)]';

  const showWheel = stage === 'ready_to_spin' || stage === 'spinning' || stage === 'landed_flash';

  return (
    <div className="min-h-dvh bg-noir relative overflow-hidden flex flex-col justify-between px-4 py-6">
      {/* Rotating dramatic casino sunburst backdrop */}
      <div
        className="pointer-events-none fixed left-1/2 top-[44%] w-[160vmax] h-[160vmax] anim-sunburst transition-opacity duration-700"
        style={{
          opacity: stage === 'landed_flash' ? 0.34 : stage === 'spinning' ? 0.2 : 0.09,
          background:
            'repeating-conic-gradient(from 0deg, rgba(234,179,8,0.22) 0deg 10deg, transparent 10deg 24deg)',
        }}
      />

      {/* Top Header + SFX mute button */}
      <div className="relative z-10 max-w-md w-full mx-auto text-center space-y-1">
        <button
          type="button"
          onClick={() => setSfxOn((s) => !s)}
          className="absolute right-0 top-0 p-2 rounded-full bg-black/50 border border-stone-800 text-stone-300 hover:border-amber-500/40"
          title="Sunet ruletă (identic pentru toate facțiunile)"
        >
          {sfxOn ? <Volume2 className="w-4 h-4 text-amber-300" /> : <VolumeX className="w-4 h-4 text-stone-500" />}
        </button>

        <div className="text-[11px] uppercase tracking-[0.28em] text-amber-400 font-bold flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          Ruleta Destinului
        </div>
        <h2 className="font-display text-2xl font-extrabold text-amber-50 pr-8 pl-8">
          {stage === 'ready_to_spin' && 'Învârte pentru rolul tău!'}
          {stage === 'spinning' && 'Cine vei fi azi-noapte?'}
          {stage === 'landed_flash' && `${def.icon} ${def.name}!`}
          {stage === 'revealed' && 'Rolul tău secret'}
          {stage === 'hidden' && 'Rol ascuns în siguranță'}
        </h2>
        <p className="text-xs text-stone-400">
          {stage === 'ready_to_spin' && 'Ferește telefonul de privirile colegilor, apoi trage de ruletă!'}
          {stage === 'spinning' && 'Ține-ți respirația...'}
          {stage === 'landed_flash' && 'Destinul a fost pecetluit!'}
          {stage === 'revealed' && 'Apasă „Ascunde” imediat după ce citești ca să nu vadă nimeni.'}
          {stage === 'hidden' && 'Ține apăsat pe carte dacă vrei să îți revezi rolul.'}
        </p>
      </div>

      {/* CENTER STAGE: CASINO WHEEL OR 3D FOIL ROLE CARD */}
      <div className="relative z-10 max-w-md w-full mx-auto my-3 flex flex-col items-center">
        {showWheel ? (
          <div className="w-full flex flex-col items-center space-y-3">
            {/* Live glowing ticker readout showing the slice currently under 12 o'clock */}
            <div
              className={`px-4 py-1.5 rounded-full border text-xs font-display font-bold tracking-wider transition-all duration-150 flex items-center gap-2 shadow-lg ${
                stage === 'ready_to_spin'
                  ? 'bg-black/65 border-amber-500/35 text-amber-200/80'
                  : stage === 'landed_flash'
                    ? `${factionBadgeClasses(def.faction)} scale-110 ring-2 ring-amber-300/80`
                    : `${factionBadgeClasses(ROLES[pointerRole].faction)}`
              }`}
            >
              {stage === 'ready_to_spin' ? (
                <span>🎰 {wedges.length} felii · gata de rotire</span>
              ) : (
                <>
                  <span className="text-base leading-none">{ROLES[pointerRole].icon}</span>
                  <span>{ROLES[pointerRole].name}</span>
                </>
              )}
            </div>

            {/* Ornate 360° Casino Roulette Wheel */}
            <div className="relative w-[min(86vw,348px)] aspect-square flex items-center justify-center">
              {/* Outer warm gold ambient halo */}
              <div
                className="pointer-events-none absolute -inset-4 rounded-full transition-all duration-500"
                style={{
                  background:
                    stage === 'landed_flash'
                      ? 'radial-gradient(circle, rgba(250,204,21,0.55) 0%, rgba(220,38,38,0.2) 55%, transparent 74%)'
                      : 'radial-gradient(circle, rgba(217,165,50,0.22) 0%, rgba(127,29,29,0.12) 58%, transparent 74%)',
                }}
              />

              {/* Particle burst when winning wedge locks! */}
              {showSparks && (
                <div className="pointer-events-none absolute left-1/2 top-6 z-30">
                  {SPARKS.map((sp, i) => (
                    <span
                      key={i}
                      className="absolute rounded-full anim-spark-burst shadow-[0_0_8px_#fde047]"
                      style={
                        {
                          width: `${sp.size}px`,
                          height: `${sp.size}px`,
                          backgroundColor: sp.color,
                          animationDelay: sp.delay,
                          '--sx': sp.sx,
                          '--sy': sp.sy,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </div>
              )}

              <svg
                viewBox="0 0 360 360"
                className="w-full h-full drop-shadow-[0_18px_38px_rgba(0,0,0,0.85)] overflow-visible"
              >
                <defs>
                  <radialGradient id="wheel-bezel" cx="35%" cy="30%" r="75%">
                    <stop offset="0%" stopColor="#fde68a" />
                    <stop offset="32%" stopColor="#b8861f" />
                    <stop offset="70%" stopColor="#5c3d0e" />
                    <stop offset="100%" stopColor="#291906" />
                  </radialGradient>
                  <radialGradient id="wheel-hub" cx="38%" cy="32%" r="70%">
                    <stop offset="0%" stopColor="#fef08a" />
                    <stop offset="45%" stopColor="#ca8a04" />
                    <stop offset="100%" stopColor="#422006" />
                  </radialGradient>
                  <radialGradient id="wheel-sheen" cx="32%" cy="22%" r="72%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
                    <stop offset="50%" stopColor="#ffffff" stopOpacity="0" />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0.34" />
                  </radialGradient>
                  {wedges.map((role, idx) => {
                    const [cLight, cDark] = wedgePalette(role, idx);
                    return (
                      <radialGradient
                        key={`wg-${idx}`}
                        id={`wg-${idx}`}
                        cx="50%"
                        cy="50%"
                        r="55%"
                      >
                        <stop offset="22%" stopColor={cDark} />
                        <stop offset="100%" stopColor={cLight} />
                      </radialGradient>
                    );
                  })}
                </defs>

                {/* Outer carved mahogany & brushed brass rim */}
                <circle cx="180" cy="180" r="176" fill="url(#wheel-bezel)" stroke="#120b04" strokeWidth="3" />
                <circle cx="180" cy="180" r="168" fill="#1c1209" stroke="#d4af37" strokeWidth="1.5" strokeOpacity="0.55" />
                <circle cx="180" cy="180" r="153" fill="url(#wheel-bezel)" stroke="#120b04" strokeWidth="2" />

                {/* 24 Chasing Casino Marquee Light Bulbs */}
                {Array.from({ length: BULB_COUNT }, (_, bIdx) => {
                  const pos = polar(180, 180, 160.5, (bIdx * 360) / BULB_COUNT);
                  const lit =
                    stage === 'landed_flash'
                      ? (bIdx + bulbTick) % 2 === 0
                      : stage === 'spinning'
                        ? (bIdx - bulbTick + 60) % 3 === 0
                        : (bIdx + bulbTick) % 2 === 0;
                  return (
                    <g key={`bulb-${bIdx}`}>
                      {lit && (
                        <circle
                          cx={pos.x}
                          cy={pos.y}
                          r="6.2"
                          fill="#fde047"
                          opacity={stage === 'landed_flash' ? 0.65 : 0.42}
                        />
                      )}
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r="3.2"
                        fill={lit ? '#fef9c3' : '#57421c'}
                        stroke="#1c1209"
                        strokeWidth="0.8"
                      />
                    </g>
                  );
                })}

                {/* ROTATING WHEEL GROUP */}
                <g transform={`rotate(${angle.toFixed(3)} 180 180)`}>
                  {wedges.map((role, idx) => {
                    const startDeg = idx * sliceDeg;
                    const endDeg = (idx + 1) * sliceDeg;
                    const midDeg = startDeg + sliceDeg / 2;
                    const isWinner = stage === 'landed_flash' && idx === winIndex;
                    const iconPos = polar(180, 180, 118, midDeg);
                    const textPos = polar(180, 180, 82, midDeg);

                    return (
                      <g key={`slice-${idx}`}>
                        <path
                          d={buildWedgePath(180, 180, 149, 40, startDeg, endDeg)}
                          fill={`url(#wg-${idx})`}
                          stroke={isWinner ? '#fef08a' : '#d4af37'}
                          strokeWidth={isWinner ? 3.5 : 1.5}
                        />
                        {isWinner && (
                          <path
                            d={buildWedgePath(180, 180, 149, 40, startDeg, endDeg)}
                            fill="#fde047"
                            opacity="0.24"
                          />
                        )}
                        {/* Subtle radial highlight line */}
                        <path
                          d={buildWedgePath(180, 180, 149, 138, startDeg, endDeg)}
                          fill="#ffffff"
                          opacity="0.08"
                        />
                        {/* Role emoji icon */}
                        <text
                          x={iconPos.x}
                          y={iconPos.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={wedges.length <= 9 ? '22' : '18'}
                          transform={`rotate(${midDeg} ${iconPos.x.toFixed(1)} ${iconPos.y.toFixed(1)})`}
                        >
                          {ROLES[role].icon}
                        </text>
                        {/* Crisp radial role label */}
                        <text
                          x={textPos.x}
                          y={textPos.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#fef3c7"
                          fontSize={wedges.length <= 9 ? '9.5' : '8'}
                          fontWeight="700"
                          fontFamily="Inter, system-ui, sans-serif"
                          letterSpacing="0.3"
                          transform={`rotate(${midDeg - 90} ${textPos.x.toFixed(1)} ${textPos.y.toFixed(1)})`}
                        >
                          {shortWheelName(role)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Brass pegs around the divider ribs (visually hit the top flapper!) */}
                  {wedges.map((_, idx) => {
                    const pegPos = polar(180, 180, 146.5, idx * sliceDeg);
                    return (
                      <circle
                        key={`peg-${idx}`}
                        cx={pegPos.x}
                        cy={pegPos.y}
                        r="3.8"
                        fill="#fef08a"
                        stroke="#451a03"
                        strokeWidth="1.4"
                      />
                    );
                  })}
                </g>

                {/* Glassy radial lighting overlay (stays fixed while wheel spins underneath!) */}
                <circle
                  cx="180"
                  cy="180"
                  r="149"
                  fill="url(#wheel-sheen)"
                  pointerEvents="none"
                />

                {/* Center ornate brass medallion (clickable to spin!) */}
                <g
                  onClick={triggerSpin}
                  className={stage === 'ready_to_spin' ? 'cursor-pointer' : undefined}
                >
                  <circle cx="180" cy="180" r="42" fill="url(#wheel-hub)" stroke="#1c1209" strokeWidth="3" />
                  <circle cx="180" cy="180" r="34" fill="#18110c" stroke="#facc15" strokeWidth="1.4" />
                  <text
                    x="180"
                    y={stage === 'ready_to_spin' ? 176 : 181}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={stage === 'ready_to_spin' ? '13' : '22'}
                    fontWeight="800"
                    fontFamily="Cinzel, Georgia, serif"
                    fill="#fde68a"
                    letterSpacing="1"
                  >
                    {stage === 'ready_to_spin'
                      ? 'SPIN'
                      : stage === 'landed_flash'
                        ? def.icon
                        : '🌙'}
                  </text>
                  {stage === 'ready_to_spin' && (
                    <text
                      x="180"
                      y="191"
                      textAnchor="middle"
                      fontSize="7"
                      fontWeight="700"
                      fill="#f59e0b"
                      letterSpacing="1.4"
                    >
                      APASĂ
                    </text>
                  )}
                </g>

                {/* Top 12 o'clock Golden Flapper Pointer (physically kicks on every peg!) */}
                <g transform="translate(180, 12)">
                  <g
                    style={{
                      transform: `rotate(${flapperDeg}deg)`,
                      transformBox: 'fill-box',
                      transformOrigin: '50% 20%',
                      transition: 'transform 65ms ease-out',
                    }}
                  >
                    <polygon
                      points="-13,-4 13,-4 0,36"
                      fill="url(#wheel-hub)"
                      stroke="#1c1209"
                      strokeWidth="2.6"
                      strokeLinejoin="round"
                    />
                    <polygon points="-5,0 5,0 0,25" fill="#dc2626" />
                    <circle cx="0" cy="4" r="5" fill="#fef08a" stroke="#451a03" strokeWidth="1.8" />
                  </g>
                </g>
              </svg>
            </div>

            {/* Primary Casino Launch Button */}
            {stage === 'ready_to_spin' && (
              <button
                type="button"
                onClick={triggerSpin}
                className="w-full py-4 rounded-2xl font-display font-extrabold tracking-[0.14em] text-base bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 text-stone-950 border-2 border-amber-200 shadow-[0_0_32px_rgba(245,158,11,0.45)] hover:brightness-110 active:scale-[0.97] transition"
              >
                🎰 ÎNVÂRTE RULETA!
              </button>
            )}

            {stage === 'spinning' && (
              <div className="text-xs text-amber-300/80 font-medium py-2 animate-pulse">
                ✨ Ruleta se învârte... nu arăta ecranul nimănui!
              </div>
            )}

            {stage === 'landed_flash' && (
              <div className="text-sm font-display font-bold text-amber-200 py-2 tracking-wider animate-bounce">
                ✨ Rol extras: {def.name}! ✨
              </div>
            )}
          </div>
        ) : stage === 'revealed' ? (
          /* 3D FOIL REVEALED ROLE CARD */
          <div
            className={`relative w-full overflow-hidden rounded-3xl p-5 bg-gradient-to-b from-[#171b27] to-[#0d1018] border-2 ${borderGlow} anim-reveal-pop space-y-3.5`}
          >
            {/* Shimmering metallic foil sweep */}
            <div
              className="pointer-events-none absolute inset-y-0 w-1/3 anim-foil-sweep"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(254,240,138,0.22) 50%, transparent 100%)',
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
              <div className="relative rounded-2xl bg-red-950/50 border border-red-500/45 p-3 space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-red-300">
                  Echipa ta Mafia
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {me.mafiaTeam.map((m) => (
                    <span
                      key={m.playerId}
                      className="text-xs px-2.5 py-1 rounded-lg bg-red-900/55 border border-red-500/35 text-red-100 font-medium"
                    >
                      {m.playerName} — {ROLES[m.role].name}
                      {m.playerId === me.id ? ' (Tu)' : ''}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {myRole === 'executioner' && me.exeTargetName && (
              <div className="relative rounded-2xl bg-purple-950/55 border border-purple-500/45 p-3 flex items-center gap-3">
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
          /* HIDDEN PRIVACY CARD (Hold to peek again!) */
          <div
            onPointerDown={() => setHolding(true)}
            onPointerUp={() => setHolding(false)}
            onPointerLeave={() => setHolding(false)}
            onPointerCancel={() => setHolding(false)}
            onContextMenu={(e) => e.preventDefault()}
            className={`no-select w-full cursor-pointer rounded-3xl p-6 transition-all duration-200 border-2 ${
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
                    Ține apăsat ca să revezi rolul
                  </div>
                  <p className="text-xs text-stone-400 mt-1">
                    Ecranul se ascunde automat când ridici degetul.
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
                        className="text-[11px] px-2 py-0.5 rounded bg-red-900/60 text-red-100 border border-red-500/40"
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
          disabled={!hasSpun || stage === 'spinning' || stage === 'landed_flash'}
          onClick={() => {
            if (stage === 'revealed') setStage('hidden');
            void emitAck('game:ready');
          }}
          className={`w-full py-3.5 rounded-2xl font-display font-bold tracking-wider text-base flex items-center justify-center gap-2 border transition active:scale-[0.98] disabled:opacity-40 ${
            me.ready
              ? 'bg-emerald-900/55 text-emerald-200 border-emerald-500/55'
              : 'bg-gradient-to-r from-amber-700 to-red-800 text-amber-50 border-amber-400/50 shadow-lg'
          }`}
        >
          <Check className="w-5 h-5" />
          {!hasSpun
            ? 'Învârte mai întâi ruleta'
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
