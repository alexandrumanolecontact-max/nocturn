import { useState } from 'react';
import { BookOpen, Eye, FileText, Plus, ShieldAlert, X } from 'lucide-react';
import {
  ALL_ROLES,
  INVEST_GROUP_LIST,
  INVEST_GROUPS,
  ROLES,
  type ClientGameView,
} from '@nocturn/engine';
import { factionBadgeClasses, factionLabelRo, roleLabel } from '../lib/ui';
import { CharacterSprite } from './TownAssets';

export type ActiveDrawer = 'none' | 'will' | 'guide' | 'role';

interface WillDrawerProps {
  view: ClientGameView;
  willText: string;
  onChangeWill: (text: string) => void;
  deathNoteText: string;
  keepDeathNote: boolean;
  onChangeDeathNote: (text: string, keep: boolean) => void;
  onClose: () => void;
}

const QUICK_RESULTS = [
  'INNO',
  'SUS!',
  'salvat',
  'păzit',
  'blocat (RB)',
  'nicio vizită',
  'Doc/Frm/SK',
  'BG/LO/GF',
  'Inv/May/Con',
  'Sher/Exe/BM',
  'Vig/Vet/Maf',
  'Esc/Cns/Jest',
];

export function WillDrawer({
  view,
  willText,
  onChangeWill,
  deathNoteText,
  keepDeathNote,
  onChangeDeathNote,
  onClose,
}: WillDrawerProps) {
  const { me, players, nightNumber } = view;
  const canDN = Boolean(me.role && ROLES[me.role].canWriteDeathNote);
  const [tab, setTab] = useState<'will' | 'dn'>('will');
  const [qtNight, setQtNight] = useState<number>(Math.max(1, nightNumber));
  const [qtPlayer, setQtPlayer] = useState<string>(players[0]?.name ?? '');

  const appendLine = (line: string) => {
    const base = willText.endsWith('\n') || willText.length === 0 ? willText : `${willText}\n`;
    onChangeWill(`${base}${line}\n`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center">
      <div className="w-full max-w-lg max-h-[90dvh] bg-[#12151f] border-t sm:border border-amber-500/35 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden animate-card">
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('will')}
              className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition ${
                tab === 'will'
                  ? 'bg-amber-500/20 text-amber-200 border-amber-500/45'
                  : 'text-stone-400 border-transparent'
              }`}
            >
              📜 Last Will
            </button>
            {canDN && (
              <button
                type="button"
                onClick={() => setTab('dn')}
                className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition ${
                  tab === 'dn'
                    ? 'bg-red-600/25 text-red-200 border-red-500/45'
                    : 'text-stone-400 border-transparent'
                }`}
              >
                🩸 Death Note
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-stone-800 text-stone-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3 pb-safe">
          {tab === 'will' ? (
            <>
              <div className="text-[11px] text-stone-400">
                Apare public când mori. {me.alive ? 'Salvat automat.' : 'Doar citire (eliminat).'}
              </div>
              <textarea
                value={willText}
                readOnly={!me.alive}
                onChange={(e) => onChangeWill(e.target.value)}
                rows={6}
                placeholder="ex.&#10;Andrei — Sheriff&#10;N1: Maria — INNO&#10;N2: Vlad — SUS!"
                className="w-full parchment rounded-2xl p-4 font-will text-lg leading-snug focus:outline-none focus:ring-2 focus:ring-amber-500/70 resize-none"
              />

              {/* Quick-Tags builder for effortless outdoor typing */}
              {me.alive && (
                <div className="rounded-2xl bg-black/45 border border-stone-800 p-3 space-y-2.5">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                    ⚡ Adăugare rapidă (Quick-Tags)
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={qtNight}
                      onChange={(e) => setQtNight(Number(e.target.value))}
                      className="bg-stone-900 border border-stone-700 rounded-lg px-2 py-1.5 text-xs text-amber-200 font-mono"
                    >
                      {Array.from({ length: Math.max(6, nightNumber + 1) }, (_, i) => i + 1).map(
                        (n) => (
                          <option key={n} value={n}>
                            N{n}
                          </option>
                        ),
                      )}
                    </select>
                    <select
                      value={qtPlayer}
                      onChange={(e) => setQtPlayer(e.target.value)}
                      className="flex-1 bg-stone-900 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs text-stone-100"
                    >
                      {players.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name}
                          {!p.alive ? ' (mort)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_RESULTS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => appendLine(`N${qtNight}: ${qtPlayer} — ${tag}`)}
                        className="text-[11px] px-2 py-1 rounded-lg bg-stone-900 border border-stone-700 text-stone-200 hover:border-amber-500/60 active:scale-95 transition inline-flex items-center gap-0.5"
                      >
                        <Plus className="w-2.5 h-2.5 text-amber-400" />
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* One-tap paste from private night log */}
              {me.alive && me.nightLog.some((m) => m.quickTag) && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-stone-400">
                    Din rezultatele tale private
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {me.nightLog
                      .filter((m) => m.quickTag)
                      .map((m, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => appendLine(m.quickTag!)}
                          className="text-[11px] px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-200 inline-flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" />
                          {m.quickTag}
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="text-xs text-stone-400">
                Apare public lângă victima pe care o ucizi noaptea (lăsați gol dacă nu vreți bilet).
              </div>
              <textarea
                value={deathNoteText}
                readOnly={!me.alive}
                maxLength={280}
                onChange={(e) => onChangeDeathNote(e.target.value, keepDeathNote)}
                rows={4}
                placeholder="ex. Nimeni nu e în siguranță în oraș..."
                className="w-full rounded-2xl bg-[#1d0f12] border border-red-600/50 p-4 font-will italic text-lg text-red-50 placeholder:text-red-300/30 focus:outline-none focus:border-red-400 resize-none"
              />
              <label className="flex items-center justify-between rounded-xl bg-black/40 border border-stone-800 px-3 py-2.5 text-xs text-stone-300">
                <span>Păstrează acest Death Note și în nopțile următoare</span>
                <input
                  type="checkbox"
                  checked={keepDeathNote}
                  onChange={(e) => onChangeDeathNote(deathNoteText, e.target.checked)}
                  className="accent-red-500 w-4 h-4"
                />
              </label>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

interface GuideDrawerProps {
  view: ClientGameView;
  notes: Record<string, string>;
  onChangeNote: (targetId: string, note: string) => void;
  onClose: () => void;
}

export function GuideDrawer({ view, notes, onChangeNote, onClose }: GuideDrawerProps) {
  const [tab, setTab] = useState<'claims' | 'slots' | 'groups' | 'roles'>('claims');

  // Track dead roles so players can count remaining claim space easily
  const deadRoles = view.players
    .filter((p) => !p.alive && p.revealedRole)
    .map((p) => p.revealedRole!);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center">
      <div className="w-full max-w-lg max-h-[90dvh] bg-[#12151f] border-t sm:border border-amber-500/35 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden animate-card">
        <div className="px-4 py-3 border-b border-stone-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 overflow-x-auto">
            {(
              [
                ['claims', 'Claim-uri'],
                ['slots', 'Sloturi'],
                ['groups', 'Grupuri Inv.'],
                ['roles', '18 Roluri'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg border whitespace-nowrap ${
                  tab === k
                    ? 'bg-amber-500/20 text-amber-200 border-amber-500/45'
                    : 'text-stone-400 border-transparent'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-stone-800 text-stone-300 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-2.5 pb-safe">
          {tab === 'claims' && (
            <>
              <p className="text-[11px] text-stone-400">
                Notițe <strong>100% private</strong> — nu apar la moarte! Notează ce rol a pretins fiecare jucător.
              </p>
              {view.players.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-2 rounded-xl bg-black/40 border border-stone-800 px-3 py-2"
                >
                  <CharacterSprite
                    avatarId={p.avatarId}
                    pose={p.alive ? 'idle' : 'tombstone'}
                    size={26}
                    className="shrink-0"
                  />
                  <span
                    className={`text-xs font-medium w-24 truncate ${!p.alive ? 'line-through text-stone-500' : 'text-stone-100'}`}
                  >
                    {p.name}
                  </span>
                  {!p.alive && p.revealedRole ? (
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded border ${factionBadgeClasses(ROLES[p.revealedRole].faction)}`}
                    >
                      {ROLES[p.revealedRole].name}
                    </span>
                  ) : (
                    <input
                      type="text"
                      value={notes[p.id] ?? ''}
                      onChange={(e) => onChangeNote(p.id, e.target.value)}
                      placeholder="ex. claim Doc / sus"
                      maxLength={40}
                      className="flex-1 bg-stone-950 border border-stone-800 rounded-lg px-2.5 py-1 text-xs text-amber-200 placeholder:text-stone-600 focus:outline-none focus:border-amber-500/50"
                    />
                  )}
                </div>
              ))}
            </>
          )}

          {tab === 'slots' && (
            <>
              <p className="text-[11px] text-stone-400">
                Lista oficială a meciului ({view.settings.preset.toUpperCase()}). Morți confirmați: {deadRoles.length}.
              </p>
              <div className="space-y-1.5">
                {(() => {
                  const usedDead = [...deadRoles];
                  return view.slots.map((slot) => {
                    let matchedDead: string | null = null;
                    if (slot.role) {
                      const idx = usedDead.indexOf(slot.role);
                      if (idx >= 0) {
                        matchedDead = ROLES[usedDead.splice(idx, 1)[0]].name;
                      }
                    }
                    return (
                      <div
                        key={slot.id}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs ${factionBadgeClasses(slot.faction)} ${matchedDead ? 'opacity-45 line-through' : ''}`}
                      >
                        <span className="font-semibold">
                          {slot.role ? `${ROLES[slot.role].icon} ` : ''}
                          {slot.labelRo}
                        </span>
                        {matchedDead && <span className="text-[10px]">💀 {matchedDead}</span>}
                      </div>
                    );
                  });
                })()}
              </div>
              {view.settings.preset === 'ranked' && deadRoles.length > 0 && (
                <div className="pt-2 space-y-1">
                  <div className="text-[10px] uppercase tracking-widest text-stone-400 font-bold">
                    Roluri eliminate până acum
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {deadRoles.map((r, i) => (
                      <span
                        key={i}
                        className={`text-[11px] px-2 py-0.5 rounded border ${factionBadgeClasses(ROLES[r].faction)}`}
                      >
                        {ROLES[r].name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {tab === 'groups' && (
            <>
              <p className="text-[11px] text-stone-400">
                Fiecare grup conține <strong>exact 1 rol de Mafia</strong>. Țintele <strong>Framer</strong> apar în Grupul 5.
              </p>
              {INVEST_GROUP_LIST.map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl bg-black/45 border border-stone-800 p-3 space-y-1.5"
                >
                  <div className="text-[10px] uppercase tracking-widest text-amber-400 font-bold">
                    Grup {g.id}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {g.roles.map((r) => (
                      <span
                        key={r}
                        className={`text-xs font-semibold px-2 py-0.5 rounded-lg border ${factionBadgeClasses(ROLES[r].faction)}`}
                      >
                        {ROLES[r].icon} {ROLES[r].name}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-stone-400">{g.hintRo}</p>
                </div>
              ))}
            </>
          )}

          {tab === 'roles' && (
            <div className="space-y-2">
              {ALL_ROLES.map((r) => {
                const def = ROLES[r];
                return (
                  <div
                    key={r}
                    className="rounded-xl bg-black/45 border border-stone-800 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded border ${factionBadgeClasses(def.faction)}`}
                      >
                        {def.icon} {def.name}
                      </span>
                      <span className="text-[10px] text-stone-500">
                        {def.category} · Grup {def.investGroupId}
                      </span>
                    </div>
                    <p className="text-xs text-stone-300">{def.shortSummaryRo}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface RoleModalProps {
  view: ClientGameView;
  onClose: () => void;
}

export function RoleModal({ view, onClose }: RoleModalProps) {
  const { me } = view;
  const [holding, setHolding] = useState(false);
  if (!me.role) return null;
  const def = ROLES[me.role];
  const group = INVEST_GROUPS[def.investGroupId];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[88dvh] overflow-y-auto space-y-3 animate-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-700 text-xs text-stone-300 inline-flex items-center gap-1"
          >
            <X className="w-3.5 h-3.5" /> Închide
          </button>
        </div>

        <div
          onPointerDown={() => setHolding(true)}
          onPointerUp={() => setHolding(false)}
          onPointerLeave={() => setHolding(false)}
          onPointerCancel={() => setHolding(false)}
          onContextMenu={(e) => e.preventDefault()}
          className="no-select card-noir rounded-3xl p-6 border-2 border-amber-500/45 cursor-pointer"
        >
          {!holding ? (
            <div className="py-12 text-center space-y-3">
              <Eye className="w-10 h-10 mx-auto text-amber-300" />
              <div className="font-display text-lg font-bold text-amber-100">
                Ține apăsat pentru rol & istoric
              </div>
              <p className="text-xs text-stone-400">Ascuns ca să nu vadă nimeni de lângă tine.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-center space-y-1.5">
                <div className="text-4xl">{def.icon}</div>
                <span
                  className={`inline-block text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full border ${factionBadgeClasses(def.faction)}`}
                >
                  {factionLabelRo(def.faction)} · {def.categoryLabelRo}
                </span>
                <h3 className="font-display text-2xl font-extrabold text-white">
                  {roleLabel(me.role, me.instanceIndex)}
                </h3>
                <p className="text-xs text-stone-300">{def.shortSummaryRo}</p>
                <p className="text-[11px] text-stone-400">
                  Grup Invest: <strong className="text-stone-200">{group.label}</strong>
                </p>
              </div>

              {me.mafiaTeam.length > 0 && (
                <div className="rounded-xl bg-red-950/50 border border-red-500/40 p-3 space-y-1">
                  <div className="text-[10px] font-bold uppercase text-red-300">Mafia</div>
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    {me.mafiaTeam.map((m) => (
                      <span
                        key={m.playerId}
                        className={`px-2 py-0.5 rounded bg-red-900/50 text-red-100 ${!m.alive ? 'line-through opacity-50' : ''}`}
                      >
                        {m.playerName} ({ROLES[m.role].name})
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {me.role === 'executioner' && me.exeTargetName && (
                <div className="rounded-xl bg-purple-950/50 border border-purple-500/45 p-3 text-xs text-purple-100 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-purple-300 shrink-0" />
                  <span>
                    Ținta ta: <strong>{me.exeTargetName}</strong>
                    {me.exeWon ? ' (CÂȘTIGAT! 🏆)' : ''}
                  </span>
                </div>
              )}

              {me.nightLog.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                    Istoric rezultate private
                  </div>
                  {me.nightLog.map((m, i) => (
                    <div
                      key={i}
                      className="text-xs rounded-lg bg-black/50 border border-stone-800 px-3 py-2 text-stone-200"
                    >
                      <span className="font-mono text-amber-400 mr-1.5">N{m.night}</span>
                      <strong>{m.titleRo}:</strong> {m.bodyRo}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface BottomNavProps {
  onOpen: (drawer: ActiveDrawer) => void;
  nightLogCount: number;
}

export function GameBottomBar({ onOpen, nightLogCount }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 bg-[#0b0d14]/95 backdrop-blur-md border-t border-amber-500/20 px-3 pt-2 pb-safe">
      <div className="max-w-lg mx-auto grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => onOpen('role')}
          className="py-2.5 rounded-xl bg-stone-900/90 border border-stone-800 text-stone-200 text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition relative"
        >
          <Eye className="w-4 h-4 text-amber-400" />
          Rol & Log
          {nightLogCount > 0 && (
            <span className="text-[10px] font-mono font-bold px-1.5 rounded-full bg-amber-500/25 text-amber-200">
              {nightLogCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => onOpen('will')}
          className="py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-100 text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition"
        >
          <FileText className="w-4 h-4 text-amber-300" />
          Last Will
        </button>
        <button
          type="button"
          onClick={() => onOpen('guide')}
          className="py-2.5 rounded-xl bg-stone-900/90 border border-stone-800 text-stone-200 text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition"
        >
          <BookOpen className="w-4 h-4 text-emerald-400" />
          Ghid & Note
        </button>
      </div>
    </nav>
  );
}
