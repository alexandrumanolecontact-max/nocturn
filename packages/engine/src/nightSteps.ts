import { getEligibleRolesForSlot } from './balancer.js';
import { ROLES, TOWN_NIGHT_ORDER } from './roles.js';
import type { GameState, NightStep, RoleId } from './types.js';

function couldRoleStillBeAliveInRanked(roleId: RoleId, state: GameState): boolean {
  const def = ROLES[roleId];

  // Count publicly revealed (dead) players who originally held this role
  const deadWithRole = state.players.filter(
    (p) => !p.alive && p.originalRole === roleId,
  ).length;

  // If unique and already publicly dead, impossible to still be alive
  if (def.unique && deadWithRole >= 1) {
    return false;
  }

  // Count how many slots in the game could possibly produce this role
  const eligibleSlotCount = state.slots.filter((slot) =>
    getEligibleRolesForSlot(slot).includes(roleId),
  ).length;

  if (eligibleSlotCount === 0) {
    return false;
  }

  const maxPossible = Math.min(eligibleSlotCount, def.maxCount);
  if (deadWithRole >= maxPossible) {
    return false;
  }

  // Check solo-Godfather anti-Sheriff guard
  const mafiaSlotCount = state.slots.filter((s) => s.faction === 'mafia').length;
  const soloGF =
    mafiaSlotCount === 1 &&
    state.slots.some((s) => s.kind === 'fixed' && s.role === 'godfather');
  if (soloGF && roleId === 'sheriff') {
    return false;
  }

  // Also ensure there is at least one unrevealed (alive & not revealed Mayor) slot of that faction
  const aliveUnrevealedFactionCount = state.players.filter(
    (p) =>
      p.alive &&
      !(p.role === 'mayor' && p.mayorRevealed) &&
      p.role !== null &&
      ROLES[p.role].faction === def.faction,
  ).length;

  // Wait: don't leak faction alive counts from other factions — check public dead count vs total faction slots!
  const totalFactionSlots = state.slots.filter((s) => s.faction === def.faction).length;
  const knownDeadOrRevealedFaction = state.players.filter(
    (p) =>
      (!p.alive && p.originalRole !== null && ROLES[p.originalRole].faction === def.faction) ||
      (p.alive && p.role === 'mayor' && p.mayorRevealed && def.faction === 'town'),
  ).length;

  if (knownDeadOrRevealedFaction >= totalFactionSlots) {
    return false;
  }

  void aliveUnrevealedFactionCount;
  return true;
}

/**
 * Builds the ordered list of wake-up steps for the current night.
 * - All alive Mafia wake up together (eyes open + hand signs IRL!).
 * - In `classic`/`custom`, dead roles are skipped cleanly.
 * - In `ranked`, absent roles that COULD still live inside unrevealed slots are added
 *   as `isPhantom: true` steps with fixed duration so timing never leaks information!
 * - Any duplicated Town/SK role gets distinct sequential `#1` / `#2` steps so players
 *   never lock eyes accidentally!
 */
export function buildNightSteps(state: GameState): NightStep[] {
  const steps: NightStep[] = [];
  const { settings, nightNumber, players } = state;
  const isRanked = settings.preset === 'ranked';

  // 1. Mafia wake together if any Mafia is alive
  const aliveMafia = players.filter(
    (p) => p.alive && p.role !== null && ROLES[p.role].faction === 'mafia',
  );
  if (aliveMafia.length > 0) {
    steps.push({
      id: `n${nightNumber}-mafia`,
      key: 'mafia',
      label: 'Mafia',
      wakeAudioRo:
        aliveMafia.length > 1
          ? 'Mafia se trezește. Priviți-vă, decideți prin semne și alegeți pe telefon.'
          : 'Mafia se trezește și își alege ținta pe telefon.',
      sleepAudioRo: 'Mafia adoarme.',
      durationSec: settings.mafiaNightSeconds,
      isPhantom: false,
    });
  }

  // 2. Active Town roles one by one
  for (const roleId of TOWN_NIGHT_ORDER) {
    if (roleId === 'vigilante' && nightNumber === 1) {
      continue; // Vigilante cannot shoot on Night 1
    }

    const def = ROLES[roleId];
    const aliveWithRole = players
      .filter((p) => p.alive && p.role === roleId)
      .sort((a, b) => (a.instanceIndex ?? 1) - (b.instanceIndex ?? 1));

    if (aliveWithRole.length > 0) {
      const hadMultiple =
        aliveWithRole.length > 1 || aliveWithRole.some((p) => p.instanceIndex !== undefined);

      for (const p of aliveWithRole) {
        const idx = hadMultiple ? (p.instanceIndex ?? 1) : undefined;
        const suffix = idx ? ` numărul ${idx}` : '';
        const label = idx ? `${def.name} #${idx}` : def.name;
        steps.push({
          id: `n${nightNumber}-${roleId}${idx ? `-${idx}` : ''}`,
          key: roleId,
          instanceIndex: idx,
          label,
          wakeAudioRo: idx
            ? `${def.name}${suffix} se trezește și își face alegerea.`
            : def.narratorWakeRo,
          sleepAudioRo: idx ? `${def.name}${suffix} adoarme.` : def.narratorSleepRo,
          durationSec: settings.roleNightSeconds,
          isPhantom: false,
        });
      }
    } else if (isRanked && couldRoleStillBeAliveInRanked(roleId, state)) {
      // Phantom step so timing/announcements never reveal which RT/TI/TP/TK/TS rolled
      steps.push({
        id: `n${nightNumber}-${roleId}-phantom`,
        key: roleId,
        label: def.name,
        wakeAudioRo: def.narratorWakeRo,
        sleepAudioRo: def.narratorSleepRo,
        durationSec: settings.roleNightSeconds,
        isPhantom: true,
      });
    }
  }

  // 3. Serial Killer (only if alive; NK slot only holds SK, so death is public knowledge)
  const aliveSK = players
    .filter((p) => p.alive && p.role === 'serial_killer')
    .sort((a, b) => (a.instanceIndex ?? 1) - (b.instanceIndex ?? 1));

  if (aliveSK.length > 0) {
    const def = ROLES.serial_killer;
    const hadMultiple =
      aliveSK.length > 1 || aliveSK.some((p) => p.instanceIndex !== undefined);

    for (const p of aliveSK) {
      const idx = hadMultiple ? (p.instanceIndex ?? 1) : undefined;
      const suffix = idx ? ` numărul ${idx}` : '';
      const label = idx ? `${def.name} #${idx}` : def.name;
      steps.push({
        id: `n${nightNumber}-serial_killer${idx ? `-${idx}` : ''}`,
        key: 'serial_killer',
        instanceIndex: idx,
        label,
        wakeAudioRo: idx
          ? `Serial Killer${suffix} se trezește și își alege victima.`
          : def.narratorWakeRo,
        sleepAudioRo: idx ? `Serial Killer${suffix} adoarme.` : def.narratorSleepRo,
        durationSec: settings.roleNightSeconds,
        isPhantom: false,
      });
    }
  }

  return steps;
}

export function isPlayerActiveOnStep(
  player: { alive: boolean; role: RoleId | null; instanceIndex?: number },
  step: NightStep | null,
): boolean {
  if (!step || !player.alive || !player.role) return false;
  if (step.key === 'mafia') {
    return ROLES[player.role].faction === 'mafia';
  }
  if (player.role !== step.key) return false;
  if (step.instanceIndex !== undefined) {
    return (player.instanceIndex ?? 1) === step.instanceIndex;
  }
  return true;
}
