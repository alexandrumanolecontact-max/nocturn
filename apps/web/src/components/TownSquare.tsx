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

const TREE_SPOTS: ReadonlyArray<[number, number, number]> = [
  [6, 11, 0.9],
  [18, 6, 0.72],
  [82, 6, 0.78],
  [94, 12, 0.92],
  [4, 48, 0.75],
  [96, 48, 0.75],
  [6, 87, 0.92],
  [93, 88, 0.88],
];

const FIREFLIES: ReadonlyArray<[number, number, string]> = [
  [24, 28, '0s'],
  [74, 30, '1.1s'],
  [33, 68, '2.2s'],
  [68, 64, '0.7s'],
  [50, 22, '1.8s'],
  [18, 52, '2.9s'],
  [81, 51, '1.4s'],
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

  // Trigger authentic Town of Salem house exit (dawn) and house entry (dusk) animations!
  const [walkStage, setWalkStage] = useState<WalkStage>(() =>
    mood === 'dawn' ? 'inside' : 'outside',
  );

  useEffect(() => {
    const timers: number[] = [];
    if (mood === 'dawn') {
      setWalkStage('inside');
      timers.push(window.setTimeout(() => setWalkStage('walking_out'), 120));
      timers.push(window.setTimeout(() => setWalkStage('outside'), 1580));
    } else if (mood === 'dusk') {
      setWalkStage('outside');
      timers.push(window.setTimeout(() => setWalkStage('walking_in'), 260));
      timers.push(window.setTimeout(() => setWalkStage('inside'), 1720));
    } else {
      setWalkStage('outside');
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [mood, dayNumber, nightNumber]);

  // Smooth adaptive sizing from 1..24 players
  const housePx = n <= 6 ? 68 : n <= 9 ? 58 : n <= 13 ? 49 : n <= 17 ? 42 : 36;
  const charPx = n <= 6 ? 48 : n <= 9 ? 42 : n <= 13 ? 36 : n <= 17 ? 31 : 27;
  const rxHouse = n <= 8 ? 38.5 : 41.2;
  const ryHouse = n <= 8 ? 35.5 : 38.5;
  const rxStand = n <= 8 ? 22.8 : n <= 13 ? 25.5 : 27.6;
  const ryStand = n <= 8 ? 20.8 : n <= 13 ? 23.4 : 25.2;

  const isJesterVictory = mood === 'victory' && winResult?.winner === 'jester';
  const jesterWinnerId = isJesterVictory ? winResult?.winningPlayerIds[0] : null;
  const isTrialActive =
    (phase === 'trial_defense' || phase === 'trial_vote' || phase === 'trial_verdict') &&
    Boolean(trial);
  const accusedId = isTrialActive ? trial!.accusedId : null;

  const lightsOn = mood === 'lobby' || mood === 'dusk';
  const doorsOpenForAlive = walkStage === 'walking_out' || walkStage === 'walking_in';

  // Atmospheric ground palette per time of day
  const bgGradient =
    isJesterVictory
      ? 'radial-gradient(circle at 50% 48%, #3c1e59 0%, #24123b 52%, #130921 100%)'
      : mood === 'dusk'
        ? 'radial-gradient(circle at 50% 42%, #293629 0%, #1c2420 55%, #11151c 100%)'
        : mood === 'lobby'
          ? 'radial-gradient(circle at 50% 46%, #2f432e 0%, #1f2e22 58%, #131c18 100%)'
          : mood === 'dawn'
            ? 'radial-gradient(circle at 50% 38%, #4d5a35 0%, #313d27 58%, #1d221c 100%)'
            : 'radial-gradient(circle at 50% 48%, #4b6136 0%, #334527 60%, #1f2a1b 100%)';

  const getPlayerCoords = (index: number) => {
    const safeN = Math.max(1, n);
    const theta = (2 * Math.PI * index) / safeN - Math.PI / 2;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);

    const hx = 50 + rxHouse * cos;
    const hy = 50 + ryHouse * sin;

    // Doorstep sits slightly inward + slightly down from house center
    const dx = 50 + (rxHouse - 5.2) * cos;
    const dy = 50 + (ryHouse - 4.6) * sin + 2.8;

    // Dead body / tombstone sits partway down the player's path
    const mx = 50 + (rxStand + (rxHouse - rxStand) * 0.42) * cos;
    const my = 50 + (ryStand + (ryHouse - ryStand) * 0.42) * sin + 2.4;

    // Standing position in the town circle
    const sx = 50 + rxStand * cos;
    const sy = 50 + ryStand * sin + 1.5;

    return { hx, hy, dx, dy, mx, my, sx, sy, cos, sin };
  };

  const isFreshlyDead = (p: PublicPlayerView): boolean => {
    if (p.alive || !p.diedOn) return false;
    if (p.diedOn.phase === 'night' && p.diedOn.number === nightNumber) return true;
    if (p.diedOn.phase === 'day' && p.diedOn.number === dayNumber) return true;
    return false;
  };

  return (
    <div
      className={`relative w-full aspect-square max-w-[580px] mx-auto rounded-3xl overflow-hidden border border-amber-500/30 shadow-[0_18px_50px_rgba(0,0,0,0.65)] no-select ${className}`}
      style={{ background: bgGradient }}
    >
      {/* Subtle top time-of-day atmospheric tint */}
      {mood === 'dawn' && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 90% 45% at 50% 0%, rgba(251, 146, 60, 0.25), transparent 70%)',
          }}
        />
      )}
      {mood === 'dusk' && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 90% 50% at 50% 0%, rgba(190, 24, 93, 0.2), transparent 65%), radial-gradient(circle at 50% 50%, transparent 45%, rgba(0, 0, 12, 0.55) 100%)',
          }}
        />
      )}
      {mood === 'day' && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 40% at 30% 10%, rgba(253, 224, 71, 0.14), transparent 65%), radial-gradient(circle at 50% 50%, transparent 58%, rgba(8, 12, 8, 0.45) 100%)',
          }}
        />
      )}

      {/* Ground SVG: radiating dirt paths, cobblestone ring, center wooden Trial Platform / Gallows, pine trees */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="none"
      >
        {/* Soft grass patches */}
        <ellipse cx="50" cy="50" rx="45" ry="42" fill="rgba(255,255,255,0.025)" />
        <ellipse cx="50" cy="50" rx="31" ry="28.5" fill="rgba(0,0,0,0.08)" />

        {/* Radiating cobblestone/dirt paths from each house to center plaza */}
        {players.map((p, i) => {
          const { hx, hy } = getPlayerCoords(i);
          return (
            <line
              key={`path-${p.id}`}
              x1={hx}
              y1={hy + 2}
              x2="50"
              y2="50"
              stroke={p.alive ? '#8a7558' : '#574e44'}
              strokeWidth={n <= 10 ? 3.2 : 2.1}
              strokeOpacity={p.alive ? 0.55 : 0.35}
              strokeLinecap="round"
            />
          );
        })}

        {/* Outer dirt ring under the standing characters */}
        <ellipse
          cx="50"
          cy="51"
          rx={rxStand}
          ry={ryStand}
          fill="none"
          stroke="#968162"
          strokeWidth="5.2"
          strokeOpacity="0.45"
        />

        {/* Central cobblestone square */}
        <ellipse cx="50" cy="50.5" rx="14.5" ry="12.6" fill="#6b6761" stroke="#36322d" strokeWidth="0.9" />
        <ellipse
          cx="50"
          cy="50.5"
          rx="12.6"
          ry="10.8"
          fill="#7d7870"
          stroke="#524d47"
          strokeWidth="0.6"
          strokeDasharray="2.5 1.8"
        />

        {/* Center Wooden Town Platform / Gallows (classic Salem centerpiece!) */}
        <g transform="translate(50, 50.5)">
          {/* Shadow */}
          <ellipse cx="0" cy="5.5" rx="9.8" ry="3.6" fill="rgba(0,0,0,0.42)" />
          {/* Wooden deck */}
          <polygon
            points="-8.5,1 8.5,1 9.5,4.8 -9.5,4.8"
            fill="#4d311c"
            stroke="#1e130b"
            strokeWidth="0.6"
          />
          <polygon
            points="-7.2,-3.2 7.2,-3.2 8.5,1 -8.5,1"
            fill="#7a5130"
            stroke="#1e130b"
            strokeWidth="0.6"
          />
          {/* Plank lines */}
          <line x1="-4" y1="-3.2" x2="-4.6" y2="1" stroke="#4d311c" strokeWidth="0.35" />
          <line x1="0" y1="-3.2" x2="0" y2="1" stroke="#4d311c" strokeWidth="0.35" />
          <line x1="4" y1="-3.2" x2="4.6" y2="1" stroke="#4d311c" strokeWidth="0.35" />
          {/* Steps */}
          <rect x="-2.6" y="4.2" width="5.2" height="1.5" fill="#664226" stroke="#1e130b" strokeWidth="0.4" />
          {/* Symbolic Salem gallows post behind platform */}
          <rect x="5.4" y="-12.5" width="1.5" height="11" fill="#472c18" stroke="#1e130b" strokeWidth="0.45" />
          <rect x="-1.6" y="-12.5" width="8.5" height="1.35" fill="#472c18" stroke="#1e130b" strokeWidth="0.45" />
          <line x1="5.4" y1="-9" x2="2.8" y2="-11.5" stroke="#472c18" strokeWidth="0.9" />
          {/* Tiny lantern hanging on beam during lobby/dusk, rope during trial */}
          {isTrialActive ? (
            <g>
              <line x1="0" y1="-11.2" x2="0" y2="-6.5" stroke="#c8a86b" strokeWidth="0.55" />
              <ellipse cx="0" cy="-5.7" rx="0.9" ry="1.2" fill="none" stroke="#c8a86b" strokeWidth="0.55" />
            </g>
          ) : (
            <g>
              <line x1="0" y1="-11.2" x2="0" y2="-8.6" stroke="#1c1917" strokeWidth="0.4" />
              <circle
                cx="0"
                cy="-7.7"
                r="1.15"
                fill={lightsOn ? '#fde047' : '#d97706'}
                opacity="0.9"
              />
              {lightsOn && <circle cx="0" cy="-7.7" r="4" fill="#f59e0b" opacity="0.22" />}
            </g>
          )}
        </g>

        {/* Perimeter pine trees */}
        {TREE_SPOTS.map(([tx, ty, sc], i) => (
          <g key={i} transform={`translate(${tx}, ${ty}) scale(${sc})`} opacity="0.72">
            <ellipse cx="0" cy="4.2" rx="4.2" ry="1.6" fill="rgba(0,0,0,0.4)" />
            <rect x="-0.9" y="1.5" width="1.8" height="3" fill="#3b2416" />
            <polygon points="0,-6 -4.5,1 4.5,1" fill="#1b3320" stroke="#0d1a10" strokeWidth="0.4" />
            <polygon points="0,-9 -3.6,-2.5 3.6,-2.5" fill="#234229" stroke="#0d1a10" strokeWidth="0.4" />
          </g>
        ))}
      </svg>

      {/* Center Spotlight during Trial or Jester Win */}
      {(isTrialActive || isJesterVictory) && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: isJesterVictory
              ? 'radial-gradient(circle at 50% 48%, rgba(192, 132, 252, 0.38) 0%, rgba(168, 85, 247, 0.08) 26%, transparent 50%)'
              : 'radial-gradient(circle at 50% 48%, rgba(251, 191, 36, 0.25) 0%, rgba(0, 0, 0, 0.35) 36%, rgba(0, 0, 0, 0.52) 100%)',
          }}
        />
      )}

      {/* Drifting fireflies during lobby & dusk */}
      {(mood === 'lobby' || mood === 'dusk') &&
        FIREFLIES.map(([fx, fy, delay], idx) => (
          <span
            key={idx}
            className="pointer-events-none absolute w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_#fde047] anim-tos-firefly"
            style={{ left: `${fx}%`, top: `${fy}%`, animationDelay: delay }}
          />
        ))}

      {/* Empty Lobby hint if somehow 0 players */}
      {n === 0 && (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-stone-400">
          Se încarcă orașul...
        </div>
      )}

      {/* 1. HOUSES LAYER (sorted by Y for authentic depth!) */}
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

      {/* 2. CHARACTERS / FALLEN BODIES / TOMBSTONES LAYER */}
      {players.map((p, i) => {
        const { dx, dy, mx, my, sx, sy, cos } = getPlayerCoords(i);
        const isSelf = p.id === me.id;
        const isAccused = p.id === accusedId;
        const isJesterCenter = p.id === jesterWinnerId;
        const isSpotlight = spotlightPlayerId === p.id;
        const freshlyDead = isFreshlyDead(p);

        // Determine target (x, y), scale, opacity & sprite pose!
        let x = sx;
        let y = sy;
        let scale = 1;
        let opacity = 1;
        let pose: CharacterPose = 'idle';

        if (isJesterCenter) {
          x = 50;
          y = 46;
          scale = 1.28;
          pose = 'celebrate';
        } else if (isAccused) {
          x = 50;
          y = 46.5;
          scale = 1.22;
          if (phase === 'trial_verdict' && trial?.verdict === 'guilty') {
            pose = trial.lynchAnnouncement?.role === 'jester' ? 'celebrate' : 'fallen';
          } else {
            pose = 'idle';
          }
        } else if (!p.alive) {
          x = mx;
          y = my;
          pose = freshlyDead ? 'fallen' : 'tombstone';
          if (isSpotlight) scale = 1.18;
        } else {
          // Alive player
          if (mood === 'lobby') {
            x = mx;
            y = my + 1.5;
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
            scale = 0.55;
            opacity = 0;
            pose = 'idle';
          } else if (walkStage === 'walking_in') {
            x = dx;
            y = dy;
            scale = 0.65;
            opacity = 0.15;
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
            className={`absolute flex flex-col items-center focus:outline-none ${
              clickable ? 'cursor-pointer' : 'cursor-default'
            }`}
            style={{
              left: `${x}%`,
              top: `${y}%`,
              opacity,
              transform: `translate(-50%, -50%) scale(${scale})`,
              transition:
                'left 1.32s cubic-bezier(0.22, 0.85, 0.36, 1), top 1.32s cubic-bezier(0.22, 0.85, 0.36, 1), transform 0.65s ease, opacity 0.55s ease',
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
                className="pointer-events-none absolute -inset-3 rounded-full animate-pulse"
                style={{
                  background:
                    'radial-gradient(circle, rgba(239,68,68,0.45) 0%, rgba(251,191,36,0.22) 45%, transparent 72%)',
                }}
              />
            )}

            {/* Self selection ring */}
            {iNominated && (
              <span className="pointer-events-none absolute -inset-1.5 rounded-full border-2 border-red-500 shadow-[0_0_12px_rgba(239,68,68,0.8)] animate-pulse" />
            )}

            {/* Floating Secret Ballot Icon during Trial Vote */}
            {hasVotedSecretly && p.alive && !isAccused && (
              <span className="anim-tos-bubble absolute -top-4 left-1/2 text-[10px] px-1.5 py-0.5 rounded-full bg-amber-400 text-stone-950 font-extrabold shadow">
                ✓
              </span>
            )}

            {/* Floating Public Verdict Bubble (GUILTY / INNO / ABSTAIN) */}
            {revealedVote && !isAccused && (
              <span
                className={`anim-tos-bubble absolute -top-5 left-1/2 text-[9px] font-extrabold uppercase tracking-wide px-1.5 py-0.5 rounded-md border shadow-md whitespace-nowrap ${
                  revealedVote === 'guilty'
                    ? 'bg-red-700 text-white border-red-300'
                    : revealedVote === 'innocent'
                      ? 'bg-emerald-700 text-white border-emerald-300'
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

            {/* Character SVG Sprite */}
            <CharacterSprite
              avatarId={p.avatarId}
              pose={pose}
              flipX={flipX}
              mayorRevealed={p.mayorRevealed}
              isBlackmailedSelf={isSelf && me.blackmailedToday}
              size={charPx}
            />

            {/* Crisp Nameplate Pill */}
            <div
              className={`-mt-1 px-1.5 py-[1px] rounded-md text-[10px] leading-tight font-semibold whitespace-nowrap max-w-[82px] truncate border shadow ${
                !p.alive
                  ? 'bg-black/80 text-stone-400 border-stone-700/80 line-through'
                  : isSelf
                    ? 'bg-amber-950/90 text-amber-200 border-amber-400/70'
                    : isAccused
                      ? 'bg-red-950/95 text-red-100 border-red-400/80'
                      : 'bg-black/75 text-stone-100 border-white/15'
              }`}
            >
              <span className="opacity-60 mr-0.5 font-mono text-[9px]">{i + 1}.</span>
              {p.name}
            </div>

            {/* Revealed Role sub-pill on dead players or Victory screen */}
            {(finalRole || (!p.alive && p.revealedRole && n <= 12)) && (
              <div
                className={`mt-[1px] px-1 py-0 rounded text-[8.5px] font-bold leading-tight whitespace-nowrap ${
                  ROLES[(finalRole ?? p.revealedRole)!].faction === 'mafia'
                    ? 'bg-red-900/90 text-red-200'
                    : ROLES[(finalRole ?? p.revealedRole)!].faction === 'town'
                      ? 'bg-emerald-900/90 text-emerald-200'
                      : 'bg-purple-900/90 text-purple-200'
                }`}
              >
                {ROLES[(finalRole ?? p.revealedRole)!].name}
              </div>
            )}
          </button>
        );
      })}

      {/* Corner Time-of-Day Legend Pill */}
      <div className="pointer-events-none absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-sm border border-white/10 text-[10px] font-semibold text-amber-200/90">
        {mood === 'lobby' && `🏘️ Orașul (${n} case)`}
        {mood === 'dusk' && `🌆 Se lasă noaptea ${nightNumber}...`}
        {mood === 'dawn' && `🌅 Zorii Zilei ${dayNumber}`}
        {mood === 'day' &&
          (isTrialActive ? `⚖️ Proces — Ziua ${dayNumber}` : `☀️ Piața · Ziua ${dayNumber}`)}
        {mood === 'victory' && (isJesterVictory ? '🃏 Triumful Jesterului!' : '🏆 Finalul Meciului')}
      </div>

      {/* Subtle tap hint during Day Discussion */}
      {mood === 'day' && phase === 'day_discussion' && me.alive && (
        <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-black/60 border border-white/10 text-[9.5px] text-stone-300 whitespace-nowrap">
          Apasă pe un personaj pt nominalizare · pe mort pt Will
        </div>
      )}
    </div>
  );
};
