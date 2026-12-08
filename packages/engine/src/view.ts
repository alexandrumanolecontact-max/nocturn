import { getBalanceSummary, isNoKillNight1Active } from './balancer.js';
import { isPlayerActiveOnStep } from './nightSteps.js';
import { isMafiaRole } from './roles.js';
import { getTotalAliveVoteWeight, getVoteWeight } from './victory.js';
import type {
  ClientGameView,
  GameState,
  MafiaTeamSelection,
  PlayerState,
  PublicPlayerView,
} from './types.js';

/**
 * Builds the strictly filtered, anti-cheat ClientGameView for a single player.
 * Never exposes:
 * - Other living players' roles (except revealed Mayor, or Mafia teammates to Mafia)
 * - Other living players' Last Wills
 * - Whether a night step is a phantom step
 * - Secret trial votes before the verdict phase
 */
export function buildClientView(state: GameState, viewerId: string): ClientGameView {
  const viewer = state.players.find((p) => p.id === viewerId);
  if (!viewer) {
    throw new Error(`Viewer ${viewerId} not found in room ${state.roomCode}`);
  }

  const isGameOver = state.phase === 'game_over';
  const noKillTonight =
    state.nightNumber === 1 && isNoKillNight1Active(state.players.length, state.settings);

  const currentStep =
    state.phase === 'night_step'
      ? (state.nightSteps[state.currentNightStepIndex] ?? null)
      : null;

  const isMyTurnTonight =
    state.phase === 'night_step' && isPlayerActiveOnStep(viewer, currentStep);

  let canActTonight = isMyTurnTonight;
  let cannotActReasonRo: string | undefined;

  if (isMyTurnTonight && viewer.role) {
    if (
      noKillTonight &&
      (viewer.role === 'godfather' ||
        viewer.role === 'mafioso' ||
        viewer.role === 'serial_killer')
    ) {
      canActTonight = false;
      cannotActReasonRo =
        'Noaptea 1 este fără crimă — recunoașteți-vă colegii și așteptați finalul fazei.';
    } else if (viewer.role === 'vigilante' && viewer.guiltyVigilante) {
      canActTonight = false;
      cannotActReasonRo = 'Vinovăția te copleșește — nu mai poți folosi arma.';
    } else if (viewer.role === 'vigilante' && viewer.usesLeft <= 0) {
      canActTonight = false;
      cannotActReasonRo = 'Nu mai ai gloanțe.';
    } else if (viewer.role === 'veteran' && viewer.usesLeft <= 0) {
      canActTonight = false;
      cannotActReasonRo = 'Nu mai ai alerte disponibile.';
    }
  }

  // Mafia teammates (visible only to Mafia players once roles are assigned)
  const viewerIsMafia = viewer.role !== null && isMafiaRole(viewer.role);
  const mafiaTeam: MafiaTeamSelection[] =
    viewerIsMafia && state.phase !== 'lobby'
      ? state.players
          .filter((p) => p.role !== null && isMafiaRole(p.role))
          .map((p) => {
            const act = state.nightActions[p.id];
            return {
              playerId: p.id,
              playerName: p.name,
              role: p.role!,
              alive: p.alive,
              targetId: act?.targetId ?? null,
              confirmed: Boolean(act?.confirmed),
            };
          })
      : [];

  // Public players
  const players: PublicPlayerView[] = state.players.map((p: PlayerState) => {
    const showRole =
      isGameOver ||
      !p.alive ||
      (p.role === 'mayor' && p.mayorRevealed);
    const showWill = isGameOver || !p.alive;
    return {
      id: p.id,
      name: p.name,
      color: p.color,
      avatarId: p.avatarId,
      houseId: p.houseId,
      connected: p.connected,
      isHost: p.isHost,
      isBot: p.isBot,
      ready: p.ready,
      alive: p.alive,
      diedOn: p.diedOn,
      causesOfDeathRo: p.causesOfDeathRo,
      revealedRole: showRole ? p.role : null,
      revealedLastWill: showWill ? p.lastWill : null,
      mayorRevealed: p.mayorRevealed,
    };
  });

  // Nomination tallies (weighted for revealed Mayor!)
  const nominationCounts: Record<string, number> = {};
  const nominationVoters: Record<string, string[]> = {};
  for (const [voterId, targetId] of Object.entries(state.nominations)) {
    if (!targetId) continue;
    const voter = state.players.find((p) => p.id === voterId && p.alive);
    const target = state.players.find((p) => p.id === targetId && p.alive);
    if (!voter || !target) continue;
    const w = getVoteWeight(voter);
    nominationCounts[targetId] = (nominationCounts[targetId] ?? 0) + w;
    const list = nominationVoters[targetId] ?? [];
    list.push(voter.mayorRevealed ? `${voter.name} (×3)` : voter.name);
    nominationVoters[targetId] = list;
  }

  const totalVoteWeight = getTotalAliveVoteWeight(state);
  const votesNeededForTrial = Math.floor(totalVoteWeight / 2) + 1;

  // Trial view (hide individual votes until verdict!)
  const trialView = state.trial
    ? {
        accusedId: state.trial.accusedId,
        accusedName:
          state.players.find((p) => p.id === state.trial!.accusedId)?.name ?? 'Necunoscut',
        votedPlayerIds: Object.keys(state.trial.votes),
        votes: state.phase === 'trial_verdict' ? state.trial.votes : null,
        guiltyWeight: state.phase === 'trial_verdict' ? state.trial.guiltyWeight : 0,
        innocentWeight: state.phase === 'trial_verdict' ? state.trial.innocentWeight : 0,
        abstainWeight: state.phase === 'trial_verdict' ? state.trial.abstainWeight : 0,
        verdict: state.trial.verdict,
        lynchAnnouncement:
          state.phase === 'trial_verdict' ? state.trial.lynchAnnouncement : undefined,
      }
    : null;

  // Executioner target name
  const exeTargetName = viewer.exeTargetId
    ? state.players.find((p) => p.id === viewer.exeTargetId)?.name
    : undefined;

  const finalRoles = isGameOver
    ? Object.fromEntries(
        state.players
          .filter((p) => p.role && p.originalRole)
          .map((p) => [
            p.id,
            { role: p.role!, originalRole: p.originalRole!, lastWill: p.lastWill },
          ]),
      )
    : null;

  const balanceSummary = getBalanceSummary(state.players.length, state.settings);

  return {
    roomCode: state.roomCode,
    phase: state.phase,
    dayNumber: state.dayNumber,
    nightNumber: state.nightNumber,
    settings: state.settings,
    balanceSummary,
    slots: state.phase === 'lobby' ? balanceSummary.slots : state.slots,
    players,
    me: {
      id: viewer.id,
      name: viewer.name,
      color: viewer.color,
      avatarId: viewer.avatarId,
      houseId: viewer.houseId,
      isHost: viewer.isHost,
      ready: viewer.ready,
      alive: viewer.alive,
      role: state.phase === 'lobby' ? null : viewer.role,
      originalRole: state.phase === 'lobby' ? null : viewer.originalRole,
      instanceIndex: viewer.instanceIndex,
      lastWill: viewer.lastWill,
      deathNote: viewer.deathNote,
      keepDeathNote: viewer.keepDeathNote,
      selfUsesLeft: viewer.selfUsesLeft,
      usesLeft: viewer.usesLeft,
      mayorRevealed: viewer.mayorRevealed,
      blackmailedToday: viewer.blackmailedToday,
      guiltyVigilante: viewer.guiltyVigilante,
      exeTargetId: viewer.exeTargetId,
      exeTargetName,
      exeWon: viewer.exeWon,
      privateNotes: viewer.privateNotes,
      nightLog: viewer.nightLog,
      myNightAction: state.nightActions[viewer.id] ?? null,
      isMyTurnTonight,
      canActTonight,
      cannotActReasonRo,
      mafiaTeam,
      myNomination: state.nominations[viewer.id] ?? null,
      myTrialVote: state.trial?.votes[viewer.id] ?? null,
    },
    noKillTonight,
    currentNightStep: currentStep
      ? {
          id: currentStep.id,
          label: currentStep.label,
          index: state.currentNightStepIndex,
          total: state.nightSteps.length,
          durationSec: currentStep.durationSec,
        }
      : null,
    morningDeaths: state.morningDeaths,
    morningRevealIndex: state.morningRevealIndex,
    morningNoDeaths: state.morningNoDeaths,
    nominationCounts,
    nominationVoters,
    votesNeededForTrial,
    trialsUsedToday: state.trialsUsedToday,
    trial: trialView,
    timeline: isGameOver ? state.timeline : null,
    winResult: state.winResult,
    finalRoles,
    paused: state.paused,
    phaseEndsAt: state.phaseEndsAt,
    phaseRemainingMs: state.phaseRemainingMs,
    serverNow: Date.now(),
    audioCueId: state.audioCueId,
    audioCueTextRo: state.audioCueTextRo,
    audioCueSound: state.audioCueSound,
  };
}
