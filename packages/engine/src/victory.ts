import { ROLES, isMafiaRole, isTownRole } from './roles.js';
import type { ExtraWinner, GameState, PlayerState, WinResult } from './types.js';

function collectExtraWinners(state: GameState): ExtraWinner[] {
  const extras: ExtraWinner[] = [];
  for (const p of state.players) {
    if (p.exeWon) {
      extras.push({
        playerId: p.id,
        playerName: p.name,
        role: 'executioner',
        labelRo: 'Executioner (țintă linșată!)',
      });
    }
  }
  return extras;
}

export function getVoteWeight(player: PlayerState): number {
  if (!player.alive) return 0;
  if (player.role === 'mayor' && player.mayorRevealed) return 3;
  return 1;
}

export function getTotalAliveVoteWeight(state: GameState): number {
  return state.players.reduce((sum, p) => sum + getVoteWeight(p), 0);
}

/**
 * Called immediately when a player is voted GUILTY and lynched during the day.
 * - Jester wins SOLO and stops the game immediately (per approved plan!).
 * - Executioner marks `exeWon = true` if their target was lynched (and stops game if setting enabled).
 */
export function checkLynchVictory(
  state: GameState,
  lynched: PlayerState,
): { winResult: WinResult | null; exeWinnerNames: string[] } {
  // 1. Jester instant SOLO WIN (even ahead of Town/Mafia!)
  if (lynched.role === 'jester') {
    return {
      winResult: {
        winner: 'jester',
        headlineRo: `🃏 ${lynched.name} (Jester) a câștigat SOLO!`,
        reasonRo: 'Orașul a căzut în plasă și l-a linșat pe Jester. Meciul se oprește imediat!',
        winningPlayerIds: [lynched.id],
        extraWinners: [],
      },
      exeWinnerNames: [],
    };
  }

  // 2. Executioner check
  const exeWinners: PlayerState[] = [];
  for (const p of state.players) {
    if (p.alive && p.role === 'executioner' && !p.exeWon && p.exeTargetId === lynched.id) {
      p.exeWon = true;
      exeWinners.push(p);
    }
  }

  if (exeWinners.length > 0 && state.settings.executionerEndsGame) {
    const names = exeWinners.map((e) => e.name).join(', ');
    return {
      winResult: {
        winner: 'executioner',
        headlineRo: `🪓 ${names} (Executioner) a câștigat!`,
        reasonRo: `Ținta ${lynched.name} a fost linșată de oraș.`,
        winningPlayerIds: exeWinners.map((e) => e.id),
        extraWinners: [],
      },
      exeWinnerNames: exeWinners.map((e) => e.name),
    };
  }

  // 3. Standard victory / stalemate check after lynch
  return {
    winResult: checkVictory(state),
    exeWinnerNames: exeWinners.map((e) => e.name),
  };
}

/**
 * Checks faction victory conditions and 1v1 Town of Salem stalemate resolutions.
 */
export function checkVictory(state: GameState): WinResult | null {
  const alive = state.players.filter((p) => p.alive && p.role !== null);
  const extras = collectExtraWinners(state);

  const townAlive = alive.filter((p) => isTownRole(p.role));
  const mafiaAlive = alive.filter((p) => isMafiaRole(p.role));
  const skAlive = alive.filter((p) => p.role === 'serial_killer');
  const passiveNeutralAlive = alive.filter(
    (p) => p.role === 'jester' || p.role === 'executioner',
  );

  const allTownIds = state.players.filter((p) => isTownRole(p.originalRole)).map((p) => p.id);
  const allMafiaIds = state.players.filter((p) => isMafiaRole(p.originalRole)).map((p) => p.id);
  const allSkIds = state.players
    .filter((p) => p.originalRole === 'serial_killer')
    .map((p) => p.id);

  // Everyone dead -> Draw
  if (alive.length === 0) {
    return {
      winner: 'draw',
      headlineRo: '⚖️ Remiză!',
      reasonRo: 'Nu a mai rămas niciun supraviețuitor în oraș.',
      winningPlayerIds: [],
      extraWinners: extras,
    };
  }

  // Only passive neutrals remain -> Draw (unless an exe already won!)
  if (townAlive.length === 0 && mafiaAlive.length === 0 && skAlive.length === 0) {
    if (extras.length > 0) {
      return {
        winner: 'executioner',
        headlineRo: '🪓 Executioner câștigă!',
        reasonRo: 'Nicio facțiune nu a supraviețuit, dar Executioner și-a îndeplinit obiectivul.',
        winningPlayerIds: extras.map((e) => e.playerId),
        extraWinners: [],
      };
    }
    return {
      winner: 'draw',
      headlineRo: '⚖️ Remiză!',
      reasonRo: 'Au supraviețuit doar roluri neutre fără condiția îndeplinită.',
      winningPlayerIds: [],
      extraWinners: extras,
    };
  }

  // Town wins: no Mafia and no Serial Killer alive
  if (townAlive.length > 0 && mafiaAlive.length === 0 && skAlive.length === 0) {
    return {
      winner: 'town',
      headlineRo: '🏛️ Town (Cetățenii) au câștigat!',
      reasonRo: 'Toți membrii Mafiei și amenințările au fost eliminate.',
      winningPlayerIds: allTownIds,
      extraWinners: extras,
    };
  }

  // Mafia wins: no Town and no Serial Killer alive
  if (mafiaAlive.length > 0 && townAlive.length === 0 && skAlive.length === 0) {
    return {
      winner: 'mafia',
      headlineRo: '🎩 Mafia a câștigat!',
      reasonRo: 'Mafia a preluat controlul complet al orașului.',
      winningPlayerIds: allMafiaIds,
      extraWinners: extras,
    };
  }

  // Serial Killer wins: no Town and no Mafia alive
  if (skAlive.length > 0 && townAlive.length === 0 && mafiaAlive.length === 0) {
    return {
      winner: 'serial_killer',
      headlineRo: '🔪 Serial Killer a câștigat!',
      reasonRo: 'A eliminat pe toată lumea din calea sa.',
      winningPlayerIds: allSkIds,
      extraWinners: extras,
    };
  }

  // ── 1v1 Stalemate Detector (no passive neutrals to tip the vote) ─────────────
  if (alive.length === 2 && passiveNeutralAlive.length === 0) {
    // SK vs 1 Mafia -> SK wins (SK has Basic Defense; GF vs SK is canonical SK win)
    if (skAlive.length === 1 && mafiaAlive.length === 1) {
      return {
        winner: 'serial_killer',
        headlineRo: '🔪 Serial Killer câștigă (Stalemate)!',
        reasonRo: 'În 1v1 contra Mafiei, Serial Killer câștigă automat regula de stalemate.',
        winningPlayerIds: allSkIds,
        extraWinners: extras,
      };
    }

    // SK vs 1 Town
    if (skAlive.length === 1 && townAlive.length === 1) {
      const t = townAlive[0];
      const canTownWin =
        (t.role === 'veteran' && t.usesLeft > 0) || t.role === 'mayor';
      if (!canTownWin) {
        return {
          winner: 'serial_killer',
          headlineRo: '🔪 Serial Killer câștigă (Stalemate)!',
          reasonRo: `În 1v1, ${ROLES[t.role!].name} nu are cum să elimine Serial Killer-ul.`,
          winningPlayerIds: allSkIds,
          extraWinners: extras,
        };
      }
    }

    // 1 Mafia vs 1 Town
    if (mafiaAlive.length === 1 && townAlive.length === 1) {
      const m = mafiaAlive[0];
      const t = townAlive[0];

      // Mayor can always reveal and win 3-1 vote!
      if (t.role === 'mayor') return null;

      // Veteran with alerts can still kill Mafia!
      if (t.role === 'veteran' && t.usesLeft > 0) return null;

      // Vigilante with bullet vs Mafioso (no defense) can trade -> Draw (let them play!)
      if (
        t.role === 'vigilante' &&
        t.usesLeft > 0 &&
        !t.guiltyVigilante &&
        m.role === 'mafioso'
      ) {
        return null;
      }

      // GF vs Vigilante (Basic Defense beats Basic Attack), Escort, Doctor, Bodyguard, TI -> Mafia wins!
      return {
        winner: 'mafia',
        headlineRo: '🎩 Mafia câștigă!',
        reasonRo: `Mafia (${ROLES[m.role!].name}) a atins paritatea finală contra lui ${ROLES[t.role!].name}.`,
        winningPlayerIds: allMafiaIds,
        extraWinners: extras,
      };
    }
  }

  // ── Clear Mafia Majority (strictly unstoppable) ──────────────────────────────
  if (skAlive.length === 0 && passiveNeutralAlive.length === 0 && mafiaAlive.length > 0) {
    const townPotentialVoteWeight = townAlive.reduce(
      (sum, p) => sum + (p.role === 'mayor' ? 3 : 1),
      0,
    );
    const townHasActiveKiller = townAlive.some(
      (p) =>
        (p.role === 'veteran' && p.usesLeft > 0) ||
        (p.role === 'vigilante' && p.usesLeft > 0 && !p.guiltyVigilante),
    );
    const townHasProtector = townAlive.some(
      (p) => p.role === 'bodyguard',
    );

    if (
      mafiaAlive.length >= townPotentialVoteWeight &&
      !townHasActiveKiller &&
      !townHasProtector
    ) {
      return {
        winner: 'mafia',
        headlineRo: '🎩 Mafia a câștigat!',
        reasonRo: `Mafia a atins paritatea (${mafiaAlive.length} vs ${townAlive.length}) și nu mai poate fi oprită.`,
        winningPlayerIds: allMafiaIds,
        extraWinners: extras,
      };
    }
  }

  return null;
}
