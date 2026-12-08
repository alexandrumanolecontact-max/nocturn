import crypto from 'node:crypto';
import {
  AVATAR_COUNT,
  DEFAULT_GAME_SETTINGS,
  HOUSE_COUNT,
  MAX_PLAYERS,
  ROLES,
  assignRolesToPlayers,
  buildClientView,
  buildNightSteps,
  checkLynchVictory,
  checkVictory,
  getBalanceSummary,
  getTotalAliveVoteWeight,
  getVoteWeight,
  isMafiaRole,
  isNoKillNight1Active,
  isPlayerActiveOnStep,
  promoteMafiaIfNeeded,
  resolveNight,
  type ClientGameView,
  type DeathAnnouncement,
  type GameSettings,
  type GameState,
  type PlayerState,
  type TrialVoteChoice,
} from '@nocturn/engine';

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ';

const PLAYER_COLORS = [
  '#dc2626',
  '#d97706',
  '#059669',
  '#2563eb',
  '#7c3aed',
  '#db2777',
  '#0891b2',
  '#ca8a04',
  '#4f46e5',
  '#e11d48',
  '#16a34a',
  '#ea580c',
  '#9333ea',
  '#0d9488',
  '#be123c',
  '#65a30d',
];

const BOT_NAMES = [
  'Andrei',
  'Maria',
  'Vlad',
  'Elena',
  'Radu',
  'Ioana',
  'Matei',
  'Sofia',
  'Alex',
  'Daria',
  'Ștefan',
  'Bianca',
  'Tudor',
  'Clara',
  'Mihai',
  'Oana',
  'David',
  'Mara',
  'Rareș',
  'Teo',
];

interface RoomEntry {
  state: GameState;
  timer: NodeJS.Timeout | null;
  lastActivityAt: number;
  leaverIds: Set<string>;
}

export type BroadcastFn = (roomCode: string, getView: (playerId: string) => ClientGameView) => void;

export class RoomManager {
  private rooms = new Map<string, RoomEntry>();
  private broadcast: BroadcastFn;
  private gcInterval: NodeJS.Timeout;

  constructor(broadcast: BroadcastFn) {
    this.broadcast = broadcast;
    this.gcInterval = setInterval(() => this.cleanupOldRooms(), 15 * 60 * 1000);
    this.gcInterval.unref();
  }

  private cleanupOldRooms(): void {
    const cutoff = Date.now() - 4 * 60 * 60 * 1000;
    for (const [code, entry] of this.rooms.entries()) {
      if (entry.lastActivityAt < cutoff) {
        if (entry.timer) clearTimeout(entry.timer);
        this.rooms.delete(code);
      }
    }
  }

  private generateCode(): string {
    for (let attempt = 0; attempt < 200; attempt++) {
      let code = '';
      for (let i = 0; i < 4; i++) {
        code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
      }
      if (!this.rooms.has(code)) return code;
    }
    return crypto.randomBytes(2).toString('hex').toUpperCase();
  }

  private pickUniqueAvatar(existingPlayers: PlayerState[]): number {
    const used = new Set(existingPlayers.map((p) => p.avatarId));
    const free: number[] = [];
    for (let i = 0; i < AVATAR_COUNT; i++) {
      if (!used.has(i)) free.push(i);
    }
    if (free.length > 0) {
      return free[Math.floor(Math.random() * free.length)];
    }
    return existingPlayers.length % AVATAR_COUNT;
  }

  private pickHouse(existingPlayers: PlayerState[]): number {
    const counts = new Array<number>(HOUSE_COUNT).fill(0);
    for (const p of existingPlayers) {
      counts[p.houseId % HOUSE_COUNT]++;
    }
    const minCount = Math.min(...counts);
    const candidates = counts
      .map((c, idx) => ({ c, idx }))
      .filter((x) => x.c === minCount)
      .map((x) => x.idx);
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  private makePlayer(
    name: string,
    isHost: boolean,
    colorIndex: number,
    existingPlayers: PlayerState[] = [],
    isBot = false,
  ): PlayerState {
    return {
      id: crypto.randomUUID(),
      sessionToken: crypto.randomUUID(),
      name: name.trim().slice(0, 20),
      color: PLAYER_COLORS[colorIndex % PLAYER_COLORS.length],
      avatarId: this.pickUniqueAvatar(existingPlayers),
      houseId: this.pickHouse(existingPlayers),
      connected: true,
      isHost,
      isBot,
      ready: false,
      alive: true,
      causesOfDeathRo: [],
      role: null,
      originalRole: null,
      lastWill: '',
      deathNote: '',
      keepDeathNote: false,
      selfUsesLeft: 0,
      usesLeft: 0,
      mayorRevealed: false,
      blackmailedToday: false,
      guiltyVigilante: false,
      exeWon: false,
      privateNotes: {},
      nightLog: [],
    };
  }

  private emitRoom(code: string): void {
    const entry = this.rooms.get(code);
    if (!entry) return;
    entry.lastActivityAt = Date.now();
    this.broadcast(code, (playerId) => buildClientView(entry.state, playerId));
  }

  private setCue(
    state: GameState,
    textRo: string | null,
    sound: GameState['audioCueSound'] = 'none',
  ): void {
    state.audioCueId += 1;
    state.audioCueTextRo = textRo;
    state.audioCueSound = sound;
  }

  private clearTimer(entry: RoomEntry): void {
    if (entry.timer) {
      clearTimeout(entry.timer);
      entry.timer = null;
    }
    entry.state.phaseEndsAt = null;
    entry.state.phaseRemainingMs = null;
  }

  private scheduleTimer(code: string, durationMs: number, onExpire: () => void): void {
    const entry = this.rooms.get(code);
    if (!entry) return;
    this.clearTimer(entry);
    entry.state.phaseEndsAt = Date.now() + durationMs;
    entry.state.phaseRemainingMs = durationMs;
    entry.timer = setTimeout(() => {
      const current = this.rooms.get(code);
      if (!current || current.state.paused) return;
      current.timer = null;
      current.state.phaseEndsAt = null;
      current.state.phaseRemainingMs = null;
      onExpire();
    }, durationMs);
  }

  private getEntry(roomCode: string): RoomEntry {
    const code = roomCode.trim().toUpperCase();
    const entry = this.rooms.get(code);
    if (!entry) throw new Error('Camera nu există sau a expirat.');
    return entry;
  }

  private requireHost(entry: RoomEntry, playerId: string): PlayerState {
    const p = entry.state.players.find((pl) => pl.id === playerId);
    if (!p || !p.isHost) throw new Error('Doar hostul camerei poate face această acțiune.');
    return p;
  }

  private requirePlayer(entry: RoomEntry, playerId: string): PlayerState {
    const p = entry.state.players.find((pl) => pl.id === playerId);
    if (!p) throw new Error('Jucător negăsit în cameră.');
    return p;
  }

  public getView(roomCode: string, playerId: string): ClientGameView | null {
    const entry = this.rooms.get(roomCode.trim().toUpperCase());
    if (!entry) return null;
    if (!entry.state.players.some((p) => p.id === playerId)) return null;
    return buildClientView(entry.state, playerId);
  }

  public getRoomPlayerIds(roomCode: string): string[] {
    const entry = this.rooms.get(roomCode.trim().toUpperCase());
    return entry ? entry.state.players.map((p) => p.id) : [];
  }

  public createRoom(rawName: string): { roomCode: string; playerId: string; sessionToken: string } {
    const name = rawName.trim().slice(0, 20);
    if (name.length < 2) throw new Error('Numele trebuie să aibă cel puțin 2 caractere.');

    const code = this.generateCode();
    const host = this.makePlayer(name, true, 0, []);
    const settings: GameSettings = { ...DEFAULT_GAME_SETTINGS };
    const summary = getBalanceSummary(1, settings);

    const state: GameState = {
      roomCode: code,
      phase: 'lobby',
      dayNumber: 0,
      nightNumber: 0,
      settings,
      slots: summary.slots,
      players: [host],
      nightSteps: [],
      currentNightStepIndex: 0,
      nightActions: {},
      morningDeaths: [],
      morningRevealIndex: 0,
      morningNoDeaths: false,
      nominations: {},
      trialsUsedToday: 0,
      trial: null,
      timeline: [],
      winResult: null,
      paused: false,
      phaseEndsAt: null,
      phaseRemainingMs: null,
      audioCueId: 0,
      audioCueTextRo: null,
      audioCueSound: 'none',
    };

    this.rooms.set(code, {
      state,
      timer: null,
      lastActivityAt: Date.now(),
      leaverIds: new Set(),
    });
    return { roomCode: code, playerId: host.id, sessionToken: host.sessionToken };
  }

  public joinRoom(
    roomCode: string,
    rawName: string,
    sessionToken?: string,
  ): { roomCode: string; playerId: string; sessionToken: string; reconnected: boolean } {
    const entry = this.getEntry(roomCode);
    const { state } = entry;

    // 1. Reconnect by session token (works in ANY phase, unless explicitly exited!)
    if (sessionToken) {
      const existing = state.players.find(
        (p) => p.sessionToken === sessionToken && !entry.leaverIds.has(p.id),
      );
      if (existing) {
        existing.connected = true;
        this.emitRoom(state.roomCode);
        return {
          roomCode: state.roomCode,
          playerId: existing.id,
          sessionToken: existing.sessionToken,
          reconnected: true,
        };
      }
    }

    const name = rawName.trim().slice(0, 20);
    if (name.length < 2) throw new Error('Numele trebuie să aibă cel puțin 2 caractere.');

    // 2. Reconnect by exact name if disconnected mid-game (unless explicitly exited!)
    const disconnectedMatch = state.players.find(
      (p) =>
        !p.connected &&
        !p.isBot &&
        !entry.leaverIds.has(p.id) &&
        p.name.toLowerCase() === name.toLowerCase(),
    );
    if (disconnectedMatch) {
      disconnectedMatch.connected = true;
      this.emitRoom(state.roomCode);
      return {
        roomCode: state.roomCode,
        playerId: disconnectedMatch.id,
        sessionToken: disconnectedMatch.sessionToken,
        reconnected: true,
      };
    }

    if (state.phase !== 'lobby') {
      throw new Error('Meciul a început deja! Dacă ai ieșit accidental, intră cu același nume.');
    }
    if (state.players.length >= MAX_PLAYERS) {
      throw new Error(`Camera este plină (maxim ${MAX_PLAYERS} jucători).`);
    }
    if (state.players.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
      throw new Error('Există deja un jucător cu acest nume în cameră.');
    }

    const player = this.makePlayer(name, false, state.players.length, state.players);
    state.players.push(player);
    this.emitRoom(state.roomCode);
    return {
      roomCode: state.roomCode,
      playerId: player.id,
      sessionToken: player.sessionToken,
      reconnected: false,
    };
  }

  public setConnected(roomCode: string, playerId: string, connected: boolean): void {
    const entry = this.rooms.get(roomCode.trim().toUpperCase());
    if (!entry) return;
    const p = entry.state.players.find((pl) => pl.id === playerId);
    if (!p || p.isBot) return;
    p.connected = connected;
    this.emitRoom(entry.state.roomCode);
  }

  public leaveRoom(roomCode: string, playerId: string): void {
    const entry = this.rooms.get(roomCode.trim().toUpperCase());
    if (!entry) return;
    const { state } = entry;
    const idx = state.players.findIndex((p) => p.id === playerId);
    if (idx === -1) return;

    const leaving = state.players[idx];
    const wasHost = leaving.isHost;

    if (state.phase === 'lobby' || state.phase === 'game_over') {
      state.players.splice(idx, 1);
      entry.leaverIds.delete(playerId);
      if (state.players.filter((p) => !p.isBot && !entry.leaverIds.has(p.id)).length === 0) {
        this.clearTimer(entry);
        this.rooms.delete(state.roomCode);
        return;
      }
      if (wasHost) {
        const nextHuman =
          state.players.find((p) => !p.isBot && !entry.leaverIds.has(p.id)) ?? state.players[0];
        if (nextHuman) nextHuman.isHost = true;
      }
      this.emitRoom(state.roomCode);
      return;
    }

    // Explicit exit DURING an active match -> immediately end the game for everyone!
    leaving.connected = false;
    leaving.isHost = false;
    entry.leaverIds.add(leaving.id);

    const remainingHumans = state.players.filter(
      (p) => !p.isBot && !entry.leaverIds.has(p.id),
    );
    if (remainingHumans.length === 0) {
      this.clearTimer(entry);
      this.rooms.delete(state.roomCode);
      return;
    }

    if (wasHost) {
      const nextHost =
        remainingHumans.find((p) => p.connected) ?? remainingHumans[0];
      nextHost.isHost = true;
    }

    this.clearTimer(entry);
    state.paused = false;
    state.phase = 'game_over';
    state.trial = null;
    state.nominations = {};
    state.timeline.push({
      phase: state.dayNumber >= state.nightNumber && state.dayNumber > 0 ? 'day' : 'night',
      number: Math.max(1, state.dayNumber, state.nightNumber),
      eventsRo: [`🚪 ${leaving.name} a părăsit jocul — meciul a fost oprit.`],
    });
    state.winResult = {
      winner: 'draw',
      headlineRo: 'Meci oprit',
      reasonRo: `${leaving.name} a ieșit din joc — meciul s-a încheiat pentru toți jucătorii.`,
      winningPlayerIds: [],
      extraWinners: [],
    };
    this.setCue(state, `Game ended. ${leaving.name} left the match.`, 'gong_wake');
    this.emitRoom(state.roomCode);
  }

  public addBot(roomCode: string, hostId: string): void {
    const entry = this.getEntry(roomCode);
    this.requireHost(entry, hostId);
    const { state } = entry;
    if (state.phase !== 'lobby') throw new Error('Poți adăuga boți doar în lobby.');
    if (state.players.length >= MAX_PLAYERS) throw new Error('Camera este plină.');

    const used = new Set(state.players.map((p) => p.name.toLowerCase()));
    const available = BOT_NAMES.find((n) => !used.has(n.toLowerCase()));
    const botName = available ?? `Bot ${state.players.length + 1}`;
    const bot = this.makePlayer(botName, false, state.players.length, state.players, true);
    bot.ready = true;
    state.players.push(bot);
    this.emitRoom(state.roomCode);
  }

  public updateAppearance(
    roomCode: string,
    playerId: string,
    payload: { avatarId?: number; houseId?: number },
  ): void {
    const entry = this.getEntry(roomCode);
    const { state } = entry;
    if (state.phase !== 'lobby') throw new Error('Aspectul se poate schimba doar în lobby.');
    const player = this.requirePlayer(entry, playerId);

    if (payload.avatarId !== undefined) {
      const av = Math.floor(Number(payload.avatarId));
      if (!Number.isFinite(av) || av < 0 || av >= AVATAR_COUNT) {
        throw new Error('Personaj invalid.');
      }
      const takenBy = state.players.find((p) => p.id !== player.id && p.avatarId === av);
      if (takenBy && state.players.length <= AVATAR_COUNT) {
        if (takenBy.isBot) {
          // Swap seamlessly with bot!
          takenBy.avatarId = player.avatarId;
        } else {
          throw new Error(`Personajul este deja ales de ${takenBy.name}.`);
        }
      }
      player.avatarId = av;
    }

    if (payload.houseId !== undefined) {
      const hs = Math.floor(Number(payload.houseId));
      if (!Number.isFinite(hs) || hs < 0 || hs >= HOUSE_COUNT) {
        throw new Error('Casă invalidă.');
      }
      player.houseId = hs;
    }

    this.emitRoom(state.roomCode);
  }

  public kickPlayer(roomCode: string, hostId: string, targetId: string): void {
    const entry = this.getEntry(roomCode);
    this.requireHost(entry, hostId);
    const { state } = entry;
    if (state.phase !== 'lobby') throw new Error('Poți elimina jucători doar în lobby.');
    if (targetId === hostId) return;
    state.players = state.players.filter((p) => p.id !== targetId);
    this.emitRoom(state.roomCode);
  }

  public updateSettings(
    roomCode: string,
    hostId: string,
    patch: Partial<GameSettings>,
  ): void {
    const entry = this.getEntry(roomCode);
    this.requireHost(entry, hostId);
    const { state } = entry;
    if (state.phase !== 'lobby') throw new Error('Setările se schimbă doar în lobby.');

    const clamp = (val: unknown, min: number, max: number, fallback: number) => {
      const n = Number(val);
      return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : fallback;
    };

    const next: GameSettings = {
      ...state.settings,
      ...patch,
      preNightSeconds:
        patch.preNightSeconds !== undefined
          ? clamp(patch.preNightSeconds, 5, 60, state.settings.preNightSeconds)
          : state.settings.preNightSeconds,
      mafiaNightSeconds:
        patch.mafiaNightSeconds !== undefined
          ? clamp(patch.mafiaNightSeconds, 10, 90, state.settings.mafiaNightSeconds)
          : state.settings.mafiaNightSeconds,
      roleNightSeconds:
        patch.roleNightSeconds !== undefined
          ? clamp(patch.roleNightSeconds, 5, 35, state.settings.roleNightSeconds)
          : state.settings.roleNightSeconds,
      dayDiscussionSeconds:
        patch.dayDiscussionSeconds !== undefined
          ? clamp(patch.dayDiscussionSeconds, 30, 480, state.settings.dayDiscussionSeconds)
          : state.settings.dayDiscussionSeconds,
      defenseSeconds:
        patch.defenseSeconds !== undefined
          ? clamp(patch.defenseSeconds, 10, 90, state.settings.defenseSeconds)
          : state.settings.defenseSeconds,
      judgementSeconds:
        patch.judgementSeconds !== undefined
          ? clamp(patch.judgementSeconds, 10, 60, state.settings.judgementSeconds)
          : state.settings.judgementSeconds,
      maxTrialsPerDay:
        patch.maxTrialsPerDay !== undefined
          ? clamp(patch.maxTrialsPerDay, 1, 5, state.settings.maxTrialsPerDay)
          : state.settings.maxTrialsPerDay,
    };

    state.settings = next;
    state.slots = getBalanceSummary(state.players.length, next).slots;
    this.emitRoom(state.roomCode);
  }

  public startGame(roomCode: string, hostId: string): void {
    const entry = this.getEntry(roomCode);
    this.requireHost(entry, hostId);
    const { state } = entry;
    if (state.phase !== 'lobby') return;

    const summary = getBalanceSummary(state.players.length, state.settings);
    if (!summary.isValid) {
      throw new Error(summary.validationErrorRo ?? 'Configurația camerei nu este validă.');
    }

    state.slots = summary.slots;
    assignRolesToPlayers(state.players, state.slots, state.settings);
    for (const p of state.players) {
      if (p.isBot) p.ready = true;
    }

    state.phase = 'role_reveal';
    state.dayNumber = 0;
    state.nightNumber = 0;
    state.nightSteps = [];
    state.currentNightStepIndex = 0;
    state.nightActions = {};
    state.morningDeaths = [];
    state.morningRevealIndex = 0;
    state.morningNoDeaths = false;
    state.nominations = {};
    state.trialsUsedToday = 0;
    state.trial = null;
    state.timeline = [];
    state.winResult = null;
    state.paused = false;
    this.clearTimer(entry);
    this.setCue(
      state,
      'Roles are ready. Check your phone in secret, then tap Ready.',
      'bell_step',
    );
    this.emitRoom(state.roomCode);
  }

  public markReady(roomCode: string, playerId: string): void {
    const entry = this.getEntry(roomCode);
    const { state } = entry;
    const p = this.requirePlayer(entry, playerId);
    if (state.phase === 'role_reveal' || state.phase === 'pre_night') {
      p.ready = !p.ready;
      this.emitRoom(state.roomCode);

      const requiredPlayers =
        state.phase === 'role_reveal'
          ? state.players
          : state.players.filter((pl) => pl.alive);
      if (requiredPlayers.every((pl) => pl.ready)) {
        if (state.phase === 'role_reveal') {
          this.enterPreNight(state.roomCode);
        } else {
          this.enterNightIntro(state.roomCode);
        }
      }
    }
  }

  private enterPreNight(roomCode: string): void {
    const entry = this.rooms.get(roomCode);
    if (!entry) return;
    const { state } = entry;
    state.nightNumber += 1;
    state.phase = 'pre_night';
    state.nominations = {};
    state.trial = null;
    state.nightActions = {};
    for (const p of state.players) {
      p.ready = Boolean(p.isBot || !p.alive);
    }

    const noKillN1 =
      state.nightNumber === 1 && isNoKillNight1Active(state.players.length, state.settings);

    this.setCue(
      state,
      noKillN1
        ? `Night 1 is coming. No kills tonight. You have ${state.settings.preNightSeconds} seconds to write your will.`
        : `Night ${state.nightNumber} is coming. You have ${state.settings.preNightSeconds} seconds to update your will.`,
      'bell_step',
    );

    this.scheduleTimer(roomCode, state.settings.preNightSeconds * 1000, () => {
      this.enterNightIntro(roomCode);
    });
    this.emitRoom(roomCode);
  }

  private enterNightIntro(roomCode: string): void {
    const entry = this.rooms.get(roomCode);
    if (!entry) return;
    const { state } = entry;
    state.phase = 'night_intro';
    state.nightSteps = buildNightSteps(state);
    state.currentNightStepIndex = 0;
    state.nightActions = {};

    this.setCue(
      state,
      `Night ${state.nightNumber}. The town goes to sleep. Everyone, close your eyes.`,
      'gong_sleep',
    );

    this.scheduleTimer(roomCode, 5000, () => {
      this.startNightStep(roomCode, 0);
    });
    this.emitRoom(roomCode);
  }

  private startNightStep(roomCode: string, stepIndex: number): void {
    const entry = this.rooms.get(roomCode);
    if (!entry) return;
    const { state } = entry;

    if (stepIndex >= state.nightSteps.length) {
      this.finishNight(roomCode);
      return;
    }

    state.phase = 'night_step';
    state.currentNightStepIndex = stepIndex;
    const step = state.nightSteps[stepIndex];

    this.setCue(state, step.wakeAudioRo, 'bell_step');

    // Fill automated actions for any active bots on this step
    this.runBotNightActions(state, step);

    // Slight jitter ONLY for ranked Town phantom/single steps is avoided in favor of strict uniform timing
    const durationMs = step.durationSec * 1000;
    this.scheduleTimer(roomCode, durationMs, () => {
      this.endNightStep(roomCode, stepIndex);
    });
    this.emitRoom(roomCode);

    // If ONLY bots are active on a non-ranked (or mafia) step, advance quickly!
    this.maybeEarlyAdvanceNightStep(roomCode);
  }

  private endNightStep(roomCode: string, stepIndex: number): void {
    const entry = this.rooms.get(roomCode);
    if (!entry) return;
    const { state } = entry;
    if (state.phase !== 'night_step' || state.currentNightStepIndex !== stepIndex) return;

    const step = state.nightSteps[stepIndex];
    this.setCue(state, step.sleepAudioRo, 'none');
    this.emitRoom(roomCode);

    this.scheduleTimer(roomCode, 2800, () => {
      this.startNightStep(roomCode, stepIndex + 1);
    });
  }

  private maybeEarlyAdvanceNightStep(roomCode: string): void {
    const entry = this.rooms.get(roomCode);
    if (!entry) return;
    const { state } = entry;
    if (state.phase !== 'night_step') return;
    const step = state.nightSteps[state.currentNightStepIndex];
    if (!step) return;

    // ANTI-LEAK RULE: In Ranked mode, single-role Town steps MUST run full fixed duration!
    if (state.settings.preset === 'ranked' && step.key !== 'mafia') {
      return;
    }

    const activePlayers = state.players.filter((p) => isPlayerActiveOnStep(p, step));
    if (activePlayers.length === 0) return;

    const allConfirmed = activePlayers.every((p) => state.nightActions[p.id]?.confirmed);
    if (allConfirmed) {
      const idx = state.currentNightStepIndex;
      this.scheduleTimer(roomCode, 1500, () => {
        this.endNightStep(roomCode, idx);
      });
      this.emitRoom(roomCode);
    }
  }

  private runBotNightActions(state: GameState, step: GameState['nightSteps'][number]): void {
    const noKillTonight =
      state.nightNumber === 1 && isNoKillNight1Active(state.players.length, state.settings);
    const activeBots = state.players.filter(
      (p) => p.isBot && isPlayerActiveOnStep(p, step),
    );
    const alive = state.players.filter((p) => p.alive);

    for (const bot of activeBots) {
      if (!bot.role) continue;
      const def = ROLES[bot.role];
      if (bot.role === 'veteran') {
        state.nightActions[bot.id] = {
          actorId: bot.id,
          targetId: null,
          selfAlert: bot.usesLeft > 0 && Math.random() < 0.35,
          confirmed: true,
        };
        continue;
      }
      if (
        noKillTonight &&
        (bot.role === 'godfather' || bot.role === 'mafioso' || bot.role === 'serial_killer')
      ) {
        state.nightActions[bot.id] = { actorId: bot.id, targetId: null, confirmed: true };
        continue;
      }
      if (bot.role === 'vigilante' && (state.nightNumber === 1 || bot.usesLeft <= 0 || bot.guiltyVigilante || Math.random() < 0.6)) {
        state.nightActions[bot.id] = { actorId: bot.id, targetId: null, confirmed: true };
        continue;
      }

      let pool = alive.filter((t) => t.id !== bot.id);
      if (def.targetMode === 'non_mafia_alive') {
        pool = pool.filter((t) => !isMafiaRole(t.role));
      } else if (def.targetMode === 'any_alive' && bot.selfUsesLeft > 0 && Math.random() < 0.15) {
        pool = [bot];
      }
      if (bot.role === 'doctor') {
        pool = pool.filter((t) => !(t.role === 'mayor' && t.mayorRevealed));
      }

      const target = pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : null;
      state.nightActions[bot.id] = {
        actorId: bot.id,
        targetId: target?.id ?? null,
        confirmed: true,
      };
    }
  }

  public submitNightAction(
    roomCode: string,
    playerId: string,
    payload: { targetId?: string | null; selfAlert?: boolean; confirmed?: boolean },
  ): void {
    const entry = this.getEntry(roomCode);
    const { state } = entry;
    if (state.phase !== 'night_step') return;
    const player = this.requirePlayer(entry, playerId);
    const step = state.nightSteps[state.currentNightStepIndex] ?? null;
    if (!isPlayerActiveOnStep(player, step) || !player.role) return;

    const def = ROLES[player.role];
    const noKillTonight =
      state.nightNumber === 1 && isNoKillNight1Active(state.players.length, state.settings);

    if (
      noKillTonight &&
      (player.role === 'godfather' ||
        player.role === 'mafioso' ||
        player.role === 'serial_killer')
    ) {
      state.nightActions[player.id] = {
        actorId: player.id,
        targetId: null,
        confirmed: Boolean(payload.confirmed ?? true),
      };
      this.emitRoom(state.roomCode);
      this.maybeEarlyAdvanceNightStep(state.roomCode);
      return;
    }

    if (def.targetMode === 'self_toggle') {
      const wantAlert = Boolean(payload.selfAlert) && player.usesLeft > 0;
      state.nightActions[player.id] = {
        actorId: player.id,
        targetId: null,
        selfAlert: wantAlert,
        confirmed: Boolean(payload.confirmed ?? true),
      };
    } else {
      let validTarget: string | null = null;
      if (payload.targetId) {
        const target = state.players.find((p) => p.id === payload.targetId && p.alive);
        if (target) {
          const selfOk =
            def.targetMode === 'any_alive' && target.id === player.id && player.selfUsesLeft > 0;
          const otherOk = target.id !== player.id;
          const factionOk = def.targetMode !== 'non_mafia_alive' || !isMafiaRole(target.role);
          const mayorHealOk =
            !(player.role === 'doctor' && target.role === 'mayor' && target.mayorRevealed);
          const vigOk =
            player.role !== 'vigilante' ||
            (state.nightNumber > 1 && player.usesLeft > 0 && !player.guiltyVigilante);

          if ((selfOk || otherOk) && factionOk && mayorHealOk && vigOk) {
            validTarget = target.id;
          }
        }
      }
      state.nightActions[player.id] = {
        actorId: player.id,
        targetId: validTarget,
        confirmed: Boolean(payload.confirmed),
      };
    }

    this.emitRoom(state.roomCode);
    this.maybeEarlyAdvanceNightStep(state.roomCode);
  }

  private finishNight(roomCode: string): void {
    const entry = this.rooms.get(roomCode);
    if (!entry) return;
    const { state } = entry;
    this.clearTimer(entry);

    const noKillTonight =
      state.nightNumber === 1 && isNoKillNight1Active(state.players.length, state.settings);

    const result = resolveNight(state, state.nightActions, noKillTonight);
    state.timeline.push(result.timelineEntry);
    state.dayNumber += 1;
    state.morningDeaths = result.deaths;
    state.morningRevealIndex = 0;
    state.morningNoDeaths = result.deaths.length === 0;
    state.phase = 'morning';
    state.nominations = {};
    state.trialsUsedToday = 0;
    state.trial = null;

    if (result.deaths.length === 0) {
      this.setCue(
        state,
        `Good morning! Day ${state.dayNumber}. Everyone, open your eyes. Nobody died last night.`,
        'gong_wake',
      );
    } else {
      const first = result.deaths[0];
      this.setCue(
        state,
        `Good morning! Day ${state.dayNumber}. Everyone, open your eyes. ${first.playerName} died last night.`,
        'death',
      );
    }
    this.emitRoom(roomCode);
  }

  public advanceMorning(roomCode: string, hostId: string): void {
    const entry = this.getEntry(roomCode);
    this.requireHost(entry, hostId);
    const { state } = entry;
    if (state.phase !== 'morning') return;

    if (state.morningRevealIndex + 1 < state.morningDeaths.length) {
      state.morningRevealIndex += 1;
      const nextDeath = state.morningDeaths[state.morningRevealIndex];
      this.setCue(
        state,
        `Another player died last night: ${nextDeath.playerName}. Their role was ${ROLES[nextDeath.role].name}.`,
        'death',
      );
      this.emitRoom(roomCode);
      return;
    }

    // Check victory right after revealing morning deaths!
    const win = checkVictory(state);
    if (win) {
      this.enterGameOver(roomCode, win);
      return;
    }

    this.enterDayDiscussion(roomCode);
  }

  private enterDayDiscussion(roomCode: string): void {
    const entry = this.rooms.get(roomCode);
    if (!entry) return;
    const { state } = entry;
    state.phase = 'day_discussion';
    state.trial = null;
    state.nominations = {};

    this.setCue(
      state,
      `Day ${state.dayNumber} discussion starts now. Talk and choose who to put on trial.`,
      'bell_step',
    );
    this.scheduleTimer(roomCode, state.settings.dayDiscussionSeconds * 1000, () => {
      this.recordDayNoLynch(state);
      this.enterPreNight(roomCode);
    });
    this.emitRoom(roomCode);
  }

  private recordDayNoLynch(state: GameState): void {
    const existing = state.timeline.find(
      (t) => t.phase === 'day' && t.number === state.dayNumber,
    );
    if (existing) {
      existing.eventsRo.push('Ziua s-a încheiat fără altă eliminare.');
    } else {
      state.timeline.push({
        phase: 'day',
        number: state.dayNumber,
        eventsRo: ['Orașul nu a eliminat pe nimeni (Skip / No Lynch).'],
      });
    }
  }

  private addDayTimelineEvent(state: GameState, eventRo: string): void {
    let existing = state.timeline.find(
      (t) => t.phase === 'day' && t.number === state.dayNumber,
    );
    if (!existing) {
      existing = { phase: 'day', number: state.dayNumber, eventsRo: [] };
      state.timeline.push(existing);
    }
    existing.eventsRo.push(eventRo);
  }

  public revealMayor(roomCode: string, playerId: string): void {
    const entry = this.getEntry(roomCode);
    const { state } = entry;
    if (state.phase !== 'day_discussion' && state.phase !== 'trial_defense' && state.phase !== 'trial_vote') {
      return;
    }
    const player = this.requirePlayer(entry, playerId);
    if (!player.alive || player.role !== 'mayor' || player.mayorRevealed) return;

    player.mayorRevealed = true;
    this.addDayTimelineEvent(state, `🏛️ ${player.name} s-a dezvăluit ca Mayor (vot ×3)!`);
    this.setCue(
      state,
      `Attention! ${player.name} is the Mayor! Their vote now counts as three.`,
      'fanfare',
    );
    this.emitRoom(roomCode);

    // Re-check nominations in case Mayor already nominated someone!
    if (state.phase === 'day_discussion') {
      this.checkNominationThreshold(roomCode);
    }
  }

  public toggleNomination(roomCode: string, playerId: string, targetId: string | null): void {
    const entry = this.getEntry(roomCode);
    const { state } = entry;
    if (state.phase !== 'day_discussion') return;
    if (state.trialsUsedToday >= state.settings.maxTrialsPerDay) return;

    const voter = this.requirePlayer(entry, playerId);
    if (!voter.alive) return;

    if (!targetId || state.nominations[voter.id] === targetId) {
      delete state.nominations[voter.id];
    } else {
      const target = state.players.find((p) => p.id === targetId && p.alive);
      if (!target || target.id === voter.id) return;
      state.nominations[voter.id] = target.id;
    }

    this.emitRoom(roomCode);
    this.checkNominationThreshold(roomCode);
  }

  private checkNominationThreshold(roomCode: string): void {
    const entry = this.rooms.get(roomCode);
    if (!entry) return;
    const { state } = entry;
    if (state.phase !== 'day_discussion') return;

    const needed = Math.floor(getTotalAliveVoteWeight(state) / 2) + 1;
    const counts = new Map<string, number>();

    for (const [voterId, targetId] of Object.entries(state.nominations)) {
      if (!targetId) continue;
      const voter = state.players.find((p) => p.id === voterId && p.alive);
      const target = state.players.find((p) => p.id === targetId && p.alive);
      if (!voter || !target) continue;
      const next = (counts.get(target.id) ?? 0) + getVoteWeight(voter);
      counts.set(target.id, next);
      if (next >= needed) {
        this.startTrial(roomCode, target);
        return;
      }
    }
  }

  private startTrial(roomCode: string, accused: PlayerState): void {
    const entry = this.rooms.get(roomCode);
    if (!entry) return;
    const { state } = entry;
    state.trialsUsedToday += 1;
    state.phase = 'trial_defense';
    state.nominations = {};
    state.trial = {
      accusedId: accused.id,
      votes: {},
      guiltyWeight: 0,
      innocentWeight: 0,
      abstainWeight: 0,
      verdict: 'pending',
    };

    this.setCue(
      state,
      `${accused.name} is on trial! You have ${state.settings.defenseSeconds} seconds to speak.`,
      'bell_step',
    );
    this.scheduleTimer(roomCode, state.settings.defenseSeconds * 1000, () => {
      this.startTrialVote(roomCode);
    });
    this.emitRoom(roomCode);
  }

  private startTrialVote(roomCode: string): void {
    const entry = this.rooms.get(roomCode);
    if (!entry) return;
    const { state } = entry;
    if (!state.trial) return;

    state.phase = 'trial_vote';
    const accused = state.players.find((p) => p.id === state.trial!.accusedId);
    this.setCue(
      state,
      `Time to vote for ${accused?.name ?? 'the accused'}. Pick Guilty, Innocent, or Abstain on your phone.`,
      'bell_step',
    );

    // Bots cast votes automatically
    for (const p of state.players) {
      if (p.isBot && p.alive && p.id !== state.trial.accusedId) {
        const r = Math.random();
        state.trial.votes[p.id] = r < 0.45 ? 'guilty' : r < 0.8 ? 'innocent' : 'abstain';
      }
    }

    this.scheduleTimer(roomCode, state.settings.judgementSeconds * 1000, () => {
      this.resolveTrialVote(roomCode);
    });
    this.emitRoom(roomCode);
    this.checkAllTrialVotesIn(roomCode);
  }

  public submitTrialVote(roomCode: string, playerId: string, choice: TrialVoteChoice): void {
    const entry = this.getEntry(roomCode);
    const { state } = entry;
    if (state.phase !== 'trial_vote' || !state.trial) return;
    const player = this.requirePlayer(entry, playerId);
    if (!player.alive || player.id === state.trial.accusedId) return;

    state.trial.votes[player.id] = choice;
    this.emitRoom(roomCode);
    this.checkAllTrialVotesIn(roomCode);
  }

  private checkAllTrialVotesIn(roomCode: string): void {
    const entry = this.rooms.get(roomCode);
    if (!entry) return;
    const { state } = entry;
    if (state.phase !== 'trial_vote' || !state.trial) return;

    const eligible = state.players.filter(
      (p) => p.alive && p.id !== state.trial!.accusedId,
    );
    if (eligible.every((p) => state.trial!.votes[p.id] !== undefined)) {
      this.scheduleTimer(roomCode, 1000, () => {
        this.resolveTrialVote(roomCode);
      });
    }
  }

  private resolveTrialVote(roomCode: string): void {
    const entry = this.rooms.get(roomCode);
    if (!entry) return;
    const { state } = entry;
    if (!state.trial) return;
    this.clearTimer(entry);

    const accused = state.players.find((p) => p.id === state.trial!.accusedId);
    if (!accused || !accused.role) return;

    let guiltyWeight = 0;
    let innocentWeight = 0;
    let abstainWeight = 0;

    for (const p of state.players) {
      if (!p.alive || p.id === accused.id) continue;
      const choice: TrialVoteChoice = state.trial.votes[p.id] ?? 'abstain';
      state.trial.votes[p.id] = choice;
      const w = getVoteWeight(p);
      if (choice === 'guilty') guiltyWeight += w;
      else if (choice === 'innocent') innocentWeight += w;
      else abstainWeight += w;
    }

    state.trial.guiltyWeight = guiltyWeight;
    state.trial.innocentWeight = innocentWeight;
    state.trial.abstainWeight = abstainWeight;
    state.phase = 'trial_verdict';

    if (guiltyWeight > innocentWeight) {
      state.trial.verdict = 'guilty';
      accused.alive = false;
      accused.diedOn = { phase: 'day', number: state.dayNumber };
      accused.causesOfDeathRo = [`Linșat de oraș (${guiltyWeight}–${innocentWeight})`];

      const announcement: DeathAnnouncement = {
        playerId: accused.id,
        playerName: accused.name,
        playerColor: accused.color,
        role: accused.role,
        causesRo: accused.causesOfDeathRo,
        lastWill: accused.lastWill.trim(),
        deathNotes: [],
      };
      state.trial.lynchAnnouncement = announcement;

      this.addDayTimelineEvent(
        state,
        `⚖️ ${accused.name} (${ROLES[accused.role].name}) a fost linșat (${guiltyWeight} Guilty vs ${innocentWeight} Innocent).`,
      );

      // Immediate promotion if Godfather/Mafioso was lynched!
      const promoEvents = promoteMafiaIfNeeded(state, state.nightNumber);
      for (const ev of promoEvents) this.addDayTimelineEvent(state, ev);

      const { winResult, exeWinnerNames } = checkLynchVictory(state, accused);
      if (exeWinnerNames.length > 0) {
        this.addDayTimelineEvent(
          state,
          `🪓 Executioner (${exeWinnerNames.join(', ')}) și-a îndeplinit obiectivul!`,
        );
      }

      if (winResult && winResult.winner === 'jester') {
        this.setCue(
          state,
          `Guilty! ${accused.name} was the Jester! The Jester wins alone!`,
          'jester',
        );
        state.winResult = winResult;
      } else {
        this.setCue(
          state,
          `Guilty, ${guiltyWeight} to ${innocentWeight}. ${accused.name}'s role was ${ROLES[accused.role].name}.`,
          'lynch',
        );
        state.winResult = winResult;
      }
    } else {
      state.trial.verdict = 'innocent';
      this.addDayTimelineEvent(
        state,
        `🕊️ ${accused.name} a fost achitat (${guiltyWeight} Guilty vs ${innocentWeight} Innocent).`,
      );
      this.setCue(
        state,
        `Innocent, ${innocentWeight} to ${guiltyWeight}. ${accused.name} is safe.`,
        'bell_step',
      );
    }

    this.emitRoom(roomCode);
  }

  public continueAfterVerdict(roomCode: string, hostId: string): void {
    const entry = this.getEntry(roomCode);
    this.requireHost(entry, hostId);
    const { state } = entry;
    if (state.phase !== 'trial_verdict' || !state.trial) return;

    if (state.winResult) {
      this.enterGameOver(roomCode, state.winResult);
      return;
    }

    if (state.trial.verdict === 'guilty') {
      this.enterPreNight(roomCode);
    } else if (state.trialsUsedToday >= state.settings.maxTrialsPerDay) {
      this.recordDayNoLynch(state);
      this.enterPreNight(roomCode);
    } else {
      this.enterDayDiscussion(roomCode);
    }
  }

  private enterGameOver(roomCode: string, winResult: NonNullable<GameState['winResult']>): void {
    const entry = this.rooms.get(roomCode);
    if (!entry) return;
    const { state } = entry;
    this.clearTimer(entry);
    state.phase = 'game_over';
    state.winResult = winResult;
    state.paused = false;

    const sound = winResult.winner === 'jester' ? 'jester' : 'victory';
    const victorySpeech =
      winResult.winner === 'town'
        ? 'Game over! The Town wins!'
        : winResult.winner === 'mafia'
          ? 'Game over! The Mafia wins!'
          : winResult.winner === 'serial_killer'
            ? 'Game over! The Serial Killer wins!'
            : winResult.winner === 'jester'
              ? 'Game over! The Jester wins alone!'
              : winResult.winner === 'executioner'
                ? 'Game over! The Executioner wins!'
                : 'Game over! It is a draw!';
    this.setCue(state, victorySpeech, sound);
    this.emitRoom(roomCode);
  }

  public updateWill(roomCode: string, playerId: string, text: string): void {
    const entry = this.getEntry(roomCode);
    const player = this.requirePlayer(entry, playerId);
    if (!player.alive && entry.state.phase !== 'lobby') return;
    player.lastWill = text.slice(0, 1200);
    // Only notify this player (avoid spamming the room on every keystroke)
    entry.lastActivityAt = Date.now();
  }

  public updateDeathNote(
    roomCode: string,
    playerId: string,
    text: string,
    keepDeathNote?: boolean,
  ): void {
    const entry = this.getEntry(roomCode);
    const player = this.requirePlayer(entry, playerId);
    if (!player.alive) return;
    player.deathNote = text.slice(0, 280);
    if (typeof keepDeathNote === 'boolean') {
      player.keepDeathNote = keepDeathNote;
    }
    entry.lastActivityAt = Date.now();
  }

  public updatePrivateNote(
    roomCode: string,
    playerId: string,
    targetId: string,
    note: string,
  ): void {
    const entry = this.getEntry(roomCode);
    const player = this.requirePlayer(entry, playerId);
    const clean = note.trim().slice(0, 60);
    if (clean) {
      player.privateNotes[targetId] = clean;
    } else {
      delete player.privateNotes[targetId];
    }
    entry.lastActivityAt = Date.now();
  }

  public hostTogglePause(roomCode: string, hostId: string): void {
    const entry = this.getEntry(roomCode);
    this.requireHost(entry, hostId);
    const { state } = entry;
    if (state.phase === 'lobby' || state.phase === 'game_over') return;

    if (!state.paused) {
      state.paused = true;
      if (state.phaseEndsAt !== null) {
        state.phaseRemainingMs = Math.max(1000, state.phaseEndsAt - Date.now());
      }
      if (entry.timer) {
        clearTimeout(entry.timer);
        entry.timer = null;
      }
      state.phaseEndsAt = null;
    } else {
      state.paused = false;
      const ms = state.phaseRemainingMs;
      if (ms !== null && ms > 0) {
        this.resumeCurrentPhaseTimer(roomCode, ms);
      }
    }
    this.emitRoom(roomCode);
  }

  private resumeCurrentPhaseTimer(roomCode: string, ms: number): void {
    const entry = this.rooms.get(roomCode);
    if (!entry) return;
    const { state } = entry;
    const stepIdx = state.currentNightStepIndex;

    switch (state.phase) {
      case 'pre_night':
        this.scheduleTimer(roomCode, ms, () => this.enterNightIntro(roomCode));
        break;
      case 'night_intro':
        this.scheduleTimer(roomCode, ms, () => this.startNightStep(roomCode, 0));
        break;
      case 'night_step':
        this.scheduleTimer(roomCode, ms, () => this.endNightStep(roomCode, stepIdx));
        break;
      case 'day_discussion':
        this.scheduleTimer(roomCode, ms, () => {
          this.recordDayNoLynch(state);
          this.enterPreNight(roomCode);
        });
        break;
      case 'trial_defense':
        this.scheduleTimer(roomCode, ms, () => this.startTrialVote(roomCode));
        break;
      case 'trial_vote':
        this.scheduleTimer(roomCode, ms, () => this.resolveTrialVote(roomCode));
        break;
      default:
        break;
    }
  }

  public hostSkipPhase(roomCode: string, hostId: string): void {
    const entry = this.getEntry(roomCode);
    this.requireHost(entry, hostId);
    const { state } = entry;
    state.paused = false;
    this.clearTimer(entry);

    switch (state.phase) {
      case 'role_reveal':
        this.enterPreNight(roomCode);
        break;
      case 'pre_night':
        this.enterNightIntro(roomCode);
        break;
      case 'night_intro':
        this.startNightStep(roomCode, 0);
        break;
      case 'night_step':
        this.endNightStep(roomCode, state.currentNightStepIndex);
        break;
      case 'morning':
        this.advanceMorning(roomCode, hostId);
        break;
      case 'day_discussion':
        this.recordDayNoLynch(state);
        this.enterPreNight(roomCode);
        break;
      case 'trial_defense':
        this.startTrialVote(roomCode);
        break;
      case 'trial_vote':
        this.resolveTrialVote(roomCode);
        break;
      case 'trial_verdict':
        this.continueAfterVerdict(roomCode, hostId);
        break;
      default:
        break;
    }
  }

  public playAgain(roomCode: string, hostId: string): void {
    const entry = this.getEntry(roomCode);
    this.requireHost(entry, hostId);
    const { state } = entry;
    this.clearTimer(entry);

    state.phase = 'lobby';
    state.dayNumber = 0;
    state.nightNumber = 0;
    state.nightSteps = [];
    state.currentNightStepIndex = 0;
    state.nightActions = {};
    state.morningDeaths = [];
    state.morningRevealIndex = 0;
    state.morningNoDeaths = false;
    state.nominations = {};
    state.trialsUsedToday = 0;
    state.trial = null;
    state.timeline = [];
    state.winResult = null;
    state.paused = false;

    // Remove players who explicitly exited the previous match
    if (entry.leaverIds.size > 0) {
      state.players = state.players.filter((p) => !entry.leaverIds.has(p.id));
      entry.leaverIds.clear();
    }

    state.slots = getBalanceSummary(state.players.length, state.settings).slots;

    for (const p of state.players) {
      p.ready = Boolean(p.isBot);
      p.alive = true;
      p.role = null;
      p.originalRole = null;
      p.instanceIndex = undefined;
      p.diedOn = undefined;
      p.causesOfDeathRo = [];
      p.lastWill = '';
      p.mayorRevealed = false;
      p.blackmailedToday = false;
      p.guiltyVigilante = false;
      p.exeTargetId = undefined;
      p.exeWon = false;
      p.privateNotes = {};
      p.nightLog = [];
    }

    this.setCue(state, null, 'none');
    this.emitRoom(roomCode);
  }
}
