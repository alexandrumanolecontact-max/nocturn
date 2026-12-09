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
import {
  CornerFiligree,
  MedievalCard,
  MedievalDivider,
  MountainCrest,
  WaxSeal,
} from './MedievalChrome';
import { MafiaTeamList } from './MafiaTeamCard';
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
  'Inv/May/Vil/Con',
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
    <div
      className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg max-h-[90dvh] panel-hearth rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden animate-card"
        onClick={(e) => e.stopPropagation()}
      >
        <CornerFiligree radius="3xl" topOnlyOnMobile />

        {/* Header */}
        <div className="px-4 py-3.5 border-b border-[#c9a35b]/28 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('will')}
              className={`font-display text-xs font-bold px-3 py-1.5 rounded-lg border transition ${
                tab === 'will'
                  ? 'bg-[#c9a35b]/20 text-[#f5e1b5] border-[#d5b26b]/60'
                  : 'text-[#b6a88e] border-transparent hover:text-[#e8d9bc]'
              }`}
            >
              📜 Last Will
            </button>
            {canDN && (
              <button
                type="button"
                onClick={() => setTab('dn')}
                className={`font-display text-xs font-bold px-3 py-1.5 rounded-lg border transition ${
                  tab === 'dn'
                    ? 'bg-[#6b1a20]/60 text-[#fce0e2] border-[#cf6167]/60'
                    : 'text-[#b6a88e] border-transparent hover:text-[#f0c0c2]'
                }`}
              >
                🩸 Death Note
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-medieval-stone p-1.5 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3 pb-safe">
          {tab === 'will' ? (
            <>
              <div className="font-serif-medieval italic text-sm text-[#d4c6ab]">
                Apare public când mori. {me.alive ? 'Salvat automat.' : 'Doar citire (eliminat).'}
              </div>
              <textarea
                value={willText}
                readOnly={!me.alive}
                onChange={(e) => onChangeWill(e.target.value)}
                rows={6}
                placeholder="ex.&#10;Andrei — Sheriff&#10;N1: Maria — INNO&#10;N2: Vlad — SUS!"
                className="w-full parchment-ruled rounded-2xl p-4 font-will text-[19px] leading-[28px] text-[#271c11] placeholder:text-[#6e522f]/55 focus:outline-none focus:ring-2 focus:ring-[#d5b26b]/70 resize-none"
              />

              {/* Quick-Tags builder for effortless outdoor typing */}
              {me.alive && (
                <div className="rounded-2xl bg-[#0e0c0a]/70 border border-[#c9a35b]/25 p-3 space-y-2.5">
                  <div className="font-display text-[10px] font-bold uppercase tracking-[0.2em] text-[#e6c47a]">
                    ✦ Ștampile rapide (Quick-Tags)
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={qtNight}
                      onChange={(e) => setQtNight(Number(e.target.value))}
                      className="input-medieval rounded-lg px-2.5 py-1.5 text-xs text-[#f2d99d] font-mono"
                    >
                      {Array.from({ length: Math.max(6, nightNumber + 1) }, (_, i) => i + 1).map(
                        (n) => (
                          <option key={n} value={n} className="bg-[#151821]">
                            N{n}
                          </option>
                        ),
                      )}
                    </select>
                    <select
                      value={qtPlayer}
                      onChange={(e) => setQtPlayer(e.target.value)}
                      className="input-medieval flex-1 rounded-lg px-2.5 py-1.5 text-xs"
                    >
                      {players.map((p) => (
                        <option key={p.id} value={p.name} className="bg-[#151821]">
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
                        className="btn-medieval-stone text-[11px] px-2 py-1 rounded-lg active:scale-95 inline-flex items-center gap-0.5"
                      >
                        <Plus className="w-2.5 h-2.5 text-[#e6c47a]" />
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* One-tap paste from private night log */}
              {me.alive && me.nightLog.some((m) => m.quickTag) && (
                <div className="space-y-1.5">
                  <div className="font-display text-[10px] font-bold uppercase tracking-[0.18em] text-[#cbbca0]">
                    Din scrisorile tale private
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {me.nightLog
                      .filter((m) => m.quickTag)
                      .map((m, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => appendLine(m.quickTag!)}
                          className="text-[11px] px-2.5 py-1 rounded-lg bg-[#c9a35b]/15 border border-[#c9a35b]/40 text-[#f2d99d] hover:bg-[#c9a35b]/25 transition inline-flex items-center gap-1"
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
              <div className="flex items-center gap-3 rounded-xl bg-[#2a0f12]/75 border border-[#b84c52]/40 p-3">
                <WaxSeal tone="crimson" glyph="✕" size={34} />
                <div className="font-serif-medieval italic text-sm text-[#f0cfd1]">
                  Apare public lângă victima pe care o ucizi noaptea (lasă gol dacă nu vrei bilet).
                </div>
              </div>
              <textarea
                value={deathNoteText}
                readOnly={!me.alive}
                maxLength={280}
                onChange={(e) => onChangeDeathNote(e.target.value, keepDeathNote)}
                rows={4}
                placeholder="ex. Nimeni nu e în siguranță în vale..."
                className="w-full rounded-2xl bg-[#1f0b0e] border border-[#c4565c]/55 p-4 font-will italic text-xl text-[#fce9ea] placeholder:text-[#e8a8ac]/30 focus:outline-none focus:border-[#e68186] resize-none shadow-inner"
              />
              <label className="flex items-center justify-between rounded-xl bg-[#0e0c0a]/70 border border-[#c9a35b]/22 px-3.5 py-2.5 text-xs text-[#e0d3bb]">
                <span>Păstrează acest Death Note și în nopțile următoare</span>
                <input
                  type="checkbox"
                  checked={keepDeathNote}
                  onChange={(e) => onChangeDeathNote(deathNoteText, e.target.checked)}
                  className="accent-[#9e262d] w-4 h-4"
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
    <div
      className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg max-h-[90dvh] panel-hearth rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden animate-card"
        onClick={(e) => e.stopPropagation()}
      >
        <CornerFiligree radius="3xl" topOnlyOnMobile />

        <div className="px-4 pt-3.5 pb-2.5 border-b border-[#c9a35b]/28 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#e6c47a]" />
              <span className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#f4e2bc]">
                Cartea Săteanului
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="btn-medieval-stone p-1.5 rounded-lg shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {(
              [
                ['claims', 'Claim-uri'],
                ['slots', 'Sloturi'],
                ['groups', 'Grupuri Inv.'],
                ['roles', `${ALL_ROLES.length} Roluri`],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`font-display text-[10px] sm:text-[11px] font-bold px-2.5 py-1.5 rounded-lg border whitespace-nowrap transition ${
                  tab === k
                    ? 'bg-[#c9a35b]/22 text-[#f7e5be] border-[#d5b26b]/60'
                    : 'bg-black/25 text-[#b8aa90] border-[#c9a35b]/15 hover:text-[#eadbc0]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 overflow-y-auto space-y-2.5 pb-safe">
          {tab === 'claims' && (
            <>
              <p className="font-serif-medieval italic text-sm text-[#d4c6ab]">
                Notițe <strong className="not-italic text-[#f2d99d]">100% private</strong> — nu apar
                la moarte. Notează ce rol a pretins fiecare sătean.
              </p>
              {view.players.map((p) => {
                const mafiaAlly = view.me.mafiaTeam.find(
                  (m) => m.playerId === p.id && m.playerId !== view.me.id,
                );
                return (
                  <div
                    key={p.id}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                      mafiaAlly
                        ? 'bg-[#2a0e11]/75 border-[#b84c52]/45'
                        : 'bg-[#0e1118]/75 border-[#c9a35b]/20'
                    }`}
                  >
                    <CharacterSprite
                      avatarId={p.avatarId}
                      pose={p.alive ? 'idle' : 'tombstone'}
                      size={26}
                      className="shrink-0"
                    />
                    <div className="w-24 min-w-0">
                      <span
                        className={`block text-xs font-medium truncate ${!p.alive ? 'line-through text-[#8c816f]' : 'text-[#f3e9d6]'}`}
                      >
                        {p.name}
                      </span>
                      {mafiaAlly && p.alive && (
                        <span className="block text-[9.5px] font-bold text-[#f3a8ac] truncate">
                          {ROLES[mafiaAlly.role].icon} {ROLES[mafiaAlly.role].name}
                        </span>
                      )}
                    </div>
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
                        placeholder={mafiaAlly ? 'fake claim coleg' : 'ex. claim Doc / sus'}
                        maxLength={40}
                        className="input-medieval flex-1 rounded-lg px-2.5 py-1 text-xs text-[#f2d99d] placeholder:text-[#786e5d]"
                      />
                    )}
                  </div>
                );
              })}
            </>
          )}

          {tab === 'slots' && (
            <>
              <p className="font-serif-medieval italic text-sm text-[#d4c6ab]">
                Lista oficială a meciului ({view.settings.preset.toUpperCase()}). Morți confirmați:{' '}
                <strong className="not-italic text-[#f2d99d]">{deadRoles.length}</strong>.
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
                <div className="pt-2 space-y-1.5">
                  <div className="font-display text-[10px] uppercase tracking-[0.18em] text-[#cbbca0] font-bold">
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
              <p className="font-serif-medieval italic text-sm text-[#d4c6ab]">
                Fiecare grup conține <strong className="not-italic text-[#f2d99d]">exact 1 rol de Mafia</strong>.
                Țintele <strong className="not-italic text-[#f2d99d]">Framer</strong> apar în Grupul 5.
              </p>
              {INVEST_GROUP_LIST.map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl bg-[#0e1118]/75 border border-[#c9a35b]/24 p-3 space-y-1.5"
                >
                  <div className="font-display text-[10px] uppercase tracking-[0.2em] text-[#e6c47a] font-bold">
                    ✦ Grup {g.id}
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
                  <p className="font-serif-medieval text-sm text-[#c9bca2]">{g.hintRo}</p>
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
                    className="rounded-xl bg-[#0e1118]/75 border border-[#c9a35b]/22 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded border ${factionBadgeClasses(def.faction)}`}
                      >
                        {def.icon} {def.name}
                      </span>
                      <span className="font-display text-[10px] text-[#a3967f]">
                        {def.category} · Grup {def.investGroupId}
                      </span>
                    </div>
                    <p className="font-serif-medieval text-sm text-[#dcd0b8] leading-snug">
                      {def.shortSummaryRo}
                    </p>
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

  const cardVariant =
    !holding
      ? 'hearth'
      : def.faction === 'mafia'
        ? 'crimson'
        : def.faction === 'town'
          ? 'emerald'
          : 'amethyst';

  const sealTone =
    def.faction === 'mafia' ? 'crimson' : def.faction === 'town' ? 'emerald' : 'amethyst';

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
            className="btn-medieval-stone px-3 py-1.5 rounded-xl text-xs font-display inline-flex items-center gap-1"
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
          className="no-select cursor-pointer"
        >
          <MedievalCard variant={cardVariant} className="p-6">
            {!holding ? (
              <div className="py-10 text-center space-y-4">
                <MountainCrest size={78} className="mx-auto" />
                <MedievalDivider label="Pecete Secretă" />
                <div className="space-y-1">
                  <div className="font-display text-lg font-bold text-brass-glow">
                    Ține apăsat pentru rol & istoric
                  </div>
                  <p className="font-serif-medieval italic text-sm text-[#cfc2a8]">
                    Ascuns ca să nu poată trage cu ochiul nimeni de lângă tine.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <WaxSeal
                  tone={sealTone}
                  glyph={def.faction === 'mafia' ? '⚔' : def.faction === 'town' ? '☀' : '✦'}
                  size={38}
                  className="absolute -top-3 -right-2.5 rotate-12"
                />
                <div className="text-center space-y-2">
                  <div className="text-4xl">{def.icon}</div>
                  <span
                    className={`inline-block font-display text-[10px] font-bold uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full border ${factionBadgeClasses(def.faction)}`}
                  >
                    {factionLabelRo(def.faction)} · {def.categoryLabelRo}
                  </span>
                  <h3 className="font-display text-2xl font-extrabold text-[#fcf5e6]">
                    {roleLabel(me.role, me.instanceIndex)}
                  </h3>
                  <MedievalDivider />
                  <p className="font-serif-medieval text-base text-[#e6dac2] leading-snug">
                    {def.shortSummaryRo}
                  </p>
                  <p className="text-[11px] text-[#c7b99e]">
                    Grup Invest: <strong className="text-[#f5e6c5]">{group.label}</strong>
                  </p>
                </div>

                {me.mafiaTeam.length > 0 && (
                  <div className="rounded-xl bg-[#2a0e11]/80 border border-[#c4565c]/45 p-3 space-y-2">
                    <div className="font-display text-[10px] font-bold uppercase tracking-[0.18em] text-[#f2a8ac]">
                      ✦ Frăția Mafiei · {me.mafiaTeam.filter((m) => m.alive).length}/
                      {me.mafiaTeam.length} în viață
                    </div>
                    <MafiaTeamList view={view} />
                  </div>
                )}

                {me.role === 'executioner' && me.exeTargetName && (
                  <div className="rounded-xl bg-[#2a173d]/80 border border-[#b37fe0]/50 p-3 text-xs text-[#f1e5fc] flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-[#d6b3f5] shrink-0" />
                    <span>
                      Ținta ta: <strong>{me.exeTargetName}</strong>
                      {me.exeWon ? ' (CÂȘTIGAT! 🏆)' : ''}
                    </span>
                  </div>
                )}

                {me.nightLog.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="font-display text-[10px] font-bold uppercase tracking-[0.18em] text-[#e6c47a]">
                      Istoric scrisori private
                    </div>
                    {me.nightLog.map((m, i) => (
                      <div
                        key={i}
                        className="text-xs rounded-lg bg-black/45 border border-[#c9a35b]/22 px-3 py-2 text-[#e6dac2]"
                      >
                        <span className="font-mono text-[#e6c47a] mr-1.5">N{m.night}</span>
                        <strong>{m.titleRo}:</strong> {m.bodyRo}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </MedievalCard>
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
    <nav className="fixed bottom-0 inset-x-0 z-30 dock-medieval px-3 pt-2.5 pb-safe">
      <div className="max-w-lg mx-auto grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => onOpen('role')}
          className="btn-medieval-stone py-2.5 rounded-xl font-display text-[11px] font-semibold flex items-center justify-center gap-1.5 active:scale-95 relative"
        >
          <Eye className="w-3.5 h-3.5 text-[#e6c47a]" />
          <span>Rol & Log</span>
          {nightLogCount > 0 && (
            <span className="text-[10px] font-mono font-bold px-1.5 rounded-full bg-[#c9a35b]/25 border border-[#c9a35b]/45 text-[#f7e5be]">
              {nightLogCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => onOpen('will')}
          className="py-2.5 rounded-xl bg-[#c9a35b]/16 border border-[#d5b26b]/55 text-[#f7e7c2] hover:bg-[#c9a35b]/24 font-display text-[11px] font-bold flex items-center justify-center gap-1.5 active:scale-95 transition shadow-inner"
        >
          <FileText className="w-3.5 h-3.5 text-[#f0cf82]" />
          <span>Last Will</span>
        </button>
        <button
          type="button"
          onClick={() => onOpen('guide')}
          className="btn-medieval-stone py-2.5 rounded-xl font-display text-[11px] font-semibold flex items-center justify-center gap-1.5 active:scale-95"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#7fd1ab]" />
          <span>Cronici</span>
        </button>
      </div>
    </nav>
  );
}
