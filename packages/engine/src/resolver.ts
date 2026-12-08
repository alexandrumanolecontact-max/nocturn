import {
  FRAMER_FAKE_INVEST_GROUP_ID,
  INVEST_GROUPS,
  ROLES,
  isMafiaRole,
  isRoleblockRole,
  isTownRole,
} from './roles.js';
import type {
  AttackPower,
  DeathAnnouncement,
  GameState,
  NightAction,
  PlayerState,
  PrivateNightMessage,
  RngFn,
  TimelineEntry,
} from './types.js';

interface PendingAttack {
  attackerId: string | null;
  targetId: string;
  power: AttackPower;
  causeLabelRo: string;
  interceptableByBG: boolean;
  deathNote?: { fromLabelRo: string; text: string };
  isVigilanteShot?: boolean;
  isMafiaAttack?: boolean;
  isVeteranAmbush?: boolean;
}

function pushMsg(player: PlayerState, msg: PrivateNightMessage): void {
  player.nightLog.push(msg);
}

/**
 * Promotes Mafioso -> Godfather if GF died, or a random alive MS/MD -> Mafioso
 * if no Mafia Killing role remains alive. Call both after night deaths and after day lynch!
 */
export function promoteMafiaIfNeeded(
  state: GameState,
  nightNumber: number,
  rng: RngFn = Math.random,
): string[] {
  const events: string[] = [];
  const aliveMafia = state.players.filter((p) => p.alive && isMafiaRole(p.role));
  if (aliveMafia.length === 0) return events;

  const hasGF = aliveMafia.some((p) => p.role === 'godfather');
  const mafioso = aliveMafia.find((p) => p.role === 'mafioso');

  if (!hasGF && mafioso) {
    mafioso.role = 'godfather';
    pushMsg(mafioso, {
      night: nightNumber,
      kind: 'promotion',
      titleRo: 'Promovare: ești noul Godfather!',
      bodyRo:
        'Godfather-ul a murit. Ai preluat conducerea Mafiei (ai acum Basic Defense și apari Innocent la Sheriff).',
    });
    events.push(`${mafioso.name} a fost promovat din Mafioso în Godfather.`);
    return events;
  }

  if (!hasGF && !mafioso) {
    const candidates = aliveMafia.filter(
      (p) => p.role !== 'godfather' && p.role !== 'mafioso',
    );
    if (candidates.length > 0) {
      const chosen = candidates[Math.floor(rng() * candidates.length)];
      const prevName = ROLES[chosen.role!].name;
      chosen.role = 'mafioso';
      pushMsg(chosen, {
        night: nightNumber,
        kind: 'promotion',
        titleRo: 'Promovare: ai devenit Mafioso!',
        bodyRo:
          'Nu mai există niciun killer în Mafie. De acum înainte tu execuți atacurile de noapte.',
      });
      events.push(`${chosen.name} (${prevName}) a fost promovat la Mafioso.`);
    }
  }

  return events;
}

/**
 * Converts any alive Executioner whose target died (without being lynched) into a Jester.
 */
export function convertExecutionersIfTargetDied(
  state: GameState,
  deadPlayerIds: string[],
  nightNumber: number,
): string[] {
  const events: string[] = [];
  if (deadPlayerIds.length === 0) return events;
  const deadSet = new Set(deadPlayerIds);

  for (const player of state.players) {
    if (
      player.alive &&
      player.role === 'executioner' &&
      !player.exeWon &&
      player.exeTargetId &&
      deadSet.has(player.exeTargetId)
    ) {
      player.role = 'jester';
      player.exeTargetId = undefined;
      pushMsg(player, {
        night: nightNumber,
        kind: 'promotion',
        titleRo: 'Ai devenit Jester!',
        bodyRo:
          'Ținta ta a murit înainte să fie linșată. Acum câștigi SOLO dacă ești votat afară ziua!',
      });
      events.push(`${player.name} (Executioner) a devenit Jester.`);
    }
  }

  return events;
}

export interface NightResolutionOutput {
  deaths: DeathAnnouncement[];
  timelineEntry: TimelineEntry;
  deadPlayerIds: string[];
}

/**
 * Resolves all submitted night actions strictly following the 7-stage Town of Salem priority order.
 */
export function resolveNight(
  state: GameState,
  actions: Record<string, NightAction>,
  noKillTonight: boolean,
  rng: RngFn = Math.random,
): NightResolutionOutput {
  const night = state.nightNumber;
  const byId = new Map<string, PlayerState>();
  for (const p of state.players) byId.set(p.id, p);

  const alivePlayers = state.players.filter((p) => p.alive && p.role !== null);
  const timelineEvents: string[] = [];

  // Reset daily blackmail flags before applying tonight's
  for (const p of state.players) {
    p.blackmailedToday = false;
  }

  // Track physical visits (targetId -> Set<visitorId>), excluding self-visits
  const visitors = new Map<string, Set<string>>();
  const addVisitor = (targetId: string, visitorId: string) => {
    if (targetId === visitorId) return;
    let set = visitors.get(targetId);
    if (!set) {
      set = new Set();
      visitors.set(targetId, set);
    }
    set.add(visitorId);
  };

  const getAliveTarget = (id: string | null | undefined): PlayerState | null => {
    if (!id) return null;
    const p = byId.get(id);
    return p && p.alive ? p : null;
  };

  // ── 1. Veteran Alerts ────────────────────────────────────────────────────────
  const alertedVeterans = new Set<string>();
  for (const p of alivePlayers) {
    if (p.role === 'veteran') {
      const act = actions[p.id];
      if (act?.selfAlert && p.usesLeft > 0) {
        p.usesLeft -= 1;
        alertedVeterans.add(p.id);
        timelineEvents.push(`${p.name} (Veteran) a stat în alertă (${p.usesLeft} rămase).`);
      }
    }
  }

  // ── 2. Roleblocks (Escort / Consort) ─────────────────────────────────────────
  const blockedIds = new Set<string>();
  const skCounterTargets = new Map<string, string[]>(); // skId -> blockerIds[]

  for (const p of alivePlayers) {
    if (!isRoleblockRole(p.role)) continue;
    const target = getAliveTarget(actions[p.id]?.targetId);
    if (!target || target.id === p.id) continue;

    addVisitor(target.id, p.id);

    if (alertedVeterans.has(target.id)) {
      // Veteran is immune to roleblock while alerted (and shoots the blocker in Step 6!)
      timelineEvents.push(`${p.name} (${ROLES[p.role!].name}) a vizitat Veteranul în alertă ${target.name}.`);
      continue;
    }

    if (target.role === 'serial_killer') {
      blockedIds.add(target.id);
      const list = skCounterTargets.get(target.id) ?? [];
      list.push(p.id);
      skCounterTargets.set(target.id, list);
      timelineEvents.push(`${p.name} (${ROLES[p.role!].name}) a blocat Serial Killer-ul ${target.name}!`);
      continue;
    }

    blockedIds.add(target.id);
    pushMsg(target, {
      night,
      kind: 'warning',
      titleRo: 'Ai fost blocat!',
      bodyRo: 'Cineva te-a distras azi-noapte — abilitatea ta nu a avut efect.',
      quickTag: `N${night}: blocat (RB)`,
    });
    timelineEvents.push(`${p.name} (${ROLES[p.role!].name}) l-a blocat pe ${target.name}.`);
  }

  // ── 3. Resolve Mafia collective attack target & physical visitor ─────────────
  const aliveGF = alivePlayers.find((p) => p.role === 'godfather') ?? null;
  const aliveMafioso = alivePlayers.find((p) => p.role === 'mafioso') ?? null;
  const pendingAttacks: PendingAttack[] = [];
  const playersWhoKilled = new Set<string>();

  if (!noKillTonight && (aliveGF || aliveMafioso)) {
    const gfTarget = aliveGF ? getAliveTarget(actions[aliveGF.id]?.targetId) : null;
    const mafTarget = aliveMafioso ? getAliveTarget(actions[aliveMafioso.id]?.targetId) : null;

    const validGfTarget = gfTarget && !isMafiaRole(gfTarget.role) ? gfTarget : null;
    const validMafTarget = mafTarget && !isMafiaRole(mafTarget.role) ? mafTarget : null;

    if (aliveMafioso) {
      // Mafioso is the physical attacker. Blocking GF does NOT stop Mafioso!
      if (!blockedIds.has(aliveMafioso.id)) {
        const chosenTarget =
          aliveGF && !blockedIds.has(aliveGF.id)
            ? (validGfTarget ?? validMafTarget)
            : (validMafTarget ?? validGfTarget);

        if (chosenTarget) {
          addVisitor(chosenTarget.id, aliveMafioso.id);
          const rawNote =
            (aliveGF?.deathNote.trim() || aliveMafioso.deathNote.trim()) ?? '';
          pendingAttacks.push({
            attackerId: aliveMafioso.id,
            targetId: chosenTarget.id,
            power: 1,
            causeLabelRo: 'Ucis de Mafie',
            interceptableByBG: true,
            isMafiaAttack: true,
            deathNote: rawNote ? { fromLabelRo: 'Death Note (Mafia)', text: rawNote } : undefined,
          });
          timelineEvents.push(
            `Mafia (${aliveMafioso.name}) l-a atacat pe ${chosenTarget.name}.`,
          );
        }
      } else {
        timelineEvents.push(`Atacul Mafiei a fost oprit — ${aliveMafioso.name} (Mafioso) a fost blocat.`);
      }
    } else if (aliveGF) {
      if (!blockedIds.has(aliveGF.id) && validGfTarget) {
        addVisitor(validGfTarget.id, aliveGF.id);
        const rawNote = aliveGF.deathNote.trim();
        pendingAttacks.push({
          attackerId: aliveGF.id,
          targetId: validGfTarget.id,
          power: 1,
          causeLabelRo: 'Ucis de Mafie',
          interceptableByBG: true,
          isMafiaAttack: true,
          deathNote: rawNote ? { fromLabelRo: 'Death Note (Mafia)', text: rawNote } : undefined,
        });
        timelineEvents.push(
          `Mafia (${aliveGF.name}) l-a atacat pe ${validGfTarget.name}.`,
        );
      } else if (blockedIds.has(aliveGF.id)) {
        timelineEvents.push(`Atacul Mafiei a fost oprit — ${aliveGF.name} (Godfather) a fost blocat.`);
      }
    }
  }

  // ── 4. Support / Deception (Blackmailer, Framer) ─────────────────────────────
  const blackmailedIds = new Set<string>();
  const framedIds = new Set<string>();

  for (const p of alivePlayers) {
    if (blockedIds.has(p.id)) continue;

    if (p.role === 'blackmailer') {
      const target = getAliveTarget(actions[p.id]?.targetId);
      if (target && !isMafiaRole(target.role)) {
        addVisitor(target.id, p.id);
        blackmailedIds.add(target.id);
        timelineEvents.push(`${p.name} (Blackmailer) l-a șantajat pe ${target.name}.`);
      }
    } else if (p.role === 'framer') {
      const target = getAliveTarget(actions[p.id]?.targetId);
      if (target && !isMafiaRole(target.role)) {
        addVisitor(target.id, p.id);
        framedIds.add(target.id);
        timelineEvents.push(`${p.name} (Framer) l-a încadrat pe ${target.name}.`);
      }
    }
  }

  // ── 5. Protection (Doctor, Bodyguard) ────────────────────────────────────────
  const healedBy = new Map<string, string[]>(); // targetId -> doctorIds[]
  const guardedBy = new Map<string, string[]>(); // targetId -> bodyguardIds[]
  const bgVested = new Set<string>();

  for (const p of alivePlayers) {
    if (blockedIds.has(p.id)) continue;

    if (p.role === 'doctor') {
      const target = getAliveTarget(actions[p.id]?.targetId);
      if (!target) continue;
      if (target.id === p.id) {
        if (p.selfUsesLeft <= 0) continue;
        p.selfUsesLeft -= 1;
        const list = healedBy.get(p.id) ?? [];
        list.push(p.id);
        healedBy.set(p.id, list);
        timelineEvents.push(`${p.name} (Doctor) s-a auto-vindecat.`);
      } else {
        if (target.role === 'mayor' && target.mayorRevealed) {
          pushMsg(p, {
            night,
            kind: 'warning',
            titleRo: 'Nu poți vindeca Primarul',
            bodyRo: `${target.name} s-a dezvăluit ca Mayor — Doctorul nu îl mai poate vindeca.`,
          });
          continue;
        }
        addVisitor(target.id, p.id);
        const list = healedBy.get(target.id) ?? [];
        list.push(p.id);
        healedBy.set(target.id, list);
        timelineEvents.push(`${p.name} (Doctor) l-a îngrijit pe ${target.name}.`);
      }
    } else if (p.role === 'bodyguard') {
      const target = getAliveTarget(actions[p.id]?.targetId);
      if (!target) continue;
      if (target.id === p.id) {
        if (p.selfUsesLeft <= 0) continue;
        p.selfUsesLeft -= 1;
        bgVested.add(p.id);
        timelineEvents.push(`${p.name} (Bodyguard) a purtat vesta antiglonț.`);
      } else {
        addVisitor(target.id, p.id);
        const list = guardedBy.get(target.id) ?? [];
        list.push(p.id);
        guardedBy.set(target.id, list);
        timelineEvents.push(`${p.name} (Bodyguard) l-a păzit pe ${target.name}.`);
      }
    }
  }

  // ── 6. Vigilante & Serial Killer attacks + Guilt ─────────────────────────────
  for (const p of alivePlayers) {
    if (p.role === 'vigilante') {
      if (p.guiltyVigilante) {
        pendingAttacks.push({
          attackerId: p.id,
          targetId: p.id,
          power: 3,
          causeLabelRo: 'S-a sinucis din vinovăție',
          interceptableByBG: false,
        });
        timelineEvents.push(`${p.name} (Vigilante) a cedat vinovăției.`);
        continue;
      }
      if (night === 1 || p.usesLeft <= 0 || blockedIds.has(p.id)) continue;
      const target = getAliveTarget(actions[p.id]?.targetId);
      if (!target || target.id === p.id) continue;
      p.usesLeft -= 1;
      addVisitor(target.id, p.id);
      const rawNote = p.deathNote.trim();
      pendingAttacks.push({
        attackerId: p.id,
        targetId: target.id,
        power: 1,
        causeLabelRo: 'Împușcat de Vigilante',
        interceptableByBG: true,
        isVigilanteShot: true,
        deathNote: rawNote ? { fromLabelRo: 'Death Note (Vigilante)', text: rawNote } : undefined,
      });
      timelineEvents.push(`${p.name} (Vigilante) a tras în ${target.name}.`);
    } else if (p.role === 'serial_killer') {
      if (noKillTonight) continue;
      const blockers = skCounterTargets.get(p.id);
      const rawNote = p.deathNote.trim();
      if (blockers && blockers.length > 0) {
        for (const blockerId of blockers) {
          const blocker = byId.get(blockerId);
          if (!blocker || !blocker.alive) continue;
          pendingAttacks.push({
            attackerId: p.id,
            targetId: blockerId,
            power: 1,
            causeLabelRo: 'Ucis de Serial Killer după ce l-a blocat',
            interceptableByBG: false,
            deathNote: rawNote
              ? { fromLabelRo: 'Death Note (Serial Killer)', text: rawNote }
              : undefined,
          });
          timelineEvents.push(
            `${p.name} (Serial Killer) l-a înjunghiat pe ${blocker.name} (roleblock counter!).`,
          );
        }
      } else if (!blockedIds.has(p.id)) {
        const target = getAliveTarget(actions[p.id]?.targetId);
        if (target && target.id !== p.id) {
          addVisitor(target.id, p.id);
          pendingAttacks.push({
            attackerId: p.id,
            targetId: target.id,
            power: 1,
            causeLabelRo: 'Înjunghiat de Serial Killer',
            interceptableByBG: true,
            deathNote: rawNote
              ? { fromLabelRo: 'Death Note (Serial Killer)', text: rawNote }
              : undefined,
          });
          timelineEvents.push(`${p.name} (Serial Killer) l-a atacat pe ${target.name}.`);
        }
      }
    }
  }

  // Register investigator visits BEFORE Lookout reads them and BEFORE Veteran ambushes
  for (const p of alivePlayers) {
    if (blockedIds.has(p.id)) continue;
    if (
      p.role === 'sheriff' ||
      p.role === 'investigator' ||
      p.role === 'consigliere' ||
      p.role === 'lookout'
    ) {
      const target = getAliveTarget(actions[p.id]?.targetId);
      if (target && target.id !== p.id) {
        addVisitor(target.id, p.id);
      }
    }
  }

  // ── 7. Resolve Investigations ────────────────────────────────────────────────
  for (const p of alivePlayers) {
    if (blockedIds.has(p.id)) continue;
    const target = getAliveTarget(actions[p.id]?.targetId);
    if (!target || target.id === p.id || !target.role) continue;

    if (p.role === 'sheriff') {
      const isSuspicious = framedIds.has(target.id) || ROLES[target.role].suspiciousToSheriff;
      pushMsg(p, {
        night,
        kind: isSuspicious ? 'danger' : 'info',
        titleRo: `Sheriff — ${target.name}`,
        bodyRo: isSuspicious
          ? `${target.name} pare SUSPECT (Suspicious)!`
          : `${target.name} pare nevinovat (Seems Innocent).`,
        quickTag: `N${night}: ${target.name} — ${isSuspicious ? 'SUS' : 'INNO'}`,
      });
      timelineEvents.push(
        `${p.name} (Sheriff) → ${target.name}: ${isSuspicious ? 'Suspicious' : 'Innocent'}${framedIds.has(target.id) ? ' (framed!)' : ''}.`,
      );
    } else if (p.role === 'investigator') {
      const isFramed = framedIds.has(target.id);
      const groupId = isFramed
        ? FRAMER_FAKE_INVEST_GROUP_ID
        : ROLES[target.role].investGroupId;
      const group = INVEST_GROUPS[groupId];
      pushMsg(p, {
        night,
        kind: 'info',
        titleRo: `Investigator — ${target.name}`,
        bodyRo: `Roluri posibile: ${group.label}.`,
        quickTag: `N${night}: ${target.name} — ${group.label}`,
      });
      timelineEvents.push(
        `${p.name} (Investigator) → ${target.name}: ${group.label}${isFramed ? ' (framed!)' : ''}.`,
      );
    } else if (p.role === 'consigliere') {
      const realRoleName = ROLES[target.role].name;
      pushMsg(p, {
        night,
        kind: 'info',
        titleRo: `Consigliere — ${target.name}`,
        bodyRo: `Rolul exact al lui ${target.name} este: ${realRoleName}.`,
        quickTag: `N${night}: ${target.name} — ${INVEST_GROUPS[ROLES[target.role].investGroupId].label}`,
      });
      timelineEvents.push(
        `${p.name} (Consigliere) → ${target.name}: ${realRoleName}.`,
      );
    } else if (p.role === 'lookout') {
      const allVisitors = [...(visitors.get(target.id) ?? [])]
        .filter((vid) => vid !== p.id && vid !== target.id)
        .map((vid) => byId.get(vid)?.name)
        .filter((name): name is string => Boolean(name));
      const summary =
        allVisitors.length > 0
          ? `Vizitatori: ${allVisitors.join(', ')}.`
          : 'Nimeni nu i-a vizitat casa.';
      pushMsg(p, {
        night,
        kind: allVisitors.length > 0 ? 'warning' : 'info',
        titleRo: `Lookout — ${target.name}`,
        bodyRo: summary,
        quickTag:
          allVisitors.length > 0
            ? `N${night}: ${target.name} vb ${allVisitors.join(', ')}`
            : `N${night}: ${target.name} — nicio vizită`,
      });
      timelineEvents.push(
        `${p.name} (Lookout) la ${target.name}: ${allVisitors.length > 0 ? allVisitors.join(', ') : 'nimeni'}.`,
      );
    }
  }

  // ── 8. Veteran Ambushes (attacks every visitor!) ─────────────────────────────
  for (const vetId of alertedVeterans) {
    const vet = byId.get(vetId);
    if (!vet) continue;
    const rawNote = vet.deathNote.trim();
    const vetVisitors = [...(visitors.get(vetId) ?? [])];
    for (const vid of vetVisitors) {
      pendingAttacks.push({
        attackerId: vetId,
        targetId: vid,
        power: 2,
        causeLabelRo: 'Împușcat de Veteranul în alertă',
        interceptableByBG: false,
        isVeteranAmbush: true,
        deathNote: rawNote ? { fromLabelRo: 'Death Note (Veteran)', text: rawNote } : undefined,
      });
    }
    if (vetVisitors.length > 0) {
      pushMsg(vet, {
        night,
        kind: 'warning',
        titleRo: 'Alertă declanșată!',
        bodyRo: `Ai tras în ${vetVisitors.length} vizitator(i) care au intrat la tine azi-noapte!`,
        quickTag: `N${night}: ALERT (${vetVisitors.length} vizitatori)`,
      });
    }
  }

  // ── 9. Bodyguard Interceptions ───────────────────────────────────────────────
  const finalAttacks: PendingAttack[] = [];
  const usedBodyguards = new Set<string>();

  for (const atk of pendingAttacks) {
    if (atk.interceptableByBG && atk.attackerId) {
      const guards = (guardedBy.get(atk.targetId) ?? []).filter(
        (id) => !usedBodyguards.has(id),
      );
      if (guards.length > 0) {
        const bgId = guards[0];
        usedBodyguards.add(bgId);
        const bg = byId.get(bgId)!;
        const protectedTarget = byId.get(atk.targetId)!;
        const attacker = byId.get(atk.attackerId)!;

        pushMsg(protectedTarget, {
          night,
          kind: 'success',
          titleRo: 'Apărat de Bodyguard!',
          bodyRo: 'Ai fost atacat azi-noapte, dar un Bodyguard te-a apărat!',
          quickTag: `N${night}: atacat & apărat de BG`,
        });
        pushMsg(bg, {
          night,
          kind: 'warning',
          titleRo: 'Ai interceptat un atacator!',
          bodyRo: `Te-ai luptat cu atacatorul lui ${protectedTarget.name}!`,
          quickTag: `N${night}: am apărat pe ${protectedTarget.name}`,
        });

        // Counter-attack attacker (Powerful)
        finalAttacks.push({
          attackerId: bgId,
          targetId: attacker.id,
          power: 2,
          causeLabelRo: 'Ucis de Bodyguard în timp ce ataca',
          interceptableByBG: false,
        });
        // BG takes lethal sacrifice blow (Powerful — Doctor heal CAN save BG!)
        finalAttacks.push({
          attackerId: attacker.id,
          targetId: bgId,
          power: 2,
          causeLabelRo: 'A murit apărându-și ținta (Bodyguard)',
          interceptableByBG: false,
        });
        timelineEvents.push(
          `${bg.name} (Bodyguard) l-a apărat pe ${protectedTarget.name} contra lui ${attacker.name}!`,
        );
        continue;
      }
    }
    finalAttacks.push(atk);
  }

  // ── 10. Resolve Final Attacks vs Defense ─────────────────────────────────────
  const deathCauses = new Map<string, string[]>();
  const deathNotes = new Map<string, Array<{ fromLabelRo: string; text: string }>>();
  const notifiedDoctorSave = new Set<string>(); // `${docId}:${targetId}`
  const notifiedTargetHealed = new Set<string>();
  const notifiedTargetInnate = new Set<string>();
  const vigilantesMadeGuilty = new Set<string>();

  for (const atk of finalAttacks) {
    const target = byId.get(atk.targetId);
    if (!target || !target.role) continue;

    const innateDef = Math.max(
      ROLES[target.role].baseDefense,
      alertedVeterans.has(target.id) ? 1 : 0,
      bgVested.has(target.id) ? 1 : 0,
    );
    const docs = healedBy.get(target.id) ?? [];
    const doctorDef = docs.length > 0 ? 2 : 0;
    const effectiveDef = Math.max(innateDef, doctorDef);

    if (atk.power > effectiveDef) {
      const causes = deathCauses.get(target.id) ?? [];
      if (!causes.includes(atk.causeLabelRo)) causes.push(atk.causeLabelRo);
      deathCauses.set(target.id, causes);

      if (atk.deathNote) {
        const notes = deathNotes.get(target.id) ?? [];
        notes.push(atk.deathNote);
        deathNotes.set(target.id, notes);
      }

      if (atk.attackerId) {
        playersWhoKilled.add(atk.attackerId);
      }
      if (atk.isMafiaAttack && aliveGF) {
        playersWhoKilled.add(aliveGF.id);
      }
      if (atk.isVigilanteShot && atk.attackerId && isTownRole(target.role)) {
        vigilantesMadeGuilty.add(atk.attackerId);
      }
    } else {
      // Survived!
      if (atk.attackerId && atk.attackerId !== target.id && !atk.isVeteranAmbush) {
        const attacker = byId.get(atk.attackerId);
        if (attacker) {
          pushMsg(attacker, {
            night,
            kind: 'warning',
            titleRo: 'Atac eșuat!',
            bodyRo: 'Apărarea țintei a fost prea puternică — atacul tău a eșuat!',
          });
        }
        // If Mafioso attacked on behalf of GF, inform GF as well
        if (atk.isMafiaAttack && aliveGF && aliveGF.id !== atk.attackerId) {
          pushMsg(aliveGF, {
            night,
            kind: 'warning',
            titleRo: 'Atacul Mafiei a eșuat!',
            bodyRo: 'Apărarea țintei a fost prea puternică!',
          });
        }
      }

      if (docs.length > 0 && doctorDef >= atk.power) {
        if (!notifiedTargetHealed.has(target.id)) {
          notifiedTargetHealed.add(target.id);
          pushMsg(target, {
            night,
            kind: 'success',
            titleRo: 'Ai fost salvat!',
            bodyRo: 'Ai fost atacat azi-noapte, dar un Doctor te-a salvat!',
            quickTag: `N${night}: atacat & salvat!`,
          });
        }
        for (const docId of docs) {
          const key = `${docId}:${target.id}`;
          if (!notifiedDoctorSave.has(key)) {
            notifiedDoctorSave.add(key);
            const doc = byId.get(docId);
            if (doc) {
              pushMsg(doc, {
                night,
                kind: 'success',
                titleRo: 'Salvare reușită!',
                bodyRo:
                  docId === target.id
                    ? 'Ai fost atacat și te-ai salvat singur!'
                    : `Ținta ta (${target.name}) a fost atacată și ai salvat-o!`,
                quickTag: `N${night}: ${target.name} — ATACAT & SALVAT`,
              });
            }
          }
        }
        timelineEvents.push(`${target.name} a fost atacat, dar salvat de Doctor!`);
      } else if (innateDef >= atk.power && !notifiedTargetInnate.has(target.id)) {
        notifiedTargetInnate.add(target.id);
        pushMsg(target, {
          night,
          kind: 'success',
          titleRo: 'Apărare reușită!',
          bodyRo: 'Ai fost atacat azi-noapte, dar apărarea ta te-a salvat!',
        });
        timelineEvents.push(`${target.name} a supraviețuit atacului (Basic Defense).`);
      }
    }
  }

  // Apply deaths
  const deadPlayerIds: string[] = [];
  const deaths: DeathAnnouncement[] = [];

  for (const p of state.players) {
    const causes = deathCauses.get(p.id);
    if (!causes || !p.alive || !p.role) continue;
    p.alive = false;
    p.diedOn = { phase: 'night', number: night };
    p.causesOfDeathRo = causes;
    deadPlayerIds.push(p.id);
    deaths.push({
      playerId: p.id,
      playerName: p.name,
      playerColor: p.color,
      role: p.role,
      causesRo: causes,
      lastWill: p.lastWill.trim(),
      deathNotes: deathNotes.get(p.id) ?? [],
    });
    timelineEvents.push(`💀 ${p.name} (${ROLES[p.role].name}) a murit: ${causes.join(', ')}.`);
  }

  // Mark guilty Vigilantes (if they are still alive tonight)
  for (const vigId of vigilantesMadeGuilty) {
    const vig = byId.get(vigId);
    if (vig && vig.alive) {
      vig.guiltyVigilante = true;
      pushMsg(vig, {
        night,
        kind: 'danger',
        titleRo: 'Vinovăție fatală!',
        bodyRo:
          'Ai ucis un cetățean nevinovat (Town)! Vei muri din vinovăție mâine noapte.',
      });
    }
  }

  // Apply Blackmail to surviving targets
  for (const bmTargetId of blackmailedIds) {
    const t = byId.get(bmTargetId);
    if (t && t.alive) {
      t.blackmailedToday = true;
      pushMsg(t, {
        night,
        kind: 'danger',
        titleRo: 'AI FOST ȘANTAJAT!',
        bodyRo:
          'Nu ai voie să vorbești și să mimezi cuvinte astăzi! Votezi normal. Pe scaunul acuzaților poți spune doar: „Sunt șantajat.”',
        quickTag: `N${night}: șantajat (BM)`,
      });
    }
  }

  // Clear one-shot Death Notes if keepDeathNote is false
  for (const killerId of playersWhoKilled) {
    const k = byId.get(killerId);
    if (k && !k.keepDeathNote) {
      k.deathNote = '';
    }
  }

  // Promotions & Executioner conversions
  const promoEvents = promoteMafiaIfNeeded(state, night, rng);
  const exeEvents = convertExecutionersIfTargetDied(state, deadPlayerIds, night);
  timelineEvents.push(...promoEvents, ...exeEvents);

  if (timelineEvents.length === 0) {
    timelineEvents.push('O noapte liniștită — nimic notabil nu s-a întâmplat.');
  }

  return {
    deaths,
    deadPlayerIds,
    timelineEntry: {
      phase: 'night',
      number: night,
      eventsRo: timelineEvents,
    },
  };
}
