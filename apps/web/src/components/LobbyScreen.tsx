import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Bot,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Crown,
  Home,
  LogOut,
  Palette,
  Play,
  QrCode,
  Scale,
  Settings,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {
  ALL_ROLES,
  ROLES,
  type ClientGameView,
  type GameSettings,
  type PresetMode,
  type RoleId,
} from '@nocturn/engine';
import { audioEngine, type VoiceOption } from '../lib/audio';
import { emitAck } from '../lib/socket';
import { factionBadgeClasses } from '../lib/ui';
import {
  CHARACTER_SKINS,
  CharacterSprite,
  HOUSE_STYLES,
  HouseSprite,
} from './TownAssets';
import { TownSquare } from './TownSquare';

interface Props {
  view: ClientGameView;
  onLeave: () => void;
  onError: (msg: string) => void;
  narratorEnabled: boolean;
  onToggleNarrator: () => void;
}

export function LobbyScreen({
  view,
  onLeave,
  onError,
  narratorEnabled,
  onToggleNarrator,
}: Props) {
  const { me, players, settings, balanceSummary, roomCode } = view;
  const isHost = me.isHost;

  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [qrUrl, setQrUrl] = useState<string>('');
  const [shareUrl, setShareUrl] = useState<string>('');
  const [showSettings, setShowSettings] = useState(false);
  const [showRoles, setShowRoles] = useState(true);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [custTab, setCustTab] = useState<'avatar' | 'house'>('avatar');
  const [starting, setStarting] = useState(false);
  const [voices, setVoices] = useState<VoiceOption[]>(() => audioEngine.getEnglishVoices());
  const [selectedVoice, setSelectedVoice] = useState<string>(() =>
    audioEngine.getPreferredVoiceName(),
  );

  useEffect(() => {
    return audioEngine.onVoicesChange(() => {
      setVoices(audioEngine.getEnglishVoices());
    });
  }, []);

  // Build scannable LAN QR link if opened via localhost
  useEffect(() => {
    let active = true;
    const buildUrl = async () => {
      let origin = window.location.origin;
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        try {
          const resp = await fetch('/api/network-info');
          if (resp.ok) {
            const info = (await resp.json()) as { lanIps?: string[] };
            if (info.lanIps && info.lanIps.length > 0) {
              const port = window.location.port ? `:${window.location.port}` : '';
              origin = `${window.location.protocol}//${info.lanIps[0]}${port}`;
            }
          }
        } catch {
          // ignore
        }
      }
      const url = `${origin}/?room=${roomCode}`;
      if (!active) return;
      setShareUrl(url);
      try {
        const dataUrl = await QRCode.toDataURL(url, {
          width: 240,
          margin: 2,
          color: { dark: '#11141d', light: '#f5ebd4' },
        });
        if (active) setQrUrl(dataUrl);
      } catch {
        // ignore
      }
    };
    void buildUrl();
    return () => {
      active = false;
    };
  }, [roomCode]);

  const patchSettings = async (patch: Partial<GameSettings>) => {
    if (!isHost) return;
    try {
      await emitAck('room:settings', patch);
    } catch (e) {
      onError(e instanceof Error ? e.message : 'Eroare la actualizarea setărilor.');
    }
  };

  const pickAppearance = async (payload: { avatarId?: number; houseId?: number }) => {
    try {
      await emitAck('player:appearance', payload);
    } catch (e) {
      onError(e instanceof Error ? e.message : 'Nu s-a putut schimba aspectul.');
    }
  };

  const switchPreset = (preset: PresetMode) => {
    if (!isHost) return;
    if (preset === 'custom' && settings.customRoles.length === 0) {
      const seeded: RoleId[] = balanceSummary.slots
        .map((s) => s.role)
        .filter((r): r is RoleId => Boolean(r));
      void patchSettings({
        preset: 'custom',
        customRoles: seeded.length > 0 ? seeded : ['doctor', 'investigator', 'escort', 'mafioso'],
      });
      return;
    }
    void patchSettings({ preset });
  };

  const adjustCustomRole = (role: RoleId, delta: 1 | -1) => {
    if (!isHost) return;
    const list = [...settings.customRoles];
    if (delta === 1) {
      const def = ROLES[role];
      const existing = list.filter((r) => r === role).length;
      if (existing >= def.maxCount) return;
      list.push(role);
    } else {
      const idx = list.lastIndexOf(role);
      if (idx >= 0) list.splice(idx, 1);
    }
    void patchSettings({ customRoles: list });
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl || roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleStart = async () => {
    audioEngine.unlock();
    setStarting(true);
    try {
      await emitAck('game:start');
    } catch (e) {
      onError(e instanceof Error ? e.message : 'Nu s-a putut porni meciul.');
    } finally {
      setStarting(false);
    }
  };

  const handleAddBot = async () => {
    try {
      await emitAck('room:add_bot');
    } catch (e) {
      onError(e instanceof Error ? e.message : 'Eroare la adăugarea botului.');
    }
  };

  const totalPreview = Math.max(
    1,
    balanceSummary.townCount + balanceSummary.mafiaCount + balanceSummary.neutralCount,
  );
  const townPct = Math.round((balanceSummary.townCount / totalPreview) * 100);
  const mafiaPct = Math.round((balanceSummary.mafiaCount / totalPreview) * 100);
  const neutralPct = Math.max(0, 100 - townPct - mafiaPct);

  const count = players.length;
  const mySkin = CHARACTER_SKINS[me.avatarId % CHARACTER_SKINS.length];
  const myHouse = HOUSE_STYLES[me.houseId % HOUSE_STYLES.length];

  return (
    <div className="min-h-dvh bg-noir pb-28">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-[#080a0f]/90 backdrop-blur-md border-b border-amber-500/15 px-4 py-3 flex items-center justify-between">
        <button
          type="button"
          onClick={onLeave}
          className="inline-flex items-center gap-1.5 text-xs text-stone-400 hover:text-stone-100 px-2.5 py-1.5 rounded-lg bg-stone-900/80 border border-stone-800"
        >
          <LogOut className="w-3.5 h-3.5" />
          Ieși
        </button>
        <div className="font-display font-bold tracking-[0.16em] text-amber-200 text-sm">
          NOCTURN · <span className="font-mono text-amber-400">{roomCode}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.unlock();
            onToggleNarrator();
          }}
          className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition ${
            narratorEnabled
              ? 'bg-amber-500/20 text-amber-200 border-amber-500/40'
              : 'bg-stone-900/80 text-stone-400 border-stone-800'
          }`}
          title="Pornește/oprește vocea naratorului pe acest telefon"
        >
          <Volume2 className="w-3.5 h-3.5" />
          {narratorEnabled ? 'Narator ON' : 'Muted'}
        </button>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Live Town Square Preview + My Character Customizer Card */}
        <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-16">
          <TownSquare view={view} mood="lobby" />

          {/* My Character & House bar */}
          <button
            type="button"
            onClick={() => setShowCustomizer(true)}
            className="w-full max-w-[580px] mx-auto card-noir rounded-2xl p-3.5 border-amber-500/35 hover:border-amber-400/70 flex items-center justify-between gap-3 transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex items-end -space-x-2 shrink-0 bg-black/40 px-2 py-1 rounded-xl border border-stone-800">
                <HouseSprite houseId={me.houseId} size={42} lightsOn />
                <CharacterSprite avatarId={me.avatarId} size={36} />
              </div>
              <div className="text-left min-w-0">
                <div className="text-[10px] uppercase tracking-widest text-amber-400 font-bold">
                  Aspectul tău (cosmetic)
                </div>
                <div className="text-sm font-semibold text-stone-100 truncate">
                  {mySkin.nameRo} · <span className="text-stone-400 font-normal">{myHouse.nameRo}</span>
                </div>
              </div>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-amber-500/20 border border-amber-500/45 text-amber-200">
              <Palette className="w-3.5 h-3.5" />
              Schimbă
            </span>
          </button>
        </div>

        {/* RIGHT COLUMN: Code/QR, Players, Mode & Auto-Balance, Settings */}
        <div className="lg:col-span-5 space-y-4 max-w-lg w-full mx-auto lg:max-w-none">
          {/* Room Code Card */}
          <section className="card-noir rounded-3xl p-5 text-center space-y-3">
            <div className="text-[11px] uppercase tracking-[0.25em] text-stone-400">
              Codul camerei
            </div>
            <div className="font-mono text-4xl sm:text-5xl font-extrabold tracking-[0.28em] text-amber-300 pl-[0.28em]">
              {roomCode}
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-stone-900 border border-stone-700 text-stone-200 hover:border-amber-500/50 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Link copiat!' : 'Copiază link'}
              </button>
              <button
                type="button"
                onClick={() => setShowQr((s) => !s)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-200 hover:bg-amber-500/25 transition"
              >
                <QrCode className="w-3.5 h-3.5" />
                {showQr ? 'Ascunde QR' : 'Cod QR'}
              </button>
            </div>
            {showQr && qrUrl && (
              <div className="pt-3 flex flex-col items-center gap-2 animate-card">
                <img
                  src={qrUrl}
                  alt={`QR camera ${roomCode}`}
                  className="w-44 h-44 rounded-2xl border-2 border-amber-400/50 shadow-xl"
                />
                <p className="text-[11px] text-stone-400 break-all max-w-xs">{shareUrl}</p>
              </div>
            )}
          </section>

          {/* Players Roster */}
          <section className="card-noir rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-widest text-stone-300">
                Jucători ({players.length} / 24)
              </h2>
              {isHost && (
                <button
                  type="button"
                  onClick={handleAddBot}
                  className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-stone-900 border border-stone-700/80 text-stone-300 hover:text-amber-200 hover:border-amber-500/40 transition"
                >
                  <Bot className="w-3.5 h-3.5" />
                  + Bot demo
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {players.map((p, idx) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-xl border ${
                    p.id === me.id
                      ? 'bg-amber-500/10 border-amber-500/35'
                      : 'bg-black/35 border-stone-800/90'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <CharacterSprite avatarId={p.avatarId} size={30} className="shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-stone-100 truncate flex items-center gap-1">
                        <span className="font-mono text-[10px] text-stone-500">{idx + 1}.</span>
                        <span className="truncate">{p.name}</span>
                        {p.isHost && <Crown className="w-3 h-3 text-amber-400 shrink-0" />}
                      </div>
                      <div className="text-[10px] text-stone-400 truncate leading-tight">
                        {!p.connected && !p.isBot
                          ? 'Deconectat'
                          : CHARACTER_SKINS[p.avatarId % CHARACTER_SKINS.length].nameRo}
                        {p.isBot ? ' · bot' : ''}
                      </div>
                    </div>
                  </div>
                  {isHost && p.id !== me.id && (
                    <button
                      type="button"
                      onClick={() => void emitAck('room:kick', { targetId: p.id })}
                      className="text-stone-500 hover:text-red-400 p-1 shrink-0"
                      title="Elimină din cameră"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Mode & Auto-Balance Preview */}
          <section className="card-noir rounded-3xl p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-300">
                <Scale className="w-4 h-4" />
                Echilibrare & Mod
              </div>
              <span className="text-[11px] text-stone-400">
                {count < 4 ? 'Preview pt 4 juc.' : `Pentru ${count} juc.`}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/50 border border-stone-800">
              {(
                [
                  ['classic', 'Clasic', 'Roluri fixe'],
                  ['ranked', 'Ranked', 'Sloturi Random'],
                  ['custom', 'Custom', 'Alegi tu'],
                ] as const
              ).map(([key, title, sub]) => (
                <button
                  key={key}
                  type="button"
                  disabled={!isHost}
                  onClick={() => switchPreset(key)}
                  className={`py-2 px-1 rounded-lg text-center transition ${
                    settings.preset === key
                      ? 'bg-amber-500/20 text-amber-100 border border-amber-500/45'
                      : 'text-stone-400 hover:text-stone-200 disabled:hover:text-stone-400'
                  }`}
                >
                  <div className="text-xs font-bold">{title}</div>
                  <div className="text-[10px] opacity-75">{sub}</div>
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-emerald-400">Town: {balanceSummary.townCount} ({townPct}%)</span>
                <span className="text-red-400">Mafia: {balanceSummary.mafiaCount} ({mafiaPct}%)</span>
                <span className="text-purple-400">Neutral: {balanceSummary.neutralCount}</span>
              </div>
              <div className="h-2.5 rounded-full overflow-hidden flex bg-stone-900 border border-stone-800">
                <div style={{ width: `${townPct}%` }} className="bg-emerald-500 transition-all duration-300" />
                <div style={{ width: `${mafiaPct}%` }} className="bg-red-600 transition-all duration-300" />
                <div style={{ width: `${neutralPct}%` }} className="bg-purple-500 transition-all duration-300" />
              </div>
              <div className="flex items-center justify-between text-[11px] text-stone-400 pt-0.5">
                <span>Mislynch: <strong className="text-stone-200">{balanceSummary.mislynchTextRo}</strong></span>
                {balanceSummary.noKillNight1Active && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-medium">
                    N1 fără crimă
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-400 leading-snug">{balanceSummary.noteRo}</p>
            </div>

            {isHost && settings.preset !== 'custom' && (
              <>
                {count === 6 && (
                  <label className="flex items-center justify-between gap-3 rounded-xl bg-black/40 border border-stone-800 px-3 py-2.5 text-xs">
                    <span className="text-stone-200">Variantă 6 jucători: <strong>2 Mafioți</strong> (fără GF/BM, fără kill N1)</span>
                    <input
                      type="checkbox"
                      checked={settings.variantSixTwoMafia}
                      onChange={(e) => void patchSettings({ variantSixTwoMafia: e.target.checked })}
                      className="accent-amber-500 w-4 h-4"
                    />
                  </label>
                )}
                {count === 8 && (
                  <label className="flex items-center justify-between gap-3 rounded-xl bg-black/40 border border-stone-800 px-3 py-2.5 text-xs">
                    <span className="text-stone-200">Variantă 8 jucători: <strong>Fără Jester</strong> (6 Town + 2 Mafia)</span>
                    <input
                      type="checkbox"
                      checked={settings.variantEightRelaxed}
                      onChange={(e) => void patchSettings({ variantEightRelaxed: e.target.checked })}
                      className="accent-amber-500 w-4 h-4"
                    />
                  </label>
                )}
                {count === 12 && (
                  <label className="flex items-center justify-between gap-3 rounded-xl bg-black/40 border border-stone-800 px-3 py-2.5 text-xs">
                    <span className="text-stone-200">Variantă 12 jucători: <strong>Cu Serial Killer</strong> (3 facțiuni)</span>
                    <input
                      type="checkbox"
                      checked={settings.variantTwelveSK}
                      onChange={(e) => void patchSettings({ variantTwelveSK: e.target.checked })}
                      className="accent-amber-500 w-4 h-4"
                    />
                  </label>
                )}
                {count === 15 && (
                  <label className="flex items-center justify-between gap-3 rounded-xl bg-black/40 border border-stone-800 px-3 py-2.5 text-xs">
                    <span className="text-stone-200">Variantă 15 jucători: <strong>Fără Serial Killer</strong> (10T + 4M + NE)</span>
                    <input
                      type="checkbox"
                      checked={settings.variantFifteenNoSK}
                      onChange={(e) => void patchSettings({ variantFifteenNoSK: e.target.checked })}
                      className="accent-amber-500 w-4 h-4"
                    />
                  </label>
                )}
              </>
            )}

            {settings.preset === 'custom' && isHost ? (
              <div className="space-y-2 pt-1">
                <div className="text-xs text-stone-300 flex justify-between">
                  <span>Selectează exact <strong>{count}</strong> roluri:</span>
                  <span
                    className={
                      settings.customRoles.length === count ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'
                    }
                  >
                    {settings.customRoles.length} / {count}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-1.5 max-h-60 overflow-y-auto pr-1">
                  {ALL_ROLES.map((roleId) => {
                    const def = ROLES[roleId];
                    const qty = settings.customRoles.filter((r) => r === roleId).length;
                    return (
                      <div
                        key={roleId}
                        className="flex items-center justify-between px-3 py-2 rounded-xl bg-black/40 border border-stone-800/90"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span>{def.icon}</span>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${factionBadgeClasses(def.faction)}`}>
                            {def.name}
                          </span>
                          <span className="text-[11px] text-stone-500 truncate">{def.category}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => adjustCustomRole(roleId, -1)}
                            disabled={qty === 0}
                            className="w-7 h-7 rounded-lg bg-stone-800 text-stone-200 font-bold disabled:opacity-30"
                          >
                            −
                          </button>
                          <span className="w-4 text-center text-xs font-mono font-bold">{qty}</span>
                          <button
                            type="button"
                            onClick={() => adjustCustomRole(roleId, 1)}
                            disabled={qty >= def.maxCount}
                            className="w-7 h-7 rounded-lg bg-amber-600/30 border border-amber-500/40 text-amber-100 font-bold disabled:opacity-30"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  onClick={() => setShowRoles((s) => !s)}
                  className="w-full flex items-center justify-between text-xs text-stone-300 font-semibold py-1"
                >
                  <span>Lista de {settings.preset === 'ranked' ? 'sloturi' : 'roluri'} ({balanceSummary.slots.length})</span>
                  {showRoles ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showRoles && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {balanceSummary.slots.map((slot) => (
                      <span
                        key={slot.id}
                        className={`text-xs font-medium px-2.5 py-1 rounded-lg border ${factionBadgeClasses(slot.faction)}`}
                      >
                        {slot.role ? `${ROLES[slot.role].icon} ` : ''}
                        {slot.labelRo}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Advanced Timers & Audio Settings */}
          <section className="card-noir rounded-3xl p-4">
            <button
              type="button"
              onClick={() => setShowSettings((s) => !s)}
              className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-widest text-stone-300"
            >
              <span className="inline-flex items-center gap-1.5">
                <Settings className="w-4 h-4 text-amber-400" />
                Timere, Audio & Reguli
              </span>
              {showSettings ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showSettings && (
              <div className="pt-4 space-y-3 text-xs">
                {(
                  [
                    ['Înainte de somn (Will)', 'preNightSeconds', 5, 45, 5],
                    ['Faza Mafia (noaptea)', 'mafiaNightSeconds', 15, 75, 5],
                    ['Faza per rol Town', 'roleNightSeconds', 6, 25, 2],
                    ['Discuție ziua', 'dayDiscussionSeconds', 60, 360, 30],
                    ['Apărare acuzat', 'defenseSeconds', 15, 60, 5],
                    ['Vot judecată', 'judgementSeconds', 10, 45, 5],
                  ] as const
                ).map(([label, key, min, max, step]) => (
                  <div key={key} className="space-y-1">
                    <div className="flex justify-between text-stone-300">
                      <span>{label}</span>
                      <span className="font-mono font-bold text-amber-300">{settings[key]}s</span>
                    </div>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      step={step}
                      disabled={!isHost}
                      value={settings[key]}
                      onChange={(e) => void patchSettings({ [key]: Number(e.target.value) })}
                      className="w-full accent-amber-500"
                    />
                  </div>
                ))}

                <div className="grid grid-cols-1 gap-2 pt-2 border-t border-stone-800">
                  <div className="flex items-center justify-between">
                    <span className="text-stone-300">Noaptea 1 fără crimă</span>
                    <select
                      disabled={!isHost}
                      value={settings.noKillNight1}
                      onChange={(e) =>
                        void patchSettings({
                          noKillNight1: e.target.value as GameSettings['noKillNight1'],
                        })
                      }
                      className="bg-black/60 border border-stone-700 rounded-lg px-2.5 py-1.5 text-stone-200"
                    >
                      <option value="auto">Auto (la 4 juc.)</option>
                      <option value="always">Mereu fără kill N1</option>
                      <option value="never">Niciodată (kill din N1)</option>
                    </select>
                  </div>

                  <label className="flex items-center justify-between py-1">
                    <span className="text-stone-300">Executioner oprește jocul la victorie</span>
                    <input
                      type="checkbox"
                      disabled={!isHost}
                      checked={settings.executionerEndsGame}
                      onChange={(e) =>
                        void patchSettings({ executionerEndsGame: e.target.checked })
                      }
                      className="accent-amber-500 w-4 h-4"
                    />
                  </label>

                  <label className="flex items-center justify-between py-1">
                    <span className="text-stone-300">Voce Narator Audio (English)</span>
                    <input
                      type="checkbox"
                      disabled={!isHost}
                      checked={settings.narratorVoice}
                      onChange={(e) => void patchSettings({ narratorVoice: e.target.checked })}
                      className="accent-amber-500 w-4 h-4"
                    />
                  </label>

                  {settings.narratorVoice && (
                    <div className="rounded-xl bg-black/45 border border-stone-800 p-2.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-stone-400">Voce pe acest telefon</span>
                        <button
                          type="button"
                          onClick={() => audioEngine.testVoice()}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-200 hover:bg-amber-500/30 active:scale-95 transition"
                        >
                          <Volume2 className="w-3 h-3" />
                          Testează vocea
                        </button>
                      </div>
                      <select
                        value={selectedVoice}
                        onChange={(e) => {
                          setSelectedVoice(e.target.value);
                          audioEngine.setPreferredVoiceName(e.target.value);
                        }}
                        className="w-full bg-stone-950 border border-stone-700 rounded-lg px-2.5 py-1.5 text-[11px] text-stone-200"
                      >
                        <option value="">Auto — cea mai clară voce EN</option>
                        {voices.map((v) => (
                          <option key={v.name} value={v.name}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <label className="flex items-center justify-between py-1">
                    <span className="text-stone-300">Ploaie ambientală noaptea (anti-leak)</span>
                    <input
                      type="checkbox"
                      disabled={!isHost}
                      checked={settings.ambientRain}
                      onChange={(e) => void patchSettings({ ambientRain: e.target.checked })}
                      className="accent-amber-500 w-4 h-4"
                    />
                  </label>

                  <label className="flex items-center justify-between py-1">
                    <span className="text-stone-300">Vibrație discretă când e rândul tău</span>
                    <input
                      type="checkbox"
                      disabled={!isHost}
                      checked={settings.vibrateOnWake}
                      onChange={(e) => void patchSettings({ vibrateOnWake: e.target.checked })}
                      className="accent-amber-500 w-4 h-4"
                    />
                  </label>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Character & House Customizer Modal */}
      {showCustomizer && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center"
          onClick={() => setShowCustomizer(false)}
        >
          <div
            className="w-full max-w-xl max-h-[88dvh] bg-[#12151f] border-t sm:border border-amber-500/40 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden animate-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3.5 border-b border-stone-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCustTab('avatar')}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg border inline-flex items-center gap-1.5 ${
                    custTab === 'avatar'
                      ? 'bg-amber-500/20 text-amber-200 border-amber-500/45'
                      : 'text-stone-400 border-transparent'
                  }`}
                >
                  <Palette className="w-3.5 h-3.5" />
                  Personaj (20)
                </button>
                <button
                  type="button"
                  onClick={() => setCustTab('house')}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg border inline-flex items-center gap-1.5 ${
                    custTab === 'house'
                      ? 'bg-amber-500/20 text-amber-200 border-amber-500/45'
                      : 'text-stone-400 border-transparent'
                  }`}
                >
                  <Home className="w-3.5 h-3.5" />
                  Casă (8)
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomizer(false)}
                className="p-1.5 rounded-lg bg-stone-800 text-stone-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto pb-safe">
              <p className="text-[11px] text-stone-400 mb-3">
                Pur cosmetic — <strong>nu</strong> are legătură cu rolul tău secret din meci! Fiecare jucător are un personaj unic.
              </p>

              {custTab === 'avatar' ? (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {CHARACTER_SKINS.map((skin) => {
                    const isMine = me.avatarId === skin.id;
                    const takenHuman = players.find(
                      (p) => p.id !== me.id && !p.isBot && p.avatarId === skin.id,
                    );
                    return (
                      <button
                        key={skin.id}
                        type="button"
                        disabled={Boolean(takenHuman) && players.length <= CHARACTER_SKINS.length}
                        onClick={() => void pickAppearance({ avatarId: skin.id })}
                        className={`flex flex-col items-center p-2.5 rounded-2xl border transition ${
                          isMine
                            ? 'bg-amber-500/20 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.2)]'
                            : takenHuman
                              ? 'bg-black/30 border-stone-800 opacity-40 cursor-not-allowed'
                              : 'bg-black/40 border-stone-800 hover:border-amber-500/40 active:scale-95'
                        }`}
                      >
                        <CharacterSprite avatarId={skin.id} size={58} />
                        <span className="text-[11px] font-bold text-stone-100 mt-1 truncate max-w-full">
                          {skin.nameRo}
                        </span>
                        <span className="text-[9.5px] text-stone-400 truncate max-w-full">
                          {takenHuman ? `Luat: ${takenHuman.name}` : skin.taglineRo}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {HOUSE_STYLES.map((hs) => {
                    const isMine = me.houseId === hs.id;
                    return (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() => void pickAppearance({ houseId: hs.id })}
                        className={`flex flex-col items-center p-3 rounded-2xl border transition ${
                          isMine
                            ? 'bg-amber-500/20 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.2)]'
                            : 'bg-black/40 border-stone-800 hover:border-amber-500/40 active:scale-95'
                        }`}
                      >
                        <HouseSprite houseId={hs.id} size={82} lightsOn />
                        <span className="text-xs font-bold text-stone-100 mt-1.5 text-center">
                          {hs.nameRo}
                        </span>
                        <span className="text-[10px] text-stone-400 text-center">
                          {hs.taglineRo}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Start Button */}
      <div className="fixed bottom-0 inset-x-0 z-20 bg-gradient-to-t from-[#080a0f] via-[#080a0f]/95 to-transparent px-4 pt-6 pb-safe">
        <div className="max-w-lg mx-auto">
          {isHost ? (
            <button
              type="button"
              disabled={!balanceSummary.isValid || starting}
              onClick={handleStart}
              className="w-full py-4 rounded-2xl font-display font-bold tracking-wider text-base bg-gradient-to-r from-red-800 via-red-700 to-amber-700 text-amber-50 border border-amber-400/50 shadow-xl shadow-red-950/60 flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] disabled:opacity-40 transition"
            >
              <Play className="w-5 h-5 fill-current" />
              {starting
                ? 'Se pornește ruleta...'
                : balanceSummary.isValid
                  ? `Învârte Ruleta (${players.length} jucători)`
                  : balanceSummary.validationErrorRo}
            </button>
          ) : (
            <div className="w-full py-3.5 rounded-2xl text-center text-sm text-stone-300 card-noir border-amber-500/25">
              {balanceSummary.isValid
                ? 'Se așteaptă ca hostul să pornească ruleta...'
                : balanceSummary.validationErrorRo}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
