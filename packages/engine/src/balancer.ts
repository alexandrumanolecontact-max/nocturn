import {
  CATEGORY_LABELS_RO,
  MAFIA_ROLES,
  RANDOM_MAFIA_POOL,
  ROLES,
  TOWN_ROLES,
} from './roles.js';
import type {
  BalanceSummary,
  DynamicSlotCategory,
  Faction,
  GameSettings,
  PlayerState,
  RngFn,
  RoleId,
  RoleSlot,
} from './types.js';

export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 24;

function fixedSlot(index: number, role: RoleId): RoleSlot {
  const def = ROLES[role];
  return {
    id: `slot-${index}`,
    kind: 'fixed',
    role,
    faction: def.faction,
    label: def.name,
    labelRo: def.name,
  };
}

function catSlot(
  index: number,
  category: DynamicSlotCategory,
  exclude: RoleId[] = [],
  customLabel?: string,
): RoleSlot {
  const faction: Faction =
    category === 'MK' || category === 'MS' || category === 'MD' || category === 'RM'
      ? 'mafia'
      : category === 'NE' || category === 'NK'
        ? 'neutral'
        : 'town';
  const base = CATEGORY_LABELS_RO[category];
  return {
    id: `slot-${index}`,
    kind: 'category',
    category,
    faction,
    exclude: exclude.length > 0 ? exclude : undefined,
    label: customLabel ?? category,
    labelRo: customLabel ? `${base} (${customLabel})` : base,
  };
}

export function isNoKillNight1Active(playerCount: number, settings: GameSettings): boolean {
  if (settings.noKillNight1 === 'always') return true;
  if (settings.noKillNight1 === 'never') return false;
  return playerCount === 4 || (playerCount === 6 && settings.variantSixTwoMafia);
}

function buildClassicSlots(
  n: number,
  settings: GameSettings,
): { slots: RoleSlot[]; mislynchTextRo: string; noteRo: string } {
  const make = (roles: RoleId[]) => roles.map((r, i) => fixedSlot(i, r));

  if (n <= 4) {
    return {
      slots: make(['doctor', 'investigator', 'escort', 'mafioso']),
      mislynchTextRo: '0 (LYLO Ziua 1)',
      noteRo: 'Mod rapid (4 jucători). Implicit fără crimă în Noaptea 1.',
    };
  }
  if (n === 5) {
    return {
      slots: make(['doctor', 'investigator', 'lookout', 'escort', 'godfather']),
      mislynchTextRo: '0 (Skip Z1 ajută)',
      noteRo: 'Fără Sheriff (ar fi inutil contra unui singur Godfather).',
    };
  }
  if (n === 6) {
    if (settings.variantSixTwoMafia) {
      return {
        slots: make([
          'doctor',
          'investigator',
          'sheriff',
          'escort',
          'mafioso',
          'consigliere',
        ]),
        mislynchTextRo: '0 (2 mafioți!)',
        noteRo: 'Variantă cu 2 mafioți (fără GF/BM, implicit fără crimă în N1).',
      };
    }
    return {
      slots: make([
        'doctor',
        'investigator',
        'lookout',
        'vigilante',
        'godfather',
        'jester',
      ]),
      mislynchTextRo: '0–1 (atenție la Jester)',
      noteRo: 'Echilibrat cu 1 Godfather + Jester. Fără Sheriff.',
    };
  }
  if (n === 7) {
    return {
      slots: make([
        'doctor',
        'investigator',
        'sheriff',
        'vigilante',
        'escort',
        'godfather',
        'blackmailer',
      ]),
      mislynchTextRo: '0 (+1 per heal/block)',
      noteRo: 'Primul prag ideal pentru Mafia în echipă (semne IRL!).',
    };
  }
  if (n === 8) {
    if (settings.variantEightRelaxed) {
      return {
        slots: make([
          'doctor',
          'investigator',
          'sheriff',
          'lookout',
          'vigilante',
          'escort',
          'godfather',
          'blackmailer',
        ]),
        mislynchTextRo: '1 garantat',
        noteRo: 'Variantă relaxată fără Jester (ușor favorabilă Town).',
      };
    }
    return {
      slots: make([
        'doctor',
        'investigator',
        'sheriff',
        'lookout',
        'vigilante',
        'godfather',
        'consigliere',
        'jester',
      ]),
      mislynchTextRo: '0–1 (Jester prezent)',
      noteRo: 'Super tensionat: Consigliere + Jester solo-win!',
    };
  }
  if (n === 9) {
    return {
      slots: make([
        'doctor',
        'investigator',
        'sheriff',
        'lookout',
        'vigilante',
        'escort',
        'godfather',
        'blackmailer',
        'jester',
      ]),
      mislynchTextRo: '1 garantat',
      noteRo: 'Unul dintre cele mai echilibrate praguri (~50/50 real).',
    };
  }
  if (n === 10) {
    return {
      slots: make([
        'doctor',
        'bodyguard',
        'investigator',
        'sheriff',
        'vigilante',
        'escort',
        'mayor',
        'godfather',
        'blackmailer',
        'consigliere',
      ]),
      mislynchTextRo: '1 garantat',
      noteRo: 'Intră toți 3 mafioții clasici (GF + BM + Consig) și Mayor!',
    };
  }
  if (n === 11) {
    return {
      slots: make([
        'doctor',
        'bodyguard',
        'investigator',
        'sheriff',
        'lookout',
        'vigilante',
        'escort',
        'godfather',
        'blackmailer',
        'consigliere',
        'jester',
      ]),
      mislynchTextRo: '1 garantat + Jester',
      noteRo: 'Sweet spot-ul suprem cu rolurile clasice + Jester!',
    };
  }
  if (n === 12) {
    if (settings.variantTwelveSK) {
      return {
        slots: make([
          'doctor',
          'bodyguard',
          'investigator',
          'sheriff',
          'lookout',
          'vigilante',
          'escort',
          'godfather',
          'blackmailer',
          'consigliere',
          'jester',
          'serial_killer',
        ]),
        mislynchTextRo: '1 (3 facțiuni!)',
        noteRo: 'Ritm rapid cu Serial Killer ca a 3-a facțiune.',
      };
    }
    return {
      slots: make([
        'doctor',
        'bodyguard',
        'investigator',
        'sheriff',
        'lookout',
        'vigilante',
        'escort',
        'mayor',
        'godfather',
        'blackmailer',
        'consigliere',
        'jester',
      ]),
      mislynchTextRo: '1–2 permise',
      noteRo: 'Doctor + Bodyguard (fără Doctor chain infinit) + Mayor.',
    };
  }
  if (n === 13) {
    return {
      slots: make([
        'doctor',
        'bodyguard',
        'investigator',
        'sheriff',
        'lookout',
        'vigilante',
        'veteran',
        'escort',
        'godfather',
        'mafioso',
        'blackmailer',
        'consigliere',
        'jester',
      ]),
      mislynchTextRo: '1 garantat',
      noteRo: 'Pragul de 4 Mafioți (intră Mafioso și Veteran).',
    };
  }
  if (n === 14) {
    return {
      slots: make([
        ...TOWN_ROLES,
        'godfather',
        'mafioso',
        'blackmailer',
        'consigliere',
        'jester',
      ]),
      mislynchTextRo: '1–2 permise',
      noteRo: 'Toate cele 9 roluri Town unice — zero duplicate!',
    };
  }
  if (n === 15) {
    if (settings.variantFifteenNoSK) {
      return {
        slots: make([
          ...TOWN_ROLES,
          'investigator',
          'godfather',
          'mafioso',
          'blackmailer',
          'consigliere',
          'jester',
        ]),
        mislynchTextRo: '2 garantate',
        noteRo: 'Fără Serial Killer (Investigator #1 și #2 se trezesc pe rând).',
      };
    }
    return {
      slots: make([
        ...TOWN_ROLES,
        'godfather',
        'mafioso',
        'blackmailer',
        'consigliere',
        'jester',
        'serial_killer',
      ]),
      mislynchTextRo: '1–2 (Clasic ToS!)',
      noteRo: 'Formatul clasic Town of Salem: 3 facțiuni, 0 duplicate!',
    };
  }

  // 16..24 dynamic scaling formula
  const mafiaCount = Math.min(6, Math.floor(n * 0.27));
  const neCount = n >= 19 ? 2 : 1;
  const nkCount = n >= 21 ? 2 : 1;
  const townCount = n - mafiaCount - neCount - nkCount;

  const mafiaOrder: RoleId[] = [
    'godfather',
    'mafioso',
    'blackmailer',
    'consigliere',
    'consort',
    'framer',
  ];
  const extraTownOrder: RoleId[] = [
    'investigator',
    'sheriff',
    'lookout',
    'escort',
    'bodyguard',
    'doctor',
    'vigilante',
  ];

  const roles: RoleId[] = [];
  for (let i = 0; i < townCount; i++) {
    if (i < TOWN_ROLES.length) {
      roles.push(TOWN_ROLES[i]);
    } else {
      roles.push(extraTownOrder[(i - TOWN_ROLES.length) % extraTownOrder.length]);
    }
  }
  for (let i = 0; i < mafiaCount; i++) {
    roles.push(mafiaOrder[i]);
  }
  roles.push('jester');
  if (neCount >= 2) roles.push('executioner');
  for (let i = 0; i < nkCount; i++) {
    roles.push('serial_killer');
  }

  return {
    slots: make(roles),
    mislynchTextRo: '2+ (scalare automată)',
    noteRo: `Scalare automată (${n} jucători): dublurile Town se trezesc pe rând (#1/#2).`,
  };
}

function buildRankedSlots(
  n: number,
  settings: GameSettings,
): { slots: RoleSlot[]; mislynchTextRo: string; noteRo: string } {
  const slots: RoleSlot[] = [];
  let idx = 0;
  const pushFixed = (role: RoleId) => slots.push(fixedSlot(idx++, role));
  const pushCat = (c: DynamicSlotCategory, exclude: RoleId[] = [], label?: string) =>
    slots.push(catSlot(idx++, c, exclude, label));

  if (n <= 4) {
    pushCat('TP');
    pushCat('TI', ['lookout'], 'Invest / Sheriff');
    pushFixed('escort');
    pushFixed('mafioso');
    return {
      slots,
      mislynchTextRo: '0 (LYLO Ziua 1)',
      noteRo: 'Ranked Mini: max 1 TI, fără crimă în N1 implicit.',
    };
  }
  if (n === 5) {
    pushCat('TP');
    pushCat('TI', ['sheriff'], 'fără Sheriff');
    pushFixed('escort');
    pushCat('RT', ['sheriff', 'mayor', 'veteran', 'vigilante'], 'fără Sheriff/TK');
    pushFixed('godfather');
    return {
      slots,
      mislynchTextRo: '0 (Skip Z1 ajută)',
      noteRo: 'Sheriff exclus (1 singur Godfather).',
    };
  }
  if (n === 6) {
    if (settings.variantSixTwoMafia) {
      pushCat('TP');
      pushCat('TI');
      pushCat('TI');
      pushCat('RT', ['mayor', 'veteran', 'vigilante']);
      pushFixed('mafioso');
      pushCat('RM', ['blackmailer'], 'fără BM');
      return {
        slots,
        mislynchTextRo: '0 (2 mafioți!)',
        noteRo: 'Ranked 2 Mafioți: fără GF/BM, implicit fără crimă în N1.',
      };
    }
    pushCat('TP');
    pushCat('TI', ['sheriff'], 'fără Sheriff');
    pushFixed('vigilante');
    pushCat('RT', ['sheriff', 'mayor', 'veteran'], 'fără Sheriff');
    pushFixed('godfather');
    pushFixed('jester');
    return {
      slots,
      mislynchTextRo: '0–1 (Jester!)',
      noteRo: 'Spațiu de fake claim prin slotul Random Town.',
    };
  }
  if (n === 7) {
    pushCat('TP');
    pushCat('TI');
    pushCat('TI');
    pushFixed('vigilante');
    pushCat('RT', ['mayor', 'veteran']);
    pushFixed('godfather');
    pushCat('RM');
    return {
      slots,
      mislynchTextRo: '0 (+1 per heal/block)',
      noteRo: 'Mafia are slot Random Mafia (BM/Consig/Consort/Framer).',
    };
  }
  if (n === 8) {
    if (settings.variantEightRelaxed) {
      pushCat('TP');
      pushCat('TI');
      pushCat('TI');
      pushCat('TK');
      pushCat('TS', ['mayor']);
      pushCat('RT', ['mayor']);
      pushFixed('godfather');
      pushCat('RM');
      return {
        slots,
        mislynchTextRo: '1 garantat',
        noteRo: 'Ranked relaxat fără Neutral Evil.',
      };
    }
    pushCat('TP');
    pushCat('TI');
    pushCat('TI');
    pushCat('TK');
    pushCat('RT', ['mayor']);
    pushFixed('godfather');
    pushCat('RM');
    pushCat('NE');
    return {
      slots,
      mislynchTextRo: '0–1 (NE: Jester / Exe)',
      noteRo: 'Intră Veteran (în TK) și Executioner (în NE)!',
    };
  }
  if (n === 9) {
    pushCat('TP');
    pushCat('TI');
    pushCat('TI');
    pushCat('TK');
    pushCat('TS', ['mayor']);
    pushCat('RT', ['mayor']);
    pushFixed('godfather');
    pushCat('RM');
    pushCat('NE');
    return {
      slots,
      mislynchTextRo: '1 garantat',
      noteRo: 'Echilibru ideal ~50/50 cu claim space real.',
    };
  }
  if (n === 10) {
    pushCat('TP');
    pushCat('TI');
    pushCat('TI');
    pushCat('TK');
    pushCat('TS');
    pushCat('RT');
    pushCat('RT');
    pushFixed('godfather');
    pushCat('RM');
    pushCat('RM');
    return {
      slots,
      mislynchTextRo: '1 garantat',
      noteRo: '3 Mafioți (GF + 2× RM) și intră Mayor în pool!',
    };
  }
  if (n === 11) {
    pushCat('TP');
    pushCat('TI');
    pushCat('TI');
    pushCat('TK');
    pushCat('TS');
    pushCat('RT');
    pushCat('RT');
    pushFixed('godfather');
    pushCat('RM');
    pushCat('RM');
    pushCat('NE');
    return {
      slots,
      mislynchTextRo: '1 garantat + NE',
      noteRo: 'Sweet spot-ul suprem Ranked (7T / 3M / 1 NE)!',
    };
  }
  if (n === 12) {
    if (settings.variantTwelveSK) {
      pushCat('TP');
      pushCat('TI');
      pushCat('TI');
      pushCat('TK');
      pushCat('TS');
      pushCat('RT');
      pushCat('RT');
      pushFixed('godfather');
      pushCat('RM');
      pushCat('RM');
      pushCat('NE');
      pushCat('NK');
      return {
        slots,
        mislynchTextRo: '1 (3 facțiuni!)',
        noteRo: 'Ranked rapid cu Serial Killer.',
      };
    }
    pushCat('TP');
    pushCat('TP');
    pushCat('TI');
    pushCat('TI');
    pushCat('TK');
    pushCat('TS');
    pushCat('RT');
    pushCat('RT');
    pushFixed('godfather');
    pushCat('RM');
    pushCat('RM');
    pushCat('NE');
    return {
      slots,
      mislynchTextRo: '1–2 permise',
      noteRo: '2× TP (Doctor + Bodyguard) și 2× RT.',
    };
  }
  if (n === 13) {
    pushCat('TP');
    pushCat('TP');
    pushCat('TI');
    pushCat('TI');
    pushCat('TK');
    pushCat('TS');
    pushCat('RT');
    pushCat('RT');
    pushFixed('godfather');
    pushFixed('mafioso');
    pushCat('RM');
    pushCat('RM');
    pushCat('NE');
    return {
      slots,
      mislynchTextRo: '1 garantat',
      noteRo: '4 Mafioți (GF + Mafioso + 2× RM).',
    };
  }
  if (n === 14) {
    pushCat('TP');
    pushCat('TP');
    pushCat('TI');
    pushCat('TI');
    pushCat('TK');
    pushCat('TS');
    pushCat('RT');
    pushCat('RT');
    pushCat('RT');
    pushFixed('godfather');
    pushFixed('mafioso');
    pushCat('RM');
    pushCat('RM');
    pushCat('NE');
    return {
      slots,
      mislynchTextRo: '1–2 permise',
      noteRo: '3× RT pot include max 1 dublură (trezită #1/#2) pt claim space.',
    };
  }
  if (n === 15) {
    if (settings.variantFifteenNoSK) {
      pushCat('TP');
      pushCat('TP');
      pushCat('TI');
      pushCat('TI');
      pushCat('TK');
      pushCat('TS');
      pushCat('RT');
      pushCat('RT');
      pushCat('RT');
      pushCat('RT');
      pushFixed('godfather');
      pushFixed('mafioso');
      pushCat('RM');
      pushCat('RM');
      pushCat('NE');
      return {
        slots,
        mislynchTextRo: '2 garantate',
        noteRo: 'Ranked 15 fără Serial Killer (10T / 4M / 1 NE).',
      };
    }
    pushCat('TP');
    pushCat('TP');
    pushCat('TI');
    pushCat('TI');
    pushCat('TK');
    pushCat('TS');
    pushCat('RT');
    pushCat('RT');
    pushCat('RT');
    pushFixed('godfather');
    pushFixed('mafioso');
    pushCat('RM');
    pushCat('RM');
    pushCat('NE');
    pushCat('NK');
    return {
      slots,
      mislynchTextRo: '1–2 (Clasic ToS!)',
      noteRo: 'Ranked complet Town of Salem (9T / 4M / 1 NE / 1 NK)!',
    };
  }

  // 16..24
  const mafiaCount = Math.min(6, Math.floor(n * 0.27));
  const neCount = n >= 19 ? 2 : 1;
  const nkCount = n >= 21 ? 2 : 1;
  const townCount = n - mafiaCount - neCount - nkCount;

  pushCat('TP');
  pushCat('TP');
  pushCat('TI');
  pushCat('TI');
  pushCat('TK');
  pushCat('TS');
  for (let i = 6; i < townCount; i++) pushCat('RT');

  pushFixed('godfather');
  pushFixed('mafioso');
  for (let i = 2; i < mafiaCount; i++) pushCat('RM');

  for (let i = 0; i < neCount; i++) pushCat('NE');
  for (let i = 0; i < nkCount; i++) pushCat('NK');

  return {
    slots,
    mislynchTextRo: '2+ (scalare automată)',
    noteRo: `Ranked automat (${n} jucători): max 2 copii / rol ne-unic.`,
  };
}

export function getEligibleRolesForSlot(slot: RoleSlot): RoleId[] {
  if (slot.kind === 'fixed' && slot.role) {
    return [slot.role];
  }
  const excluded = new Set(slot.exclude ?? []);
  let base: RoleId[] = [];
  switch (slot.category) {
    case 'TP':
      base = ['doctor', 'bodyguard'];
      break;
    case 'TI':
      base = ['investigator', 'sheriff', 'lookout'];
      break;
    case 'TK':
      base = ['vigilante', 'veteran'];
      break;
    case 'TS':
      base = ['escort', 'mayor'];
      break;
    case 'RT':
      base = [...TOWN_ROLES];
      break;
    case 'MK':
      base = ['godfather', 'mafioso'];
      break;
    case 'MS':
      base = ['blackmailer', 'consigliere', 'consort'];
      break;
    case 'MD':
      base = ['framer'];
      break;
    case 'RM':
      base = [...RANDOM_MAFIA_POOL];
      break;
    case 'NE':
      base = ['jester', 'executioner'];
      break;
    case 'NK':
      base = ['serial_killer'];
      break;
    default:
      base = [];
  }
  return base.filter((r) => !excluded.has(r));
}

export function getBalanceSummary(playerCount: number, settings: GameSettings): BalanceSummary {
  const effectiveCount = Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, playerCount));
  const noKillNight1Active = isNoKillNight1Active(effectiveCount, settings);

  if (settings.preset === 'custom') {
    const roles = settings.customRoles;
    const slots = roles.map((r, i) => fixedSlot(i, r));
    const townCount = roles.filter((r) => ROLES[r].faction === 'town').length;
    const mafiaCount = roles.filter((r) => ROLES[r].faction === 'mafia').length;
    const neutralCount = roles.filter((r) => ROLES[r].faction === 'neutral').length;
    const hasKiller = mafiaCount > 0 || roles.includes('serial_killer');

    let validationErrorRo: string | undefined;
    if (playerCount < MIN_PLAYERS) {
      validationErrorRo = `Ai nevoie de cel puțin ${MIN_PLAYERS} jucători.`;
    } else if (playerCount > MAX_PLAYERS) {
      validationErrorRo = `Maxim ${MAX_PLAYERS} jucători.`;
    } else if (roles.length !== playerCount) {
      validationErrorRo = `Lista Custom are ${roles.length} roluri, dar sunt ${playerCount} jucători.`;
    } else if (townCount < 1) {
      validationErrorRo = 'Adaugă cel puțin 1 rol Town.';
    } else if (!hasKiller) {
      validationErrorRo = 'Adaugă cel puțin 1 rol Mafia sau Serial Killer.';
    }

    return {
      playerCount,
      preset: 'custom',
      townCount,
      mafiaCount,
      neutralCount,
      slots,
      mislynchTextRo: 'Listă personalizată',
      noteRo: validationErrorRo ?? 'Listă custom validă — gata de start!',
      noKillNight1Active,
      isValid: !validationErrorRo,
      validationErrorRo,
    };
  }

  const built =
    settings.preset === 'ranked'
      ? buildRankedSlots(effectiveCount, settings)
      : buildClassicSlots(effectiveCount, settings);

  const townCount = built.slots.filter((s) => s.faction === 'town').length;
  const mafiaCount = built.slots.filter((s) => s.faction === 'mafia').length;
  const neutralCount = built.slots.filter((s) => s.faction === 'neutral').length;

  let validationErrorRo: string | undefined;
  if (playerCount < MIN_PLAYERS) {
    validationErrorRo = `Mai așteptați ${MIN_PLAYERS - playerCount} jucător(i) (minim ${MIN_PLAYERS}).`;
  } else if (playerCount > MAX_PLAYERS) {
    validationErrorRo = `Maxim ${MAX_PLAYERS} jucători per cameră.`;
  }

  return {
    playerCount,
    preset: settings.preset,
    townCount,
    mafiaCount,
    neutralCount,
    slots: built.slots,
    mislynchTextRo: built.mislynchTextRo,
    noteRo: built.noteRo,
    noKillNight1Active,
    isValid: !validationErrorRo,
    validationErrorRo,
  };
}

function shuffle<T>(items: T[], rng: RngFn): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickRandom<T>(items: T[], rng: RngFn): T {
  return items[Math.floor(rng() * items.length)];
}

/**
 * Resolves a list of RoleSlots into concrete RoleIds, enforcing:
 * - uniqueness on Unique roles
 * - zero Town duplicates for <= 13 players (to prevent simultaneous eyes-open confirmations)
 * - zero Mafia duplicates when <= 6 Mafia
 * - no useless Sheriff when the only Mafia is Godfather
 */
export function resolveSlotsToRoles(
  slots: RoleSlot[],
  playerCount: number,
  preset: GameSettings['preset'],
  rng: RngFn = Math.random,
): RoleId[] {
  const counts = new Map<RoleId, number>();
  const resolved = new Array<RoleId>(slots.length);

  const countOf = (r: RoleId) => counts.get(r) ?? 0;
  const inc = (r: RoleId) => counts.set(r, countOf(r) + 1);

  const allowSmallTownDuplicate = preset === 'ranked' && playerCount >= 14;
  let townDuplicatesUsed = 0;

  // Order indices: fixed first, narrow categories next, RT/RM last
  const order = slots
    .map((slot, index) => ({
      slot,
      index,
      priority:
        slot.kind === 'fixed'
          ? 0
          : slot.category === 'RT'
            ? 3
            : slot.category === 'RM'
              ? 2
              : 1,
    }))
    .sort((a, b) => a.priority - b.priority);

  // Track if single mafia is Godfather (to prevent Sheriff)
  const mafiaSlotsCount = slots.filter((s) => s.faction === 'mafia').length;
  const soloGodfather =
    mafiaSlotsCount === 1 && slots.some((s) => s.kind === 'fixed' && s.role === 'godfather');

  for (const { slot, index } of order) {
    if (slot.kind === 'fixed' && slot.role) {
      resolved[index] = slot.role;
      inc(slot.role);
      continue;
    }

    let pool = getEligibleRolesForSlot(slot);
    if (soloGodfather) {
      pool = pool.filter((r) => r !== 'sheriff');
    }

    // Prefer strictly unused roles first
    const unused = pool.filter((r) => countOf(r) === 0);

    // At 14-15 Ranked, RT has ~40% chance to pick 1 non-unique TI/escort duplicate for genuine claim space
    const dupCandidates = pool.filter((r) => {
      const def = ROLES[r];
      if (def.unique) return false;
      if (countOf(r) >= def.maxCount) return false;
      if (playerCount <= 11 && (r === 'doctor' || r === 'vigilante')) return false;
      return countOf(r) >= 1 && (def.category === 'TI' || r === 'escort');
    });

    if (
      slot.category === 'RT' &&
      allowSmallTownDuplicate &&
      townDuplicatesUsed === 0 &&
      dupCandidates.length > 0 &&
      playerCount <= 15 &&
      rng() < 0.45
    ) {
      const chosen = pickRandom(dupCandidates, rng);
      resolved[index] = chosen;
      inc(chosen);
      townDuplicatesUsed++;
      continue;
    }

    if (unused.length > 0) {
      const chosen = pickRandom(unused, rng);
      resolved[index] = chosen;
      inc(chosen);
      continue;
    }

    // Fallback: allow non-unique roles up to maxCount (for 15+ no-SK or 16..24)
    const underCap = pool.filter((r) => !ROLES[r].unique && countOf(r) < ROLES[r].maxCount);
    if (underCap.length > 0) {
      const chosen = pickRandom(underCap, rng);
      resolved[index] = chosen;
      inc(chosen);
      continue;
    }

    // Last resort (e.g., extreme custom counts): any non-unique in pool, else any in pool
    const nonUnique = pool.filter((r) => !ROLES[r].unique);
    const chosen = pickRandom(nonUnique.length > 0 ? nonUnique : pool, rng);
    resolved[index] = chosen;
    inc(chosen);
  }

  return resolved;
}

/**
 * Assigns concrete shuffled roles to players, initializes limited-use counters,
 * assigns sequential `#1` / `#2` labels for any duplicated non-Mafia night role,
 * and picks valid non-Mayor Town targets for Executioners.
 */
export function assignRolesToPlayers(
  players: PlayerState[],
  slots: RoleSlot[],
  settings: GameSettings,
  rng: RngFn = Math.random,
): void {
  const concreteRoles = resolveSlotsToRoles(slots, players.length, settings.preset, rng);
  const shuffledRoles = shuffle(concreteRoles, rng);

  // Count duplicates for instance numbering
  const roleTotals = new Map<RoleId, number>();
  for (const r of shuffledRoles) {
    roleTotals.set(r, (roleTotals.get(r) ?? 0) + 1);
  }
  const roleSeen = new Map<RoleId, number>();

  players.forEach((player, i) => {
    const role = shuffledRoles[i];
    const def = ROLES[role];
    const total = roleTotals.get(role) ?? 1;
    const seen = (roleSeen.get(role) ?? 0) + 1;
    roleSeen.set(role, seen);

    player.role = role;
    player.originalRole = role;
    player.instanceIndex = total > 1 && def.faction !== 'mafia' && def.hasNightPhase ? seen : undefined;
    player.alive = true;
    player.diedOn = undefined;
    player.causesOfDeathRo = [];
    player.ready = false;
    player.lastWill = `${player.name} — ${def.name}\n`;
    player.deathNote = player.keepDeathNote ? player.deathNote : '';
    player.selfUsesLeft = def.maxSelfUses ?? 0;
    player.usesLeft = def.maxUses ?? 0;
    player.mayorRevealed = false;
    player.blackmailedToday = false;
    player.guiltyVigilante = false;
    player.exeTargetId = undefined;
    player.exeWon = false;
    player.privateNotes = {};
    player.nightLog = [];
  });

  // Assign Executioner targets (Town, never Mayor if possible)
  const preferredTargets = players.filter(
    (p) => p.role && ROLES[p.role].faction === 'town' && p.role !== 'mayor',
  );
  const fallbackTargets = players.filter((p) => p.role && ROLES[p.role].faction === 'town');

  for (const player of players) {
    if (player.role === 'executioner') {
      const pool = preferredTargets.length > 0 ? preferredTargets : fallbackTargets;
      if (pool.length > 0) {
        player.exeTargetId = pickRandom(pool, rng).id;
      } else {
        // Custom game without Town: turn into Jester
        player.role = 'jester';
        player.originalRole = 'jester';
        player.lastWill = `${player.name} — Jester\n`;
      }
    }
  }

  // Ensure if Custom game has Mafia without any MK, promote one to Mafioso
  const hasMafia = players.some((p) => p.role && MAFIA_ROLES.includes(p.role as typeof MAFIA_ROLES[number]));
  const hasMK = players.some((p) => p.role === 'godfather' || p.role === 'mafioso');
  if (hasMafia && !hasMK) {
    const firstMafia = players.find((p) => p.role && ROLES[p.role].faction === 'mafia');
    if (firstMafia) {
      firstMafia.role = 'mafioso';
      firstMafia.originalRole = 'mafioso';
      firstMafia.lastWill = `${firstMafia.name} — Mafioso\n`;
    }
  }
}
