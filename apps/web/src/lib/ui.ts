import { useEffect, useState } from 'react';
import type { Faction, RoleId } from '@nocturn/engine';
import { ROLES } from '@nocturn/engine';

export function useCountdown(
  phaseEndsAt: number | null,
  phaseRemainingMs: number | null,
  paused: boolean,
  serverNow: number,
): number {
  const [offset] = useState(() => serverNow - Date.now());
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    if (paused && phaseRemainingMs !== null) return Math.ceil(phaseRemainingMs / 1000);
    if (!phaseEndsAt) return 0;
    return Math.max(0, Math.ceil((phaseEndsAt - serverNow) / 1000));
  });

  useEffect(() => {
    if (paused) {
      setSecondsLeft(phaseRemainingMs ? Math.max(0, Math.ceil(phaseRemainingMs / 1000)) : 0);
      return;
    }
    if (!phaseEndsAt) {
      setSecondsLeft(0);
      return;
    }
    const tick = () => {
      const approxServerNow = Date.now() + offset;
      setSecondsLeft(Math.max(0, Math.ceil((phaseEndsAt - approxServerNow) / 1000)));
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [phaseEndsAt, phaseRemainingMs, paused, serverNow, offset]);

  return secondsLeft;
}

export function formatTimer(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

export function factionBadgeClasses(faction: Faction): string {
  switch (faction) {
    case 'town':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
    case 'mafia':
      return 'bg-red-500/18 text-red-300 border-red-500/40';
    case 'neutral':
      return 'bg-purple-500/18 text-purple-300 border-purple-500/40';
  }
}

export function factionTextClass(faction: Faction): string {
  switch (faction) {
    case 'town':
      return 'text-emerald-400';
    case 'mafia':
      return 'text-red-400';
    case 'neutral':
      return 'text-purple-400';
  }
}

export function factionLabelRo(faction: Faction): string {
  switch (faction) {
    case 'town':
      return 'Town';
    case 'mafia':
      return 'Mafia';
    case 'neutral':
      return 'Neutral';
  }
}

export function roleLabel(role: RoleId, instanceIndex?: number): string {
  const name = ROLES[role].name;
  return instanceIndex ? `${name} #${instanceIndex}` : name;
}
