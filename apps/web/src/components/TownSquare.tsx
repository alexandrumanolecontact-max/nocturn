import React, { useEffect, useState } from 'react';
import {
  ROLES,
  type ClientGameView,
  type PublicPlayerView,
  type TrialVoteChoice,
} from '@nocturn/engine';
import { CharacterSprite, HouseSprite, type CharacterPose } from './TownAssets';

export type TownMood = 'lobby' | 'dusk' | 'dawn' | 'day' | 'victory';

interface Props {
  view: ClientGameView;
  mood: TownMood;
  spotlightPlayerId?: string | null;
  onSelectAlive?: (player: PublicPlayerView) => void;
  onSelectDead?: (player: PublicPlayerView) => void;
  className?: string;
}

type WalkStage = 'inside' | 'walking_out' | 'outside' | 'walking_in';

const FIREFLIES: ReadonlyArray<[number, number, string, number]> = [
  [20, 26, '0s', 1],
  [78, 24, '1.1s', 0.9],
  [30, 72, '2.2s', 1.1],
  [72, 69, '0.7s', 0.85],
  [50, 17, '1.8s', 1],
  [14, 52, '2.9s', 0.8],
  [86, 51, '1.4s', 0.95],
  [41, 84, '3.3s', 0.85],
  [61, 31, '0.4s', 0.75],
];

const AUTUMN_LEAVES: ReadonlyArray<[number, number, string, string]> = [
  [14, 10, '0s', '#d97706'],
  [36, 4, '2.8s', '#ea580c'],
  [64, 8, '1.4s', '#eab308'],
  [84, 14, '4.5s', '#b91c1c'],
  [25, 38, '5.9s', '#f59e0b'],
  [76, 42, '3.2s', '#c2410c'],
];

const JESTER_CONFETTI: ReadonlyArray<[number, string, string]> = [
  [12, '0s', '#c084fc'],
  [24, '0.6s', '#facc15'],
  [36, '1.2s', '#f472b6'],
  [48, '0.3s', '#a855f7'],
  [60, '1.7s', '#fde047'],
  [72, '0.9s', '#ec4899'],
  [84, '1.4s', '#38bdf8'],
  [53, '2.1s', '#c084fc'],
];

export const TownSquare: React.FC<Props> = ({
  view,
  mood,
  spotlightPlayerId = null,
  onSelectAlive,
  onSelectDead,
  className = '',
}) => {
  const {
    players,
    me,
    phase,
    dayNumber,
    nightNumber,
    nominationCounts,
    votesNeededForTrial,
    trial,
    winResult,
    finalRoles,
  } = view;

  const n = players.length;

  // Authentic Town of Salem walk-out at dawn and walk-in at dusk!
  const [walkStage, setWalkStage] = useState<WalkStage>(() =>
    mood === 'dawn' ? 'inside' : 'outside',
  );

  useEffect(() => {
    const timers: number[] = [];
    if (mood === 'dawn') {
      setWalkStage('inside');
      timers.push(window.setTimeout(() => setWalkStage('walking_out'), 140));
      timers.push(window.setTimeout(() => setWalkStage('outside'), 1620));
    } else if (mood === 'dusk') {
      setWalkStage('outside');
      timers.push(window.setTimeout(() => setWalkStage('walking_in'), 260));
      timers.push(window.setTimeout(() => setWalkStage('inside'), 1750));
    } else {
      setWalkStage('outside');
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [mood, dayNumber, nightNumber]);

  // Adaptive sizing calibrated carefully to our hand-painted village clearing!
  const housePx = n <= 5 ? 82 : n <= 8 ? 70 : n <= 11 ? 60 : n <= 15 ? 51 : 43;
  const charPx = n <= 5 ? 54 : n <= 8 ? 46 : n <= 11 ? 40 : n <= 15 ? 35 : 29;
  const rxHouse = n <= 9 ? 37.8 : 39.8;
  const ryHouse = n <= 9 ? 36.2 : 38.2;
  const rxStand = n <= 9 ? 23.0 : n <= 14 ? 25.2 : 27.0;
  const ryStand = n <= 9 ? 22.0 : n <= 14 ? 24.0 : 25.6;

  const isJesterVictory = mood === 'victory' && winResult?.winner === 'jester';
  const jesterWinnerId = isJesterVictory ? winResult?.winningPlayerIds[0] : null;
  const isTrialActive =
    (phase === 'trial_defense' || phase === 'trial_vote' || phase === 'trial_verdict') &&
    Boolean(trial);
  const accusedId = isTrialActive ? trial!.accusedId : null;

  const lightsOn = mood === 'lobby' || mood === 'dusk';
  const doorsOpenForAlive = walkStage === 'walking_out' || walkStage === 'walking_in';

  // Seamless color-grading of the hand-painted village map for each time of day!
  const mapFilter = isJesterVictory
    ? 'hue-rotate(235deg) saturate(1.18) brightness(0.68) contrast(1.08)'
    : mood === 'dusk'
      ? 'brightness(0.56) saturate(0.88) contrast(1.12) hue-rotate(-14deg)'
      : mood === 'lobby'
        ? 'brightness(0.74) saturate(0.96) contrast(1.06)'
        : mood === 'dawn'
          ? 'brightness(0.95) sepia(0.18) saturate(1.15) contrast(1.04)'
          : 'brightness(1.0) saturate(1.05) contrast(1.03)';

  const getPlayerCoords = (index: number) => {
    const safeN = Math.max(1, n);
    const theta = (2 * Math.PI * index) / safeN - Math.PI / 2;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);

    const hx = 50 + rxHouse * cos;
    const hy = 50 + ryHouse * sin;

    // Front doorstep sits right under the house's stone threshold
    const dx = 50 + (rxHouse - 5.4) * cos;
    const dy = 50 + (ryHouse - 4.8) * sin + 3.8;

    // Mid-path (lobby stance & dead bodies / tombstones)
    const mx = 50 + (rxStand + (rxHouse - rxStand) * 0.44) * cos;
    const my = 50 + (ryStand + (ryHouse - ryStand) * 0.44) * sin + 2.4;

    // Outer edge of painted central cobblestone plaza where characters gather by day
    const sx = 50 + rxStand * cos;
    const sy = 50 + ryStand * sin + 0.8;

    // Stepping-stone endpoint right on the cobblestone rim
    const px = 50 + 19.8 * cos;
    const py = 50 + 19.0 * sin;

    return { hx, hy, dx, dy, mx, my, sx, sy, px, py, cos, sin };
  };

  const isFreshlyDead = (p: PublicPlayerView): boolean => {
    if (p.alive || !p.diedOn) return false;
    if (p.diedOn.phase === 'night' && p.diedOn.number === nightNumber) return true;
    if (p.diedOn.phase === 'day' && p.diedOn.number === dayNumber) return true;
    return false;
  };

  return (
    <div
      className={`relative w-full aspect-square max-w-[600px] mx-auto rounded-3xl overflow-hidden frame-salem bg-[#1a2417] no-select ${className}`}
    >
      {/* 1. HAND-PAINTED STORYBOOK SALEM VILLAGE MAP */}
      <img
        src="/art/village-map.jpg"
        alt="Piața orașului Nocturn"
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover transition-[filter] duration-1000 pointer-events-none"
        style={{ filter: mapFilter }}
      />

      {/* Dynamic time-of-day atmospheric glaze & sunbeams */}
      {mood === 'dawn' && (
        <>
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 95% 52% at 22% 0%, rgba(251, 146, 60, 0.34), transparent 72%), linear-gradient(180deg, rgba(253, 186, 116, 0.14) 0%, transparent 45%)',
            }}
          />
          <div
            className="pointer-events-none absolute -top-10 left-[12%] w-28 h-[130%] anim-tos-sunray"
            style={{
              background:
                'linear-gradient(180deg, rgba(254, 240, 138, 0.25) 0%, rgba(251, 191, 36, 0.04) 65%, transparent 100%)',
            }}
          />
          <div
            className="pointer-events-none absolute -top-10 left-[40%] w-20 h-[120%] anim-tos-sunray"
            style={{
              animationDelay: '2.5s',
              background:
                'linear-gradient(180deg, rgba(254, 240, 138, 0.18) 0%, transparent 70%)',
            }}
          />
        </>
      )}

      {mood === 'dusk' && (
        <>
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 90% 50% at 50% 0%, rgba(157, 23, 77, 0.24), transparent 65%), radial-gradient(circle at 50% 50%, rgba(15, 23, 42, 0.12) 28%, rgba(4, 7, 18, 0.62) 100%)',
            }}
          />
          {/* Drifting low nocturnal mist */}
          <div
            className="pointer-events-none absolute inset-x-[-10%] bottom-0 h-1/2 anim-tos-mist"
            style={{
              background:
                'radial-gradient(ellipse 65% 40% at 35% 75%, rgba(148, 163, 184, 0.22), transparent 70%), radial-gradient(ellipse 60% 35% at 70% 85%, rgba(203, 213, 225, 0.18), transparent 70%)',
            }}
          />
        </>
      )}

      {mood === 'lobby' && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(251, 191, 36, 0.06) 20%, rgba(6, 10, 14, 0.45) 100%)',
          }}
        />
      )}

      {mood === 'day' && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 45% at 20% 8%, rgba(254, 243, 199, 0.16), transparent 65%), radial-gradient(circle at 50% 50%, transparent 56%, rgba(8, 12, 6, 0.38) 100%)',
          }}
        />
      )}

      {/* Alive flickering warm glow over the painted wooden trial stage lantern! */}
      <div
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full anim-tos-candle"
        style={{
          left: '56.7%',
          top: '43.4%',
          width: lightsOn ? '13%' : '7%',
          height: lightsOn ? '13%' : '7%',
          background:
            'radial-gradient(circle, rgba(254, 240, 138, 0.85) 0%, rgba(245, 158, 11, 0.42) 38%, transparent 72%)',
        }}
      />

      {/* 2. DYNAMIC HAND-INKED COBBLESTONE STEPPING STONES (linking each house to center plaza!) */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        {players.map((p, i) => {
          const { dx, dy, px, py } = getPlayerCoords(i);
          const steps = 4;
          return (
            <g key={`stones-${p.id}`} opacity={p.alive ? 0.84 : 0.48}>
              {Array.from({ length: steps }, (_, sIdx) => {
                const t = (sIdx + 0.65) / (steps + 0.35);
                const sx = px + (dx - px) * t;
                const sy = py + (dy - py) * t;
                const r = n <= 10 ? (sIdx % 2 === 0 ? 1.25 : 1.05) : 0.85;
                return (
                  <ellipse
                    key={sIdx}
                    cx={sx}
                    cy={sy}
                    rx={r * 1.15}
                    ry={r * 0.85}
                    fill={p.alive ? '#b8a88e' : '#736c62'}
                    stroke="#2e241b"
                    strokeWidth="0.32"
                  />
                );
              })}
            </g>
          );
        })}
      </svg>

      {/* Center Dramatic Spotlight during Trial or Jester Win */}
      {(isTrialActive || isJesterVictory) && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: isJesterVictory
              ? 'radial-gradient(circle at 50% 45%, rgba(216, 180, 254, 0.45) 0%, rgba(168, 85, 247, 0.14) 26%, rgba(14, 5, 26, 0.56) 62%)'
              : 'radial-gradient(circle at 50% 45%, rgba(254, 240, 138, 0.28) 0%, rgba(0, 0, 0, 0.24) 30%, rgba(0, 0, 0, 0.56) 72%)',
          }}
        />
      )}

      {/* Drifting golden fireflies during lobby & dusk */}
      {(mood === 'lobby' || mood === 'dusk') &&
        FIREFLIES.map(([fx, fy, delay, sc], idx) => (
          <span
            key={`ff-${idx}`}
            className="pointer-events-none absolute rounded-full bg-amber-200 shadow-[0_0_10px_#fde047] anim-tos-firefly"
            style={{
              left: `${fx}%`,
              top: `${fy}%`,
              width: `${6 * sc}px`,
              height: `${6 * sc}px`,
              animationDelay: delay,
              zIndex: 85,
            }}
          />
        ))}

      {/* Gentle falling autumn leaves during day & dawn */}
      {(mood === 'day' || mood === 'dawn') &&
        AUTUMN_LEAVES.map(([lx, ly, delay, col], idx) => (
          <span
            key={`leaf-${idx}`}
            className="pointer-events-none absolute w-2 h-1.5 rounded-tl-full rounded-br-full anim-tos-leaf"
            style={{
              left: `${lx}%`,
              top: `${ly}%`,
              backgroundColor: col,
              animationDelay: delay,
              boxShadow: '0 1px 2px rgba(0,0,0,0.4)',
              zIndex: 85,
            }}
          />
        ))}

      {/* Jester Victory Confetti */}
      {isJesterVictory &&
        JESTER_CONFETTI.map(([cx, delay, col], idx) => (
          <span
            key={`cf-${idx}`}
            className="pointer-events-none absolute top-0 w-2 h-3 rounded-sm anim-tos-confetti"
            style={{
              left: `${cx}%`,
              backgroundColor: col,
              animationDelay: delay,
              zIndex: 95,
            }}
          />
        ))}

      {/* 3. ISOMETRIC SALEM HOUSES LAYER (depth-sorted by Y!) */}
      {players.map((p, i) => {
        const { hx, hy } = getPlayerCoords(i);
        const houseDead = !p.alive;
        const doorOpen = p.alive && doorsOpenForAlive;
        const houseLights = p.alive && (lightsOn || walkStage === 'inside');
        return (
          <div
            key={`house-${p.id}`}
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{
              left: `${hx}%`,
              top: `${hy}%`,
              zIndex: Math.round(hy * 0.5),
            }}
          >
            <HouseSprite
              houseId={p.houseId}
              size={housePx}
              doorOpen={doorOpen}
              lightsOn={houseLights}
              isDead={houseDead}
            />
          </div>
        );
      })}

      {/* 4. ILLUSTRATED CHARACTERS / FALLEN BODIES / GOTHIC TOMBSTONES LAYER */}
      {players.map((p, i) => {
        const { dx, dy, mx, my, sx, sy, cos } = getPlayerCoords(i);
        const isSelf = p.id === me.id;
        const isAccused = p.id === accusedId;
        const isJesterCenter = p.id === jesterWinnerId;
        const isSpotlight = spotlightPlayerId === p.id;
        const freshlyDead = isFreshlyDead(p);

        let x = sx;
        let y = sy;
        let scale = 1;
        let opacity = 1;
        let pose: CharacterPose = 'idle';

        if (isJesterCenter) {
          x = 49.5;
          y = 43.2;
          scale = 1.32;
          pose = 'celebrate';
        } else if (isAccused) {
          // Stands dead-center atop the hand-painted wooden oak stage!
          x = 49.5;
          y = 43.6;
          scale = 1.24;
          if (phase === 'trial_verdict' && trial?.verdict === 'guilty') {
            pose = trial.lynchAnnouncement?.role === 'jester' ? 'celebrate' : 'fallen';
          } else {
            pose = 'idle';
          }
        } else if (!p.alive) {
          x = mx;
          y = my;
          pose = freshlyDead ? 'fallen' : 'tombstone';
          if (isSpotlight) scale = 1.22;
        } else if (mood === 'lobby') {
          x = mx;
          y = my + 1.4;
          pose = 'idle';
        } else if (mood === 'victory') {
          const won =
            winResult?.winningPlayerIds.includes(p.id) ||
            winResult?.extraWinners.some((e) => e.playerId === p.id);
          x = sx;
          y = sy;
          pose = won ? 'celebrate' : 'idle';
        } else if (walkStage === 'inside') {
          x = dx;
          y = dy;
          scale = 0.5;
          opacity = 0;
          pose = 'idle';
        } else if (walkStage === 'walking_in') {
          x = dx;
          y = dy;
          scale = 0.62;
          opacity = 0.14;
          pose = 'walking';
        } else if (walkStage === 'walking_out') {
          x = sx;
          y = sy;
          scale = 1;
          opacity = 1;
          pose = 'walking';
        } else {
          x = sx;
          y = sy;
          pose = 'idle';
        }

        const flipX = !isAccused && !isJesterCenter && cos > 0.12;
        const nomCount = phase === 'day_discussion' ? (nominationCounts[p.id] ?? 0) : 0;
        const iNominated = phase === 'day_discussion' && me.myNomination === p.id;
        const hasVotedSecretly =
          phase === 'trial_vote' && Boolean(trial?.votedPlayerIds.includes(p.id));
        const revealedVote: TrialVoteChoice | null =
          phase === 'trial_verdict' && trial?.votes ? (trial.votes[p.id] ?? null) : null;
        const finalRole = mood === 'victory' ? (finalRoles?.[p.id]?.role ?? p.revealedRole) : null;
        const clickable =
          (p.alive && Boolean(onSelectAlive) && p.id !== me.id) ||
          (!p.alive && Boolean(onSelectDead));

        const zIdx = isAccused || isJesterCenter || isSpotlight ? 90 : Math.round(y * 1.1) + 25;

        return (
          <button
            key={`char-${p.id}`}
            type="button"
            disabled={!clickable}
            onClick={() => {
              if (p.alive) onSelectAlive?.(p);
              else onSelectDead?.(p);
            }}
            className={`group absolute flex flex-col items-center focus:outline-none ${
              clickable ? 'cursor-pointer' : 'cursor-default'
            }`}
            style={{
              left: `${x}%`,
              top: `${y}%`,
              opacity,
              transform: `translate(-50%, -50%) scale(${scale})`,
              transition:
                'left 1.35s cubic-bezier(0.22, 0.85, 0.36, 1), top 1.35s cubic-bezier(0.22, 0.85, 0.36, 1), transform 0.65s ease, opacity 0.55s ease',
              zIndex: zIdx,
            }}
            title={
              !p.alive
                ? `${p.name} — apasă pentru testament`
                : clickable
                  ? `Apasă pentru a nominaliza pe ${p.name}`
                  : p.name
            }
          >
            {/* Spotlight halo for newly revealed morning victim */}
            {isSpotlight && (
              <span
                className="pointer-events-none absolute -inset-4 rounded-full animate-pulse"
                style={{
                  background:
                    'radial-gradient(circle, rgba(239,68,68,0.5) 0%, rgba(251,191,36,0.28) 45%, transparent 72%)',
                }}
              />
            )}

            {/* Self nomination selection ring */}
            {iNominated && (
              <span className="pointer-events-none absolute -inset-1.5 rounded-full border-2 border-red-400 shadow-[0_0_16px_rgba(239,68,68,0.9)] animate-pulse" />
            )}

            {/* Floating Secret Ballot Icon during Trial Vote */}
            {hasVotedSecretly && p.alive && !isAccused && (
              <span className="anim-tos-bubble absolute -top-4 left-1/2 text-[9px] px-1.5 py-0.5 rounded-full bg-amber-400 text-stone-950 font-extrabold shadow-lg border border-amber-100">
                ✓
              </span>
            )}

            {/* Floating Public Verdict Bubble (GUILTY / INNO / ABSTAIN) */}
            {revealedVote && !isAccused && (
              <span
                className={`anim-tos-bubble absolute -top-5 left-1/2 text-[9px] font-extrabold uppercase tracking-wide px-1.5 py-0.5 rounded-md border shadow-lg whitespace-nowrap ${
                  revealedVote === 'guilty'
                    ? 'bg-red-700 text-white border-red-200'
                    : revealedVote === 'innocent'
                      ? 'bg-emerald-700 text-white border-emerald-200'
                      : 'bg-stone-700 text-stone-100 border-stone-400'
                }`}
              >
                {revealedVote === 'guilty'
                  ? 'GUILTY'
                  : revealedVote === 'innocent'
                    ? 'INNO'
                    : 'ABST.'}
              </span>
            )}

            {/* Nomination vote counter badge */}
            {nomCount > 0 && p.alive && (
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded-full bg-red-600 text-white border border-red-200 shadow-lg whitespace-nowrap">
                {nomCount}/{votesNeededForTrial}
              </span>
            )}

            {/* Detailed Shaded Character SVG Sprite */}
            <div className={clickable ? 'transition-transform duration-150 group-hover:scale-110 group-active:scale-95' : ''}>
              <CharacterSprite
                avatarId={p.avatarId}
                pose={pose}
                flipX={flipX}
                mayorRevealed={p.mayorRevealed}
                isBlackmailedSelf={isSelf && me.blackmailedToday}
                size={charPx}
              />
            </div>

            {/* Ornate Carved Salem Nameplate Pill */}
            <div
              className={`nameplate-salem -mt-1 px-1.5 py-[1.5px] rounded-md text-[10px] leading-tight font-semibold whitespace-nowrap max-w-[86px] truncate border ${
                !p.alive
                  ? 'text-stone-400 border-stone-600/70 line-through'
                  : isSelf
                    ? 'text-amber-200 border-amber-400/80'
                    : isAccused
                      ? 'text-red-100 border-red-400/90'
                      : 'text-amber-50/95 border-amber-500/30'
              }`}
            >
              <span className="text-amber-400/75 mr-0.5 font-mono text-[8.5px]">{i + 1}.</span>
              {p.name}
            </div>

            {/* Revealed Role sub-pill on dead players or Victory screen */}
            {(finalRole || (!p.alive && p.revealedRole && n <= 13)) && (
              <div
                className={`mt-[1px] px-1.5 py-[0.5px] rounded text-[8.5px] font-bold leading-tight whitespace-nowrap shadow border ${
                  ROLES[(finalRole ?? p.revealedRole)!].faction === 'mafia'
                    ? 'bg-red-950/95 text-red-200 border-red-500/50'
                    : ROLES[(finalRole ?? p.revealedRole)!].faction === 'town'
                      ? 'bg-emerald-950/95 text-emerald-200 border-emerald-500/50'
                      : 'bg-purple-950/95 text-purple-200 border-purple-400/50'
                }`}
              >
                {ROLES[(finalRole ?? p.revealedRole)!].name}
              </div>
            )}
          </button>
        );
      })}

      {/* Ornate Golden Corner Filigree Accents */}
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 w-full h-full z-[92]"
        preserveAspectRatio="none"
      >
        <g stroke="#d4af37" strokeWidth="0.45" fill="none" opacity="0.5">
          <path d="M2 8 L2 2 L8 2" />
          <path d="M92 2 L98 2 L98 8" />
          <path d="M2 92 L2 98 L8 98" />
          <path d="M92 98 L98 98 L98 92" />
        </g>
      </svg>

      {/* Corner Time-of-Day Badge */}
      <div className="pointer-events-none absolute top-2.5 left-2.5 z-[93] px-3 py-1 rounded-full nameplate-salem border border-amber-500/40 text-[10px] font-display font-bold tracking-wider text-amber-200">
        {mood === 'lobby' && `🏘️ Orașul (${n} case)`}
        {mood === 'dusk' && `🌆 Amurg · Noaptea ${nightNumber}`}
        {mood === 'dawn' && `🌅 Zorii Zilei ${dayNumber}`}
        {mood === 'day' &&
          (isTrialActive ? `⚖️ Proces · Ziua ${dayNumber}` : `☀️ Piața · Ziua ${dayNumber}`)}
        {mood === 'victory' && (isJesterVictory ? '🃏 Triumful Jesterului!' : '🏆 Finalul Meciului')}
      </div>

      {/* Subtle tap hint during Day Discussion */}
      {mood === 'day' && phase === 'day_discussion' && me.alive && (
        <div className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 z-[93] px-3 py-0.5 rounded-full nameplate-salem border border-amber-500/25 text-[9.5px] text-amber-100/85 whitespace-nowrap">
          Apasă pe un personaj pt nominalizare · pe mort pt Will
        </div>
      )}
    </div>
  );
};
