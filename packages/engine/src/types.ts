export type TownRoleId =
  | 'doctor'
  | 'bodyguard'
  | 'investigator'
  | 'sheriff'
  | 'lookout'
  | 'vigilante'
  | 'veteran'
  | 'escort'
  | 'mayor';

export type MafiaRoleId =
  | 'godfather'
  | 'mafioso'
  | 'blackmailer'
  | 'consigliere'
  | 'consort'
  | 'framer';

export type NeutralRoleId = 'jester' | 'executioner' | 'serial_killer';

export type RoleId = TownRoleId | MafiaRoleId | NeutralRoleId;

export type Faction = 'town' | 'mafia' | 'neutral';

export type RoleCategory = 'TP' | 'TI' | 'TK' | 'TS' | 'MK' | 'MS' | 'MD' | 'NE' | 'NK';

export type DynamicSlotCategory = RoleCategory | 'RT' | 'RM';

export interface RoleSlot {
  id: string;
  kind: 'fixed' | 'category';
  role?: RoleId;
  category?: DynamicSlotCategory;
  faction: Faction;
  exclude?: RoleId[];
  label: string;
  labelRo: string;
}

export type PresetMode = 'classic' | 'ranked' | 'custom';

/** 0 = None, 1 = Basic, 2 = Powerful, 3 = Unstoppable */
export type AttackPower = 0 | 1 | 2 | 3;

/** 0 = None, 1 = Basic, 2 = Powerful (Doctor heal), 3 = Invincible */
export type DefensePower = 0 | 1 | 2 | 3;

export type InvestGroupId = 1 | 2 | 3 | 4 | 5 | 6;

export interface InvestGroup {
  id: InvestGroupId;
  roles: [RoleId, RoleId, RoleId];
  label: string;
  hintRo: string;
}

export type TargetMode =
  | 'none'
  | 'other_alive'
  | 'any_alive'
  | 'non_mafia_alive'
  | 'self_toggle';

export interface RoleDefinition {
  id: RoleId;
  name: string;
  faction: Faction;
  category: RoleCategory;
  categoryLabelRo: string;
  investGroupId: InvestGroupId;
  attack: AttackPower;
  baseDefense: DefensePower;
  suspiciousToSheriff: boolean;
  unique: boolean;
  maxCount: number;
  minPlayers: number;
  hasNightPhase: boolean;
  wakeGroup: 'mafia' | RoleId | null;
  targetMode: TargetMode;
  maxUses?: number;
  maxSelfUses?: number;
  canActNight1: boolean;
  canWriteDeathNote: boolean;
  icon: string;
  shortSummaryRo: string;
  rulesRo: string[];
  actionPromptRo: string;
  narratorWakeRo: string;
  narratorSleepRo: string;
}

export interface GameSettings {
  preset: PresetMode;
  customRoles: RoleId[];
  variantSixTwoMafia: boolean;
  variantEightRelaxed: boolean;
  variantTwelveSK: boolean;
  variantFifteenNoSK: boolean;
  noKillNight1: 'auto' | 'always' | 'never';
  executionerEndsGame: boolean;
  preNightSeconds: number;
  mafiaNightSeconds: number;
  roleNightSeconds: number;
  dayDiscussionSeconds: number;
  defenseSeconds: number;
  judgementSeconds: number;
  maxTrialsPerDay: number;
  narratorVoice: boolean;
  ambientRain: boolean;
  vibrateOnWake: boolean;
}

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  preset: 'classic',
  customRoles: [],
  variantSixTwoMafia: false,
  variantEightRelaxed: false,
  variantTwelveSK: false,
  variantFifteenNoSK: false,
  noKillNight1: 'auto',
  executionerEndsGame: false,
  preNightSeconds: 20,
  mafiaNightSeconds: 35,
  roleNightSeconds: 12,
  dayDiscussionSeconds: 150,
  defenseSeconds: 30,
  judgementSeconds: 20,
  maxTrialsPerDay: 3,
  narratorVoice: true,
  ambientRain: true,
  vibrateOnWake: true,
};

export type GamePhase =
  | 'lobby'
  | 'role_reveal'
  | 'pre_night'
  | 'night_intro'
  | 'night_step'
  | 'morning'
  | 'day_discussion'
  | 'trial_defense'
  | 'trial_vote'
  | 'trial_verdict'
  | 'game_over';

export interface NightStep {
  id: string;
  key: 'mafia' | RoleId;
  instanceIndex?: number;
  label: string;
  wakeAudioRo: string;
  sleepAudioRo: string;
  durationSec: number;
  isPhantom: boolean;
}

export interface PrivateNightMessage {
  night: number;
  kind: 'info' | 'warning' | 'success' | 'danger' | 'promotion';
  titleRo: string;
  bodyRo: string;
  quickTag?: string;
}

export interface NightAction {
  actorId: string;
  targetId: string | null;
  selfAlert?: boolean;
  confirmed?: boolean;
}

export interface DeathAnnouncement {
  playerId: string;
  playerName: string;
  playerColor: string;
  role: RoleId;
  causesRo: string[];
  lastWill: string;
  deathNotes: Array<{ fromLabelRo: string; text: string }>;
}

export interface TimelineEntry {
  phase: 'night' | 'day';
  number: number;
  eventsRo: string[];
}

export type TrialVoteChoice = 'guilty' | 'innocent' | 'abstain';

export interface TrialState {
  accusedId: string;
  votes: Record<string, TrialVoteChoice>;
  guiltyWeight: number;
  innocentWeight: number;
  abstainWeight: number;
  verdict: 'pending' | 'guilty' | 'innocent';
  lynchAnnouncement?: DeathAnnouncement;
}

export interface ExtraWinner {
  playerId: string;
  playerName: string;
  role: RoleId;
  labelRo: string;
}

export interface WinResult {
  winner: 'town' | 'mafia' | 'serial_killer' | 'jester' | 'executioner' | 'draw';
  headlineRo: string;
  reasonRo: string;
  winningPlayerIds: string[];
  extraWinners: ExtraWinner[];
}

export const AVATAR_COUNT = 20;
export const HOUSE_COUNT = 8;

export interface PlayerState {
  id: string;
  sessionToken: string;
  name: string;
  color: string;
  avatarId: number;
  houseId: number;
  connected: boolean;
  isHost: boolean;
  isBot?: boolean;
  ready: boolean;
  alive: boolean;
  diedOn?: { phase: 'night' | 'day'; number: number };
  causesOfDeathRo: string[];
  role: RoleId | null;
  originalRole: RoleId | null;
  instanceIndex?: number;
  lastWill: string;
  deathNote: string;
  keepDeathNote: boolean;
  selfUsesLeft: number;
  usesLeft: number;
  mayorRevealed: boolean;
  blackmailedToday: boolean;
  guiltyVigilante: boolean;
  exeTargetId?: string;
  exeWon: boolean;
  privateNotes: Record<string, string>;
  nightLog: PrivateNightMessage[];
}

export interface BalanceSummary {
  playerCount: number;
  preset: PresetMode;
  townCount: number;
  mafiaCount: number;
  neutralCount: number;
  slots: RoleSlot[];
  mislynchTextRo: string;
  noteRo: string;
  noKillNight1Active: boolean;
  isValid: boolean;
  validationErrorRo?: string;
}

export interface GameState {
  roomCode: string;
  phase: GamePhase;
  dayNumber: number;
  nightNumber: number;
  settings: GameSettings;
  slots: RoleSlot[];
  players: PlayerState[];
  nightSteps: NightStep[];
  currentNightStepIndex: number;
  nightActions: Record<string, NightAction>;
  morningDeaths: DeathAnnouncement[];
  morningRevealIndex: number;
  morningNoDeaths: boolean;
  nominations: Record<string, string | null>;
  trialsUsedToday: number;
  trial: TrialState | null;
  timeline: TimelineEntry[];
  winResult: WinResult | null;
  paused: boolean;
  phaseEndsAt: number | null;
  phaseRemainingMs: number | null;
  audioCueId: number;
  audioCueTextRo: string | null;
  audioCueSound: 'none' | 'gong_sleep' | 'gong_wake' | 'bell_step' | 'fanfare' | 'death' | 'lynch' | 'victory' | 'jester';
}

export interface PublicPlayerView {
  id: string;
  name: string;
  color: string;
  avatarId: number;
  houseId: number;
  connected: boolean;
  isHost: boolean;
  isBot?: boolean;
  ready: boolean;
  alive: boolean;
  diedOn?: { phase: 'night' | 'day'; number: number };
  causesOfDeathRo: string[];
  revealedRole: RoleId | null;
  revealedLastWill: string | null;
  mayorRevealed: boolean;
}

export interface MafiaTeamSelection {
  playerId: string;
  playerName: string;
  role: RoleId;
  alive: boolean;
  targetId: string | null;
  confirmed: boolean;
}

export interface SelfPlayerView {
  id: string;
  name: string;
  color: string;
  avatarId: number;
  houseId: number;
  isHost: boolean;
  ready: boolean;
  alive: boolean;
  role: RoleId | null;
  originalRole: RoleId | null;
  instanceIndex?: number;
  lastWill: string;
  deathNote: string;
  keepDeathNote: boolean;
  selfUsesLeft: number;
  usesLeft: number;
  mayorRevealed: boolean;
  blackmailedToday: boolean;
  guiltyVigilante: boolean;
  exeTargetId?: string;
  exeTargetName?: string;
  exeWon: boolean;
  privateNotes: Record<string, string>;
  nightLog: PrivateNightMessage[];
  myNightAction: NightAction | null;
  isMyTurnTonight: boolean;
  canActTonight: boolean;
  cannotActReasonRo?: string;
  mafiaTeam: MafiaTeamSelection[];
  myNomination: string | null;
  myTrialVote: TrialVoteChoice | null;
}

export interface ClientGameView {
  roomCode: string;
  phase: GamePhase;
  dayNumber: number;
  nightNumber: number;
  settings: GameSettings;
  balanceSummary: BalanceSummary;
  slots: RoleSlot[];
  players: PublicPlayerView[];
  me: SelfPlayerView;
  noKillTonight: boolean;
  currentNightStep: {
    id: string;
    label: string;
    index: number;
    total: number;
    durationSec: number;
  } | null;
  morningDeaths: DeathAnnouncement[];
  morningRevealIndex: number;
  morningNoDeaths: boolean;
  nominationCounts: Record<string, number>;
  nominationVoters: Record<string, string[]>;
  votesNeededForTrial: number;
  trialsUsedToday: number;
  trial: {
    accusedId: string;
    accusedName: string;
    votedPlayerIds: string[];
    votes: Record<string, TrialVoteChoice> | null;
    guiltyWeight: number;
    innocentWeight: number;
    abstainWeight: number;
    verdict: 'pending' | 'guilty' | 'innocent';
    lynchAnnouncement?: DeathAnnouncement;
  } | null;
  timeline: TimelineEntry[] | null;
  winResult: WinResult | null;
  finalRoles: Record<string, { role: RoleId; originalRole: RoleId; lastWill: string }> | null;
  paused: boolean;
  phaseEndsAt: number | null;
  phaseRemainingMs: number | null;
  serverNow: number;
  audioCueId: number;
  audioCueTextRo: string | null;
  audioCueSound: GameState['audioCueSound'];
}

export type RngFn = () => number;
