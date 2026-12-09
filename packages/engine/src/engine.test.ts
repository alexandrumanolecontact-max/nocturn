import { describe, expect, it } from 'vitest';
import {
  ALL_ROLES,
  DEFAULT_GAME_SETTINGS,
  FRAMER_FAKE_INVEST_GROUP_ID,
  INVEST_GROUPS,
  INVEST_GROUP_LIST,
  MAFIA_ROLES,
  ROLES,
  assignRolesToPlayers,
  buildClientView,
  buildNightSteps,
  checkLynchVictory,
  checkVictory,
  getBalanceSummary,
  promoteMafiaIfNeeded,
  resolveNight,
  type GameSettings,
  type GameState,
  type PlayerState,
  type RoleId,
} from './index.js';

function makeSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function makePlayer(id: string, name: string, role: RoleId): PlayerState {
  const def = ROLES[role];
  return {
    id,
    sessionToken: `tok-${id}`,
    name,
    color: '#c9a227',
    avatarId: 0,
    houseId: 0,
    connected: true,
    isHost: id === 'p1',
    ready: true,
    alive: true,
    causesOfDeathRo: [],
    role,
    originalRole: role,
    lastWill: `${name} will`,
    deathNote: '',
    keepDeathNote: false,
    selfUsesLeft: def.maxSelfUses ?? 0,
    usesLeft: def.maxUses ?? 0,
    mayorRevealed: false,
    blackmailedToday: false,
    guiltyVigilante: false,
    exeWon: false,
    privateNotes: {},
    nightLog: [],
  };
}

function makeState(
  players: PlayerState[],
  nightNumber = 2,
  settings: Partial<GameSettings> = {},
): GameState {
  const merged: GameSettings = { ...DEFAULT_GAME_SETTINGS, ...settings };
  const summary = getBalanceSummary(players.length, merged);
  return {
    roomCode: 'TEST',
    phase: 'night_step',
    dayNumber: nightNumber - 1,
    nightNumber,
    settings: merged,
    slots: summary.slots,
    players,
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
}

describe('Roles & Investigator Groups math', () => {
  it('has exactly 19 unique roles partitioned into 6 groups with exactly 1 Mafia per group', () => {
    expect(ALL_ROLES.length).toBe(19);
    expect(INVEST_GROUP_LIST.length).toBe(6);

    const seen = new Set<RoleId>();
    for (const group of INVEST_GROUP_LIST) {
      expect(group.roles.length).toBeGreaterThanOrEqual(3);
      expect(group.roles.length).toBeLessThanOrEqual(4);
      let mafiaInGroup = 0;
      for (const roleId of group.roles) {
        expect(seen.has(roleId)).toBe(false);
        seen.add(roleId);
        expect(ROLES[roleId].investGroupId).toBe(group.id);
        if (ROLES[roleId].faction === 'mafia') mafiaInGroup++;
      }
      expect(mafiaInGroup).toBe(1);
    }
    expect(seen.size).toBe(19);
  });
});

describe('Balancer (4 to 24 players)', () => {
  it('produces exact valid balanced slot counts with Villager for Classic and Ranked from 4 to 24 players', () => {
    const variantSets: Partial<GameSettings>[] = [
      {},
      { variantSixTwoMafia: true },
      { variantEightRelaxed: true },
      { variantTwelveSK: true },
      { variantFifteenNoSK: true },
    ];
    for (let n = 4; n <= 24; n++) {
      for (const preset of ['classic', 'ranked'] as const) {
        for (const variant of variantSets) {
          const settings: GameSettings = { ...DEFAULT_GAME_SETTINGS, preset, ...variant };
          const summary = getBalanceSummary(n, settings);
          expect(summary.isValid).toBe(true);
          expect(summary.slots.length).toBe(n);
          expect(summary.townCount + summary.mafiaCount + summary.neutralCount).toBe(n);
          expect(summary.mafiaCount).toBeGreaterThanOrEqual(1);
          expect(summary.townCount).toBeGreaterThanOrEqual(3);

          const villagerSlots = summary.slots.filter((s) => s.role === 'villager').length;
          expect(villagerSlots).toBeGreaterThanOrEqual(1);
          expect(villagerSlots).toBeLessThanOrEqual(3);
        }
      }
    }
  });

  it('gives Godfather and Consigliere valid Town Investigator cover in every Classic list with Investigator', () => {
    const variantSets: Partial<GameSettings>[] = [
      {},
      { variantSixTwoMafia: true },
      { variantEightRelaxed: true },
      { variantTwelveSK: true },
      { variantFifteenNoSK: true },
    ];
    for (let n = 4; n <= 24; n++) {
      for (const variant of variantSets) {
        const settings: GameSettings = { ...DEFAULT_GAME_SETTINGS, preset: 'classic', ...variant };
        const roles = getBalanceSummary(n, settings).slots.map((s) => s.role!);
        if (!roles.includes('investigator')) continue;
        for (const mafiaRole of ['godfather', 'consigliere'] as const) {
          if (!roles.includes(mafiaRole)) continue;
          const groupRoles = INVEST_GROUPS[ROLES[mafiaRole].investGroupId].roles;
          const hasTownCover = roles.some(
            (r) =>
              r !== 'investigator' &&
              ROLES[r].faction === 'town' &&
              groupRoles.includes(r),
          );
          expect(hasTownCover, `n=${n} missing cover for ${mafiaRole}`).toBe(true);
        }
      }
    }
  });

  it('never generates Sheriff when Godfather is the solo Mafia (5 and 6 players)', () => {
    for (const n of [5, 6]) {
      for (const preset of ['classic', 'ranked'] as const) {
        const settings: GameSettings = { ...DEFAULT_GAME_SETTINGS, preset };
        const summary = getBalanceSummary(n, settings);
        for (let seed = 1; seed <= 30; seed++) {
          const players = Array.from({ length: n }, (_, i) =>
            makePlayer(`p${i + 1}`, `Jucător ${i + 1}`, 'doctor'),
          );
          assignRolesToPlayers(players, summary.slots, settings, makeSeededRng(seed));
          const mafia = players.filter((p) => MAFIA_ROLES.includes(p.role as never));
          if (mafia.length === 1 && mafia[0].role === 'godfather') {
            expect(players.some((p) => p.role === 'sheriff')).toBe(false);
          }
        }
      }
    }
  });

  it('guarantees zero active night-waking Town duplicates for <= 13 players so players never open eyes together', () => {
    for (let n = 4; n <= 13; n++) {
      for (const preset of ['classic', 'ranked'] as const) {
        const settings: GameSettings = { ...DEFAULT_GAME_SETTINGS, preset };
        const summary = getBalanceSummary(n, settings);
        for (let seed = 1; seed <= 25; seed++) {
          const players = Array.from({ length: n }, (_, i) =>
            makePlayer(`p${i + 1}`, `P${i + 1}`, 'doctor'),
          );
          assignRolesToPlayers(players, summary.slots, settings, makeSeededRng(seed));
          const activeTownRoles = players
            .filter((p) => p.role && ROLES[p.role].faction === 'town' && ROLES[p.role].hasNightPhase)
            .map((p) => p.role!);
          expect(new Set(activeTownRoles).size).toBe(activeTownRoles.length);
        }
      }
    }
  });

  it('assigns Executioner a Town target that is never Mayor', () => {
    const settings: GameSettings = { ...DEFAULT_GAME_SETTINGS, preset: 'ranked' };
    const summary = getBalanceSummary(12, settings);
    for (let seed = 1; seed <= 60; seed++) {
      const players = Array.from({ length: 12 }, (_, i) =>
        makePlayer(`p${i + 1}`, `P${i + 1}`, 'doctor'),
      );
      assignRolesToPlayers(players, summary.slots, settings, makeSeededRng(seed));
      for (const p of players) {
        if (p.role === 'executioner') {
          const target = players.find((t) => t.id === p.exeTargetId);
          expect(target).toBeDefined();
          expect(ROLES[target!.role!].faction).toBe('town');
          expect(target!.role).not.toBe('mayor');
        }
      }
    }
  });

  it('numbers duplicate non-Mafia night roles sequentially (#1, #2) without numbering passive Villagers', () => {
    const settings: GameSettings = {
      ...DEFAULT_GAME_SETTINGS,
      preset: 'classic',
    };
    const summary = getBalanceSummary(20, settings);
    const players = Array.from({ length: 20 }, (_, i) =>
      makePlayer(`p${i + 1}`, `P${i + 1}`, 'doctor'),
    );
    assignRolesToPlayers(players, summary.slots, settings, makeSeededRng(7));
    const invests = players.filter((p) => p.role === 'investigator');
    expect(invests.length).toBe(2);
    expect(invests.map((p) => p.instanceIndex).sort()).toEqual([1, 2]);

    const villagers = players.filter((p) => p.role === 'villager');
    expect(villagers.length).toBe(2);
    expect(villagers.every((p) => p.instanceIndex === undefined)).toBe(true);

    const state = makeState(players, 2, settings);
    const steps = buildNightSteps(state);
    const invSteps = steps.filter((s) => s.key === 'investigator');
    expect(invSteps.length).toBe(2);
    expect(invSteps.map((s) => s.instanceIndex)).toEqual([1, 2]);
    expect(steps.some((s) => s.key === 'villager')).toBe(false);
  });

  it('keeps Villager strictly passive (never woken at night, innocent to Sheriff, loses 1v1 stalemate)', () => {
    const vil = makePlayer('p1', 'Ion', 'villager');
    const sheriff = makePlayer('p2', 'Sher', 'sheriff');
    const inv = makePlayer('p3', 'Inv', 'investigator');
    const gf = makePlayer('p4', 'GF', 'godfather');
    const rankedState = makeState([vil, sheriff, inv, gf], 2, { preset: 'ranked' });
    expect(ROLES.villager.hasNightPhase).toBe(false);
    expect(ROLES.villager.wakeGroup).toBeNull();
    expect(buildNightSteps(rankedState).some((s) => s.key === 'villager')).toBe(false);

    resolveNight(
      rankedState,
      {
        p2: { actorId: 'p2', targetId: 'p1' },
        p3: { actorId: 'p3', targetId: 'p1' },
      },
      true,
    );
    expect(sheriff.nightLog[0].bodyRo).toContain('Innocent');
    expect(inv.nightLog[0].bodyRo).toContain('Villager');
    expect(checkVictory(makeState([gf, vil], 4))?.winner).toBe('mafia');
  });
});

describe('Night Resolution Priority & Interactions', () => {
  it('Doctor self-heals once, saves target from Mafia, and cannot heal revealed Mayor', () => {
    const doc = makePlayer('p1', 'Ana', 'doctor');
    const mayor = makePlayer('p2', 'Barbu', 'mayor');
    mayor.mayorRevealed = true;
    const inv = makePlayer('p3', 'Călin', 'investigator');
    const gf = makePlayer('p4', 'Dan', 'godfather');
    const state = makeState([doc, mayor, inv, gf], 2);

    // N2: Doctor self-heals against GF attack
    const res1 = resolveNight(
      state,
      {
        p1: { actorId: 'p1', targetId: 'p1' },
        p4: { actorId: 'p4', targetId: 'p1' },
      },
      false,
    );
    expect(res1.deaths.length).toBe(0);
    expect(doc.alive).toBe(true);
    expect(doc.selfUsesLeft).toBe(0);

    // N3: Doctor cannot self-heal a second time!
    state.nightNumber = 3;
    const res2 = resolveNight(
      state,
      {
        p1: { actorId: 'p1', targetId: 'p1' },
        p4: { actorId: 'p4', targetId: 'p1' },
      },
      false,
    );
    expect(res2.deadPlayerIds).toEqual(['p1']);

    // Check revealed Mayor cannot be healed
    const doc2 = makePlayer('d1', 'Doc', 'doctor');
    const m2 = makePlayer('m1', 'Mayor', 'mayor');
    m2.mayorRevealed = true;
    const gf2 = makePlayer('g1', 'GF', 'godfather');
    const s2 = makeState([doc2, m2, gf2, makePlayer('x', 'X', 'escort')], 2);
    const res3 = resolveNight(
      s2,
      {
        d1: { actorId: 'd1', targetId: 'm1' },
        g1: { actorId: 'g1', targetId: 'm1' },
      },
      false,
    );
    expect(res3.deadPlayerIds).toEqual(['m1']);
  });

  it('Bodyguard intercepts Mafia attack, kills Godfather (Powerful vs Basic), and survives if healed by Doctor', () => {
    const doc = makePlayer('p1', 'Doc', 'doctor');
    const bg = makePlayer('p2', 'BG', 'bodyguard');
    const target = makePlayer('p3', 'Inv', 'investigator');
    const gf = makePlayer('p4', 'GF', 'godfather');
    const state = makeState([doc, bg, target, gf], 2);

    const res = resolveNight(
      state,
      {
        p1: { actorId: 'p1', targetId: 'p2' }, // Doctor heals BG!
        p2: { actorId: 'p2', targetId: 'p3' }, // BG guards Inv
        p4: { actorId: 'p4', targetId: 'p3' }, // GF attacks Inv
      },
      false,
    );
    expect(res.deadPlayerIds).toEqual(['p4']);
    expect(bg.alive).toBe(true);
    expect(target.alive).toBe(true);
  });

  it('Framer fools Sheriff & Investigator (Group 5), but Consigliere still sees exact role', () => {
    const doc = makePlayer('p1', 'Doc', 'doctor');
    const sheriff = makePlayer('p2', 'Sher', 'sheriff');
    const inv = makePlayer('p3', 'Inv', 'investigator');
    const framer = makePlayer('p4', 'Frm', 'framer');
    const consig = makePlayer('p5', 'Con', 'consigliere');
    const state = makeState([doc, sheriff, inv, framer, consig], 2);

    resolveNight(
      state,
      {
        p4: { actorId: 'p4', targetId: 'p1' },
        p2: { actorId: 'p2', targetId: 'p1' },
        p3: { actorId: 'p3', targetId: 'p1' },
        p5: { actorId: 'p5', targetId: 'p1' },
      },
      false,
    );

    expect(sheriff.nightLog[0].bodyRo).toContain('SUSPECT');
    expect(inv.nightLog[0].bodyRo).toContain(INVEST_GROUPS[FRAMER_FAKE_INVEST_GROUP_ID].label);
    expect(consig.nightLog[0].bodyRo).toContain('Doctor');
  });

  it('Sheriff sees Godfather & Jester as Innocent, Blackmailer & SK as Suspicious', () => {
    const sh1 = makePlayer('p1', 'S1', 'sheriff');
    const gf = makePlayer('p2', 'GF', 'godfather');
    const jest = makePlayer('p3', 'Jest', 'jester');
    const bm = makePlayer('p4', 'BM', 'blackmailer');
    const sk = makePlayer('p5', 'SK', 'serial_killer');
    const state = makeState([sh1, gf, jest, bm, sk], 2);

    resolveNight(state, { p1: { actorId: 'p1', targetId: 'p2' } }, true);
    expect(sh1.nightLog.at(-1)!.bodyRo).toContain('Innocent');

    resolveNight(state, { p1: { actorId: 'p1', targetId: 'p3' } }, true);
    expect(sh1.nightLog.at(-1)!.bodyRo).toContain('Innocent');

    resolveNight(state, { p1: { actorId: 'p1', targetId: 'p4' } }, true);
    expect(sh1.nightLog.at(-1)!.bodyRo).toContain('SUSPECT');

    resolveNight(state, { p1: { actorId: 'p1', targetId: 'p5' } }, true);
    expect(sh1.nightLog.at(-1)!.bodyRo).toContain('SUSPECT');
  });

  it('Vigilante cannot shoot N1, dies of Unstoppable Guilt next night after shooting Town (even if healed)', () => {
    const vig = makePlayer('p1', 'Vig', 'vigilante');
    const inv = makePlayer('p2', 'Inv', 'investigator');
    const doc = makePlayer('p3', 'Doc', 'doctor');
    const gf = makePlayer('p4', 'GF', 'godfather');
    const state = makeState([vig, inv, doc, gf], 1);

    // Night 1 blocked
    const n1 = resolveNight(state, { p1: { actorId: 'p1', targetId: 'p2' } }, true);
    expect(n1.deadPlayerIds).toEqual([]);
    expect(vig.usesLeft).toBe(3);

    // Night 2 shoots Town
    state.nightNumber = 2;
    const n2 = resolveNight(state, { p1: { actorId: 'p1', targetId: 'p2' } }, false);
    expect(n2.deadPlayerIds).toEqual(['p2']);
    expect(vig.usesLeft).toBe(2);
    expect(vig.guiltyVigilante).toBe(true);

    // Night 3 dies of guilt even though Doctor heals!
    state.nightNumber = 3;
    const n3 = resolveNight(
      state,
      { p3: { actorId: 'p3', targetId: 'p1' } },
      false,
    );
    expect(n3.deadPlayerIds).toEqual(['p1']);
  });

  it('Blocking Godfather does NOT stop Mafioso; blocking Mafioso stops attack; Lookout sees Mafioso', () => {
    const esc = makePlayer('p1', 'Esc', 'escort');
    const lo = makePlayer('p2', 'LO', 'lookout');
    const inv = makePlayer('p3', 'Inv', 'investigator');
    const gf = makePlayer('p4', 'GF', 'godfather');
    const maf = makePlayer('p5', 'Maf', 'mafioso');
    const state = makeState([esc, lo, inv, gf, maf], 2);

    const res = resolveNight(
      state,
      {
        p1: { actorId: 'p1', targetId: 'p4' }, // block GF
        p2: { actorId: 'p2', targetId: 'p3' }, // watch Inv
        p4: { actorId: 'p4', targetId: 'p3' }, // GF orders Inv
      },
      false,
    );
    expect(res.deadPlayerIds).toEqual(['p3']);
    expect(lo.nightLog[0].bodyRo).toContain('Maf');
    expect(lo.nightLog[0].bodyRo).not.toContain('GF');
  });

  it('Veteran on alert is roleblock-immune and kills all visitors; Escort blocking SK dies to SK', () => {
    const vet = makePlayer('p1', 'Vet', 'veteran');
    const esc = makePlayer('p2', 'Esc', 'escort');
    const sk = makePlayer('p3', 'SK', 'serial_killer');
    const consort = makePlayer('p4', 'Con', 'consort');
    const inv = makePlayer('p5', 'Inv', 'investigator');
    const state = makeState([vet, esc, sk, consort, inv], 2);

    const res = resolveNight(
      state,
      {
        p1: { actorId: 'p1', targetId: null, selfAlert: true },
        p2: { actorId: 'p2', targetId: 'p1' }, // visits alerted Vet -> dies
        p4: { actorId: 'p4', targetId: 'p3' }, // blocks SK -> stabbed by SK!
        p3: { actorId: 'p3', targetId: 'p5' }, // SK redirected off Inv
      },
      false,
    );
    expect(res.deadPlayerIds.sort()).toEqual(['p2', 'p4']);
    expect(inv.alive).toBe(true);
    expect(vet.alive).toBe(true);
  });

  it('promotes Mafioso -> Godfather and MS -> Mafioso, and converts Executioner -> Jester on night death', () => {
    const gf = makePlayer('p1', 'GF', 'godfather');
    const maf = makePlayer('p2', 'Maf', 'mafioso');
    const bm = makePlayer('p3', 'BM', 'blackmailer');
    const exe = makePlayer('p4', 'Exe', 'executioner');
    const target = makePlayer('p5', 'Doc', 'doctor');
    exe.exeTargetId = 'p5';
    const state = makeState([gf, maf, bm, exe, target], 2);

    // GF dies -> Mafioso becomes GF
    gf.alive = false;
    promoteMafiaIfNeeded(state, 2);
    expect(maf.role).toBe('godfather');

    // New GF dies -> BM becomes Mafioso
    maf.alive = false;
    promoteMafiaIfNeeded(state, 2);
    expect(bm.role).toBe('mafioso');

    // Exe's target dies at night -> Exe turns into Jester
    const res = resolveNight(state, { p3: { actorId: 'p3', targetId: 'p5' } }, false);
    expect(res.deadPlayerIds).toEqual(['p5']);
    expect(exe.role).toBe('jester');
  });
});

describe('Victory, Jester Solo-Win & Anti-Cheat View', () => {
  it('Jester wins SOLO and stops game ONLY on day lynch, NOT on night kill', () => {
    const jest = makePlayer('p1', 'Jest', 'jester');
    const doc = makePlayer('p2', 'Doc', 'doctor');
    const inv = makePlayer('p3', 'Inv', 'investigator');
    const gf = makePlayer('p4', 'GF', 'godfather');
    const state = makeState([jest, doc, inv, gf], 2);

    // Night kill does NOT let Jester win
    resolveNight(state, { p4: { actorId: 'p4', targetId: 'p1' } }, false);
    expect(jest.alive).toBe(false);
    expect(checkVictory(state)).toBeNull();

    // Day lynch DOES give Jester instant solo win
    jest.alive = false;
    const lynch = checkLynchVictory(state, jest);
    expect(lynch.winResult?.winner).toBe('jester');
    expect(lynch.winResult?.winningPlayerIds).toEqual(['p1']);
  });

  it('resolves 1v1 stalemates accurately (SK > GF, GF > Vig, Mayor keeps playing)', () => {
    const gf = makePlayer('p1', 'GF', 'godfather');
    const sk = makePlayer('p2', 'SK', 'serial_killer');
    expect(checkVictory(makeState([gf, sk], 4))?.winner).toBe('serial_killer');

    const vig = makePlayer('p3', 'Vig', 'vigilante');
    expect(checkVictory(makeState([gf, vig], 4))?.winner).toBe('mafia');

    const maf = makePlayer('p4', 'Maf', 'mafioso');
    expect(checkVictory(makeState([maf, vig], 4))).toBeNull(); // Can mutually kill

    const mayor = makePlayer('p5', 'Mayor', 'mayor');
    expect(checkVictory(makeState([gf, mayor], 4))).toBeNull(); // Mayor can reveal 3x vote!
  });

  it('buildClientView never leaks living roles, wills, or Mafia teammates to Town', () => {
    const doc = makePlayer('p1', 'Doc', 'doctor');
    const gf = makePlayer('p2', 'GF', 'godfather');
    const bm = makePlayer('p3', 'BM', 'blackmailer');
    gf.lastWill = 'SECRET MAFIA WILL';
    const state = makeState([doc, gf, bm, makePlayer('p4', 'Inv', 'investigator')], 2);
    state.phase = 'day_discussion';

    const docView = buildClientView(state, 'p1');
    expect(docView.me.mafiaTeam).toEqual([]);
    expect(docView.players.find((p) => p.id === 'p2')?.revealedRole).toBeNull();
    expect(docView.players.find((p) => p.id === 'p2')?.revealedLastWill).toBeNull();

    const gfView = buildClientView(state, 'p2');
    expect(gfView.me.mafiaTeam.map((m) => m.playerId).sort()).toEqual(['p2', 'p3']);
  });

  it('Ranked builds phantom night steps so absent RT roles are never leaked', () => {
    const players = [
      makePlayer('p1', 'P1', 'doctor'),
      makePlayer('p2', 'P2', 'investigator'),
      makePlayer('p3', 'P3', 'sheriff'),
      makePlayer('p4', 'P4', 'vigilante'),
      makePlayer('p5', 'P5', 'villager'),
      makePlayer('p6', 'P6', 'godfather'),
      makePlayer('p7', 'P7', 'blackmailer'),
    ];
    const state = makeState(players, 2, { preset: 'ranked' });
    const steps = buildNightSteps(state);
    // Bodyguard & Lookout are absent, yet eligible in TP/TI/RT slots -> must be phantom!
    const bgStep = steps.find((s) => s.key === 'bodyguard');
    const loStep = steps.find((s) => s.key === 'lookout');
    expect(bgStep?.isPhantom).toBe(true);
    expect(loStep?.isPhantom).toBe(true);
    // Veteran is excluded at 7 players and Villager is passive -> neither may be woken!
    expect(steps.find((s) => s.key === 'veteran')).toBeUndefined();
    expect(steps.find((s) => s.key === 'villager')).toBeUndefined();
  });
});
