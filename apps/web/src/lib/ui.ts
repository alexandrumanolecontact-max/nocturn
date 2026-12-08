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
      return 'bg-[#123328]/85 text-[#a7e3c6] border-[#4ca07a]/45';
    case 'mafia':
      return 'bg-[#421317]/88 text-[#f5b7b7] border-[#b8464c]/55';
    case 'neutral':
      return 'bg-[#2e1844]/88 text-[#e0c4f8] border-[#9b6ac7]/50';
  }
}

export function factionTextClass(faction: Faction): string {
  switch (faction) {
    case 'town':
      return 'text-[#7fd4ad]';
    case 'mafia':
      return 'text-[#e88a8e]';
    case 'neutral':
      return 'text-[#cfa4f5]';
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
