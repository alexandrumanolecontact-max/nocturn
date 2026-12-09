import React, { useEffect, useState } from 'react';
import {
  ROLES,
  type ClientGameView,
  type PublicPlayerView,
  type TrialVoteChoice,
} from '@nocturn/engine';
import { CornerFiligree } from './MedievalChrome';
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

const LANTERN_MOTES: ReadonlyArray<[number, number, string, number]> = [
  [18, 25, '0s', 0.95],
  [80, 23, '1.2s', 0.85],
  [29, 73, '2.4s', 1.05],
  [73, 70, '0.7s', 0.8],
  [50, 16, '1.9s', 0.9],
  [13, 52, '3.1s', 0.75],
  [87, 50, '1.5s', 0.9],
  [41, 84, '3.5s', 0.8],
  [62, 31, '0.4s', 0.75],
];

// Soft muted alpine golden larch petals & wildflower pollen
const ALPINE_PETALS: ReadonlyArray<[number, number, string, string]> = [
  [15, 10, '0s', '#d1a854'],
  [37, 5, '2.9s', '#c48f3e'],
  [64, 8, '1.5s', '#e8dec5'],
  [84, 15, '4.6s', '#b87d3b'],
  [26, 36, '6.0s', '#e0c784'],
  [75, 42, '3.3s', '#efe8d8'],
];

// Antique muted banner confetti for Jester solo win
const JESTER_CONFETTI: ReadonlyArray<[number, string, string]> = [
  [12, '0s', '#b584de'],
  [24, '0.6s', '#dfc072'],
  [36, '1.2s', '#cf86a4'],
  [48, '0.3s', '#9a68c7'],
  [60, '1.7s', '#e8d299'],
  [72, '0.9s', '#c47a96'],
  [84, '1.4s', '#7fa8c4'],
  [53, '2.1s', '#b584de'],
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

  // Dawn walk-out and dusk walk-in choreography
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

  // Adaptive sizing calibrated to the painterly alpine clearing & elliptical cobblestone plaza
  const housePx = n <= 5 ? 82 : n <= 8 ? 70 : n <= 11 ? 60 : n <= 15 ? 51 : 43;
  const charPx = n <= 5 ? 54 : n <= 8 ? 46 : n <= 11 ? 40 : n <= 15 ? 35 : 29;
  const rxHouse = n <= 9 ? 36.8 : 38.8;
  const ryHouse = n <= 9 ? 34.4 : 36.6;
  const rxStand = n <= 9 ? 23.4 : n <= 14 ? 25.0 : 26.6;
  const ryStand = n <= 9 ? 19.6 : n <= 14 ? 21.8 : 23.6;

  const isJesterVictory = mood === 'victory' && winResult?.winner === 'jester';
  const jesterWinnerId = isJesterVictory ? winResult?.winningPlayerIds[0] : null;
  const isTrialActive =
    (phase === 'trial_defense' || phase === 'trial_vote' || phase === 'trial_verdict') &&
    Boolean(trial);
  const accusedId = isTrialActive ? trial!.accusedId : null;

  const lightsOn = mood === 'lobby' || mood === 'dusk';
  const doorsOpenForAlive = walkStage === 'walking_out' || walkStage === 'walking_in';

  // Seamless oil-painting atmospheric color grading matching home-alpine.jpg & day-alpine.jpg
  const mapFilter = isJesterVictory
    ? 'hue-rotate(228deg) saturate(1.12) brightness(0.66) contrast(1.08)'
    : mood === 'dusk'
      ? 'brightness(0.58) sepia(0.16) saturate(0.95) contrast(1.12) hue-rotate(-14deg)'
      : mood === 'lobby'
        ? 'brightness(0.75) saturate(0.92) contrast(1.07) hue-rotate(-5deg)'
        : mood === 'dawn'
          ? 'brightness(0.96) sepia(0.15) saturate(1.08) contrast(1.03)'
          : 'brightness(1.0) saturate(1.02) contrast(1.03)';

  const getPlayerCoords = (index: number) => {
    const safeN = Math.max(1, n);
    const theta = (2 * Math.PI * index) / safeN - Math.PI / 2;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);

    const cx = 50;
    const cy = 50.8;

    const hx = cx + rxHouse * cos;
    const hy = 50.2 + ryHouse * sin;

    // Front doorstep sits right below the cottage's flagstone step
    const dx = cx + (rxHouse - 5.2) * cos;
    const dy = 50.2 + (ryHouse - 4.5) * sin + 3.6;

    // Mid-meadow path (lobby stance & fallen bodies / mossy memorial stones)
    const mx = cx + (rxStand + (rxHouse - rxStand) * 0.45) * cos;
    const my = cy + (ryStand + (ryHouse - ryStand) * 0.45) * sin + 1.8;

    // Outer edge of the elliptical limestone cobblestone plaza
    const sx = cx + rxStand * cos;
    const sy = cy + ryStand * sin;

    // Stepping-stone start hugging the painted limestone plaza rim (~65° bird's-eye ellipse)
    const px = cx + 19.4 * cos;
    const py = cy + 14.3 * sin;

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
      className={`relative w-full aspect-square max-w-[600px] mx-auto rounded-3xl overflow-hidden frame-salem bg-[#161c17] no-select ${className}`}
    >
      {/* 1. PAINTERLY EUROPEAN ALPINE VILLAGE SQUARE MAP */}
      <img
        src="/art/village-map.jpg"
        alt="Piața satului alpin Nocturn"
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
                'radial-gradient(ellipse 92% 52% at 22% 0%, rgba(240, 178, 96, 0.28), transparent 70%), linear-gradient(180deg, rgba(246, 212, 148, 0.14) 0%, transparent 48%), radial-gradient(circle at 50% 50%, transparent 56%, rgba(12, 16, 14, 0.34) 100%)',
            }}
          />
          <div
            className="pointer-events-none absolute -top-10 left-[12%] w-28 h-[130%] anim-tos-sunray"
            style={{
              background:
                'linear-gradient(180deg, rgba(252, 236, 176, 0.24) 0%, rgba(235, 190, 102, 0.04) 65%, transparent 100%)',
            }}
          />
          <div
            className="pointer-events-none absolute -top-10 left-[40%] w-20 h-[120%] anim-tos-sunray"
            style={{
              animationDelay: '2.5s',
              background:
                'linear-gradient(180deg, rgba(252, 236, 176, 0.16) 0%, transparent 70%)',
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
                'radial-gradient(ellipse 85% 48% at 28% 8%, rgba(204, 110, 68, 0.22), transparent 65%), radial-gradient(circle at 50% 50%, rgba(16, 22, 36, 0.1) 28%, rgba(7, 10, 18, 0.62) 100%)',
            }}
          />
          <div
            className="pointer-events-none absolute inset-x-[-10%] bottom-0 h-1/2 anim-tos-mist"
            style={{
              background:
                'radial-gradient(ellipse 65% 40% at 32% 76%, rgba(182, 198, 216, 0.2), transparent 72%), radial-gradient(ellipse 58% 36% at 72% 84%, rgba(204, 214, 228, 0.16), transparent 72%)',
            }}
          />
        </>
      )}

      {mood === 'lobby' && (
        <>
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 80% 45% at 65% 0%, rgba(56, 84, 128, 0.2), transparent 65%), radial-gradient(circle at 50% 49%, rgba(235, 192, 112, 0.06) 22%, rgba(8, 12, 18, 0.48) 100%)',
            }}
          />
          <div
            className="pointer-events-none absolute inset-x-[-10%] bottom-0 h-[38%] anim-tos-mist"
            style={{
              background:
                'radial-gradient(ellipse 60% 42% at 28% 82%, rgba(186, 200, 218, 0.15), transparent 72%), radial-gradient(ellipse 55% 38% at 76% 86%, rgba(196, 208, 224, 0.13), transparent 72%)',
            }}
          />
        </>
      )}

      {(mood === 'day' || (mood === 'victory' && !isJesterVictory)) && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 45% at 18% 6%, rgba(250, 238, 202, 0.15), transparent 65%), radial-gradient(circle at 50% 50%, transparent 56%, rgba(10, 14, 11, 0.36) 100%)',
          }}
        />
      )}

      {/* Alive flickering warm candlelight halo aligned to the painted wrought-iron lantern */}
      <div
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full anim-tos-candle"
        style={{
          left: '56.9%',
          top: '38.8%',
          width: lightsOn ? '13.5%' : '7.5%',
          height: lightsOn ? '13.5%' : '7.5%',
          background:
            'radial-gradient(circle, rgba(255, 240, 184, 0.85) 0%, rgba(232, 162, 58, 0.4) 38%, transparent 72%)',
        }}
      />

      {/* 2. SOFT WEATHERED LIMESTONE STEPPING STONES (painterly, zero heavy black outlines) */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        {players.map((p, i) => {
          const { dx, dy, px, py } = getPlayerCoords(i);
          const steps = 4;
          return (
            <g key={`stones-${p.id}`} opacity={p.alive ? 0.72 : 0.42}>
              {Array.from({ length: steps }, (_, sIdx) => {
                const t = (sIdx + 0.65) / (steps + 0.35);
                const sx = px + (dx - px) * t;
                const sy = py + (dy - py) * t;
                const r = n <= 10 ? (sIdx % 2 === 0 ? 1.18 : 0.96) : 0.8;
                const tone = p.alive
                  ? sIdx % 2 === 0
                    ? '#c2b9a5'
                    : '#b0a793'
                  : '#7a7770';
                return (
                  <g key={sIdx}>
                    <ellipse
                      cx={sx + 0.14}
                      cy={sy + 0.22}
                      rx={r * 1.18}
                      ry={r * 0.78}
                      fill="rgba(18, 20, 14, 0.36)"
                    />
                    <ellipse
                      cx={sx}
                      cy={sy}
                      rx={r * 1.12}
                      ry={r * 0.74}
                      fill={tone}
                      stroke="rgba(46, 40, 32, 0.38)"
                      strokeWidth="0.18"
                    />
                  </g>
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
              ? 'radial-gradient(circle at 50% 47%, rgba(198, 152, 237, 0.4) 0%, rgba(126, 72, 182, 0.15) 26%, rgba(14, 7, 24, 0.56) 64%)'
              : 'radial-gradient(circle at 50% 47%, rgba(246, 224, 162, 0.25) 0%, rgba(0, 0, 0, 0.22) 30%, rgba(8, 10, 14, 0.54) 72%)',
          }}
        />
      )}

      {/* Drifting golden lantern motes during lobby & dusk */}
      {(mood === 'lobby' || mood === 'dusk') &&
        LANTERN_MOTES.map(([fx, fy, delay, sc], idx) => (
          <span
            key={`ff-${idx}`}
            className="pointer-events-none absolute rounded-full bg-[#f7e1a8] shadow-[0_0_9px_rgba(240,196,104,0.75)] anim-tos-firefly"
            style={{
              left: `${fx}%`,
              top: `${fy}%`,
              width: `${5 * sc}px`,
              height: `${5 * sc}px`,
              animationDelay: delay,
              zIndex: 85,
            }}
          />
        ))}

      {/* Gentle drifting alpine larch petals during day & dawn */}
      {(mood === 'day' || mood === 'dawn') &&
        ALPINE_PETALS.map(([lx, ly, delay, col], idx) => (
          <span
            key={`leaf-${idx}`}
            className="pointer-events-none absolute w-1.5 h-1 rounded-tl-full rounded-br-full anim-tos-leaf"
            style={{
              left: `${lx}%`,
              top: `${ly}%`,
              backgroundColor: col,
              animationDelay: delay,
              boxShadow: '0 1px 2px rgba(0,0,0,0.32)',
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

      {/* 3. ALPINE MEDIEVAL STONE-AND-TIMBER HOUSES LAYER (depth-sorted by Y) */}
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

      {/* 4. PAINTERLY MEDIEVAL CHARACTERS / FALLEN / MEMORIAL STONES LAYER */}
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
          x = 50;
          y = 44.2;
          scale = 1.3;
          pose = 'celebrate';
        } else if (isAccused) {
          // Stands centered atop the painted octagonal oak judgment dais
          x = 50;
          y = 44.8;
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
          y = my + 1.2;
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
                    'radial-gradient(circle, rgba(168,46,52,0.52) 0%, rgba(217,174,94,0.28) 46%, transparent 72%)',
                }}
              />
            )}

            {/* Self nomination selection wax ring */}
            {iNominated && (
              <span className="pointer-events-none absolute -inset-1.5 rounded-full border-2 border-[#cf6166] shadow-[0_0_16px_rgba(168,46,52,0.85)] animate-pulse" />
            )}

            {/* Floating Wax Secret Ballot Seal during Trial Vote */}
            {hasVotedSecretly && p.alive && !isAccused && (
              <span className="anim-tos-bubble absolute -top-4 left-1/2 text-[9px] px-1.5 py-0.5 rounded-full bg-[#b88d3d] text-[#fff8e6] font-display font-bold shadow-lg border border-[#f2d99d]">
                ✓
              </span>
            )}

            {/* Floating Public Verdict Seal (GUILTY / INNO / ABST.) */}
            {revealedVote && !isAccused && (
              <span
                className={`anim-tos-bubble absolute -top-5 left-1/2 font-display text-[8.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md border shadow-lg whitespace-nowrap ${
                  revealedVote === 'guilty'
                    ? 'bg-[#6e1c21] text-[#fce8e8] border-[#e09b9e]'
                    : revealedVote === 'innocent'
                      ? 'bg-[#1b4d3c] text-[#e4f7ef] border-[#8fd4b6]'
                      : 'bg-[#2c313b] text-[#e8dfd0] border-[#b8ae9c]'
                }`}
              >
                {revealedVote === 'guilty'
                  ? 'GUILTY'
                  : revealedVote === 'innocent'
                    ? 'INNO'
                    : 'ABST.'}
              </span>
            )}

            {/* Nomination vote counter wax badge */}
            {nomCount > 0 && p.alive && (
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded-full bg-[#751d23] text-[#fcebe8] border border-[#e6be78] shadow-lg whitespace-nowrap">
                {nomCount}/{votesNeededForTrial}
              </span>
            )}

            {/* Detailed Painterly Medieval Character SVG */}
            <div
              className={
                clickable
                  ? 'transition-transform duration-150 group-hover:scale-110 group-active:scale-95'
                  : ''
              }
            >
              <CharacterSprite
                avatarId={p.avatarId}
                pose={pose}
                flipX={flipX}
                mayorRevealed={p.mayorRevealed}
                isBlackmailedSelf={isSelf && me.blackmailedToday}
                size={charPx}
              />
            </div>

            {/* Engraved Walnut & Antique-Brass Nameplate */}
            <div
              className={`nameplate-salem -mt-1 px-1.5 py-[1.5px] rounded-md text-[10px] leading-tight font-semibold whitespace-nowrap max-w-[88px] truncate border ${
                !p.alive
                  ? 'text-[#a39887] border-[#786e5f]/65 line-through'
                  : isSelf
                    ? 'text-[#f7e2b0] border-[#e0be72]/85'
                    : isAccused
                      ? 'text-[#fce3e4] border-[#d66c71]/90'
                      : 'text-[#f2e8d5] border-[#c9a35b]/38'
              }`}
            >
              <span className="text-[#d5b26b]/80 mr-0.5 font-mono text-[8.5px]">{i + 1}.</span>
              {p.name}
            </div>

            {/* Revealed Role sub-pill on fallen players or Chronicle end screen */}
            {(finalRole || (!p.alive && p.revealedRole && n <= 13)) && (
              <div
                className={`mt-[1px] px-1.5 py-[0.5px] rounded text-[8.5px] font-display font-bold leading-tight whitespace-nowrap shadow border ${
                  ROLES[(finalRole ?? p.revealedRole)!].faction === 'mafia'
                    ? 'bg-[#361114]/95 text-[#f5c2c4] border-[#b84c52]/60'
                    : ROLES[(finalRole ?? p.revealedRole)!].faction === 'town'
                      ? 'bg-[#112c22]/95 text-[#b7ebd3] border-[#4d9c7a]/60'
                      : 'bg-[#28153b]/95 text-[#e4ccf7] border-[#a878d4]/60'
                }`}
              >
                {ROLES[(finalRole ?? p.revealedRole)!].name}
              </div>
            )}
          </button>
        );
      })}

      {/* Engraved Antique Brass Inner Cartographer Frame & Concentric Corner Filigree */}
      <div className="pointer-events-none absolute inset-[5.5px] rounded-[16.5px] border border-[#c9a35b]/25 z-[91]" />
      <div className="pointer-events-none absolute inset-0 z-[92]">
        <CornerFiligree radius="3xl" color="#e5c782" />
      </div>

      {/* Corner Time-of-Day Heraldic Pill */}
      <div className="pointer-events-none absolute top-3 left-3 z-[93] px-3 py-1 rounded-full nameplate-salem border border-[#c9a35b]/45 text-[10px] font-display font-bold tracking-[0.14em] text-[#f2d99d]">
        {mood === 'lobby' && `✦ Satul din Vale (${n} case)`}
        {mood === 'dusk' && `☾ Amurg · Noaptea ${nightNumber}`}
        {mood === 'dawn' && `☀ Zorii Zilei ${dayNumber}`}
        {mood === 'day' &&
          (isTrialActive ? `⚖ Judecata · Ziua ${dayNumber}` : `☀ Sfatul · Ziua ${dayNumber}`)}
        {mood === 'victory' &&
          (isJesterVictory ? '✦ Triumful Jesterului' : '♛ Sfârșitul Cronicii')}
      </div>

      {/* Subtle tap hint during Day Discussion */}
      {mood === 'day' && phase === 'day_discussion' && me.alive && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-[93] px-3.5 py-0.5 rounded-full nameplate-salem border border-[#c9a35b]/30 font-serif-medieval italic text-[11px] text-[#efe2c6]/90 whitespace-nowrap">
          Apasă pe un sătean pt nominalizare · pe mormânt pt Will
        </div>
      )}
    </div>
  );
};
