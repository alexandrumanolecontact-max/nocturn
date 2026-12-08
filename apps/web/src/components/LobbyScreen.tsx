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
  AlpineBackdrop,
  MedievalCard,
  MedievalDivider,
  MountainCrest,
  ParchmentScroll,
} from './MedievalChrome';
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
          color: { dark: '#24190f', light: '#f5ebd4' },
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
    <div className="relative min-h-dvh pb-28">
      <AlpineBackdrop scene="home" dimmer />

      {/* Engraved Medieval Top Bar */}
      <header className="sticky top-0 z-20 header-medieval px-4 py-2.5 flex items-center justify-between">
        <button
          type="button"
          onClick={onLeave}
          className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg btn-medieval-stone"
        >
          <LogOut className="w-3.5 h-3.5" />
          Ieși
        </button>

        <div className="flex items-center gap-2">
          <MountainCrest size={26} />
          <div className="font-display font-bold tracking-[0.16em] text-[#f2dfb5] text-sm">
            NOCTURN <span className="text-[#c9a35b]/60">·</span>{' '}
            <span className="text-[#e8c678]">{roomCode}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            audioEngine.unlock();
            onToggleNarrator();
          }}
          className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition ${
            narratorEnabled
              ? 'bg-[#c9a35b]/20 text-[#f5e1b0] border-[#c9a35b]/50'
              : 'btn-medieval-stone opacity-70'
          }`}
          title="Pornește/oprește vocea naratorului pe acest telefon"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{narratorEnabled ? 'Narator ON' : 'Muted'}</span>
        </button>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 pt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Cartographer's Village Map + Cosmetic Plaque */}
        <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-16">
          <TownSquare view={view} mood="lobby" />

          <button
            type="button"
            onClick={() => setShowCustomizer(true)}
            className="w-full max-w-[600px] mx-auto panel-hearth rounded-2xl p-3.5 hover:brightness-110 flex items-center justify-between gap-3 transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex items-end -space-x-2 shrink-0 bg-black/40 px-2.5 py-1.5 rounded-xl border border-[#c9a35b]/30">
                <HouseSprite houseId={me.houseId} size={44} lightsOn />
                <CharacterSprite avatarId={me.avatarId} size={38} />
              </div>
              <div className="text-left min-w-0">
                <div className="font-display text-[10px] uppercase tracking-[0.2em] text-[#e2be72] font-bold">
                  Înfățișarea ta (cosmetic)
                </div>
                <div className="font-display text-sm font-bold text-[#f6ecd7] truncate">
                  {mySkin.nameRo}{' '}
                  <span className="font-serif-medieval italic font-normal text-[#cbbca0]">
                    · {myHouse.nameRo}
                  </span>
                </div>
              </div>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1.5 font-display text-[11px] font-bold uppercase tracking-wider px-3 py-2 rounded-xl btn-medieval-gold">
              <Palette className="w-3.5 h-3.5" />
              Alege
            </span>
          </button>
        </div>

        {/* RIGHT COLUMN: Royal Invitation Parchment, Roster, Chronicle Balance, Settings */}
        <div className="lg:col-span-5 space-y-4 max-w-lg w-full mx-auto lg:max-w-none">
          {/* Royal Parchment Room Code Scroll */}
          <ParchmentScroll
            ruled={false}
            sealTone="crimson"
            sealGlyph="☾"
            className="text-center space-y-2.5"
          >
            <div className="font-display text-[10px] font-bold uppercase tracking-[0.28em] text-[#5e4020]">
              ✦ Invitație în Sat ✦
            </div>
            <div className="font-crest text-4xl sm:text-5xl font-bold tracking-[0.24em] text-[#2a1a0d] pl-[0.24em]">
              {roomCode}
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center gap-1.5 font-display text-[11px] font-bold uppercase tracking-wider px-3.5 py-2 rounded-lg bg-[#2c2015] text-[#f5e7c9] border border-[#7a582a] hover:bg-[#3b2a1c] transition shadow"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copied ? 'Copiat!' : 'Copiază link'}
              </button>
              <button
                type="button"
                onClick={() => setShowQr((s) => !s)}
                className="inline-flex items-center gap-1.5 font-display text-[11px] font-bold uppercase tracking-wider px-3.5 py-2 rounded-lg bg-[#6e1c21] text-[#faece6] border border-[#3d0e11] hover:bg-[#822228] transition shadow"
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
                  className="w-44 h-44 rounded-xl border-2 border-[#6e4f23] shadow-lg"
                />
                <p className="text-[11px] text-[#4c3720] break-all max-w-xs font-mono">
                  {shareUrl}
                </p>
              </div>
            )}
          </ParchmentScroll>

          {/* Villagers Roster Ledger */}
          <MedievalCard variant="stone" className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#e7cf9a]">
                Săteni ({players.length} / 24)
              </h2>
              {isHost && (
                <button
                  type="button"
                  onClick={handleAddBot}
                  className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg btn-medieval-stone"
                >
                  <Bot className="w-3.5 h-3.5 text-[#d5b26b]" />
                  + Bot demo
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {players.map((p, idx) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-xl border transition ${
                    p.id === me.id
                      ? 'bg-[#c9a35b]/14 border-[#d5b26b]/55'
                      : 'bg-black/35 border-[#c9a35b]/16'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <CharacterSprite avatarId={p.avatarId} size={30} className="shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#f5ebd6] truncate flex items-center gap-1">
                        <span className="font-mono text-[10px] text-[#c9a35b]/70">{idx + 1}.</span>
                        <span className="truncate">{p.name}</span>
                        {p.isHost && <Crown className="w-3 h-3 text-[#eab308] shrink-0" />}
                      </div>
                      <div className="font-serif-medieval italic text-[11px] text-[#b9ab92] truncate leading-tight">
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
                      className="text-[#8e8068] hover:text-red-400 p-1 shrink-0"
                      title="Elimină din sat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </MedievalCard>

          {/* Balance & Game Mode Chronicle */}
          <MedievalCard variant="hearth" className="p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-[#e8ca85]">
                <Scale className="w-4 h-4" />
                Balanța Satului
              </div>
              <span className="font-serif-medieval italic text-xs text-[#c2b399]">
                {count < 4 ? 'Preview pt 4 săteni' : `Pentru ${count} săteni`}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/45 border border-[#c9a35b]/25">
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
                      ? 'bg-[#c9a35b]/22 text-[#f9ecd0] border border-[#d5b26b]/55 shadow'
                      : 'text-[#b5a78e]/75 hover:text-[#f1e4c8] disabled:hover:text-[#b5a78e]/75'
                  }`}
                >
                  <div className="font-display text-xs font-bold">{title}</div>
                  <div className="text-[10px] opacity-75">{sub}</div>
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[#87d6b1]">Town: {balanceSummary.townCount} ({townPct}%)</span>
                <span className="text-[#eb8f94]">Mafia: {balanceSummary.mafiaCount} ({mafiaPct}%)</span>
                <span className="text-[#d2a8f7]">Neutral: {balanceSummary.neutralCount}</span>
              </div>
              <div className="h-2.5 rounded-full overflow-hidden flex bg-black/55 border border-[#c9a35b]/30">
                <div style={{ width: `${townPct}%` }} className="bg-[#2c7a5b] transition-all duration-300" />
                <div style={{ width: `${mafiaPct}%` }} className="bg-[#9e262c] transition-all duration-300" />
                <div style={{ width: `${neutralPct}%` }} className="bg-[#7341a3] transition-all duration-300" />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#c2b39a] pt-0.5">
                <span>
                  Mislynch: <strong className="text-[#f4e8ce]">{balanceSummary.mislynchTextRo}</strong>
                </span>
              </div>
              <p className="font-serif-medieval italic text-sm text-[#c7b99f] leading-snug">
                {balanceSummary.noteRo}
              </p>
            </div>

            {isHost && settings.preset !== 'custom' && (
              <>
                {count === 6 && (
                  <label className="flex items-center justify-between gap-3 rounded-xl bg-black/40 border border-[#c9a35b]/20 px-3 py-2.5 text-xs">
                    <span className="text-[#ede1c7]">
                      Variantă 6 jucători: <strong>2 Mafioți</strong> (fără GF/BM)
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.variantSixTwoMafia}
                      onChange={(e) => void patchSettings({ variantSixTwoMafia: e.target.checked })}
                      className="accent-amber-600 w-4 h-4"
                    />
                  </label>
                )}
                {count === 8 && (
                  <label className="flex items-center justify-between gap-3 rounded-xl bg-black/40 border border-[#c9a35b]/20 px-3 py-2.5 text-xs">
                    <span className="text-[#ede1c7]">
                      Variantă 8 jucători: <strong>Fără Jester</strong> (6 Town + 2 Mafia)
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.variantEightRelaxed}
                      onChange={(e) => void patchSettings({ variantEightRelaxed: e.target.checked })}
                      className="accent-amber-600 w-4 h-4"
                    />
                  </label>
                )}
                {count === 12 && (
                  <label className="flex items-center justify-between gap-3 rounded-xl bg-black/40 border border-[#c9a35b]/20 px-3 py-2.5 text-xs">
                    <span className="text-[#ede1c7]">
                      Variantă 12 jucători: <strong>Cu Serial Killer</strong> (3 facțiuni)
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.variantTwelveSK}
                      onChange={(e) => void patchSettings({ variantTwelveSK: e.target.checked })}
                      className="accent-amber-600 w-4 h-4"
                    />
                  </label>
                )}
                {count === 15 && (
                  <label className="flex items-center justify-between gap-3 rounded-xl bg-black/40 border border-[#c9a35b]/20 px-3 py-2.5 text-xs">
                    <span className="text-[#ede1c7]">
                      Variantă 15 jucători: <strong>Fără Serial Killer</strong> (10T + 4M + NE)
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.variantFifteenNoSK}
                      onChange={(e) => void patchSettings({ variantFifteenNoSK: e.target.checked })}
                      className="accent-amber-600 w-4 h-4"
                    />
                  </label>
                )}
              </>
            )}

            <MedievalDivider />

            {settings.preset === 'custom' && isHost ? (
              <div className="space-y-2">
                <div className="text-xs text-[#e7dac0] flex justify-between">
                  <span>
                    Selectează exact <strong>{count}</strong> roluri:
                  </span>
                  <span
                    className={
                      settings.customRoles.length === count
                        ? 'text-[#87d6b1] font-bold'
                        : 'text-[#ebd29b] font-bold'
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
                        className="flex items-center justify-between px-3 py-2 rounded-xl bg-black/40 border border-[#c9a35b]/16"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span>{def.icon}</span>
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded border ${factionBadgeClasses(def.faction)}`}
                          >
                            {def.name}
                          </span>
                          <span className="text-[11px] text-[#9b8d75] truncate">{def.category}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => adjustCustomRole(roleId, -1)}
                            disabled={qty === 0}
                            className="w-7 h-7 rounded-lg btn-medieval-stone font-bold disabled:opacity-30"
                          >
                            −
                          </button>
                          <span className="w-4 text-center text-xs font-mono font-bold">{qty}</span>
                          <button
                            type="button"
                            onClick={() => adjustCustomRole(roleId, 1)}
                            disabled={qty >= def.maxCount}
                            className="w-7 h-7 rounded-lg bg-[#c9a35b]/25 border border-[#c9a35b]/45 text-[#f7e7c0] font-bold disabled:opacity-30"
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
                  className="w-full flex items-center justify-between font-display text-[11px] uppercase tracking-wider text-[#e2cfab] font-bold py-0.5"
                >
                  <span>
                    Lista de {settings.preset === 'ranked' ? 'sloturi' : 'roluri'} (
                    {balanceSummary.slots.length})
                  </span>
                  {showRoles ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showRoles && (
                  <div className="flex flex-wrap gap-1.5 pt-2.5">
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
          </MedievalCard>

          {/* Advanced Timers & Audio Settings */}
          <MedievalCard variant="stone" className="p-4">
            <button
              type="button"
              onClick={() => setShowSettings((s) => !s)}
              className="w-full flex items-center justify-between font-display text-xs font-bold uppercase tracking-[0.18em] text-[#e2cfab]"
            >
              <span className="inline-flex items-center gap-1.5">
                <Settings className="w-4 h-4 text-[#d5b26b]" />
                Timere, Voce & Reguli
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
                    <div className="flex justify-between text-[#dfd1b8]">
                      <span>{label}</span>
                      <span className="font-mono font-bold text-[#e8c678]">{settings[key]}s</span>
                    </div>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      step={step}
                      disabled={!isHost}
                      value={settings[key]}
                      onChange={(e) => void patchSettings({ [key]: Number(e.target.value) })}
                      className="w-full accent-amber-600"
                    />
                  </div>
                ))}

                <div className="grid grid-cols-1 gap-2 pt-2 border-t border-[#c9a35b]/20">
                  <label className="flex items-center justify-between py-1">
                    <span className="text-[#dfd1b8]">Executioner oprește jocul la victorie</span>
                    <input
                      type="checkbox"
                      disabled={!isHost}
                      checked={settings.executionerEndsGame}
                      onChange={(e) =>
                        void patchSettings({ executionerEndsGame: e.target.checked })
                      }
                      className="accent-amber-600 w-4 h-4"
                    />
                  </label>

                  <label className="flex items-center justify-between py-1">
                    <span className="text-[#dfd1b8]">Voce Narator Audio (English)</span>
                    <input
                      type="checkbox"
                      disabled={!isHost}
                      checked={settings.narratorVoice}
                      onChange={(e) => void patchSettings({ narratorVoice: e.target.checked })}
                      className="accent-amber-600 w-4 h-4"
                    />
                  </label>

                  {settings.narratorVoice && (
                    <div className="rounded-xl bg-black/45 border border-[#c9a35b]/25 p-2.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-[#c2b399]">Voce pe acest telefon</span>
                        <button
                          type="button"
                          onClick={() => audioEngine.testVoice()}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#c9a35b]/20 border border-[#c9a35b]/45 text-[#f6e4ba] hover:bg-[#c9a35b]/30 active:scale-95 transition"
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
                        className="w-full input-medieval rounded-lg px-2.5 py-1.5 text-[11px]"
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
                    <span className="text-[#dfd1b8]">Ploaie ambientală noaptea (anti-leak)</span>
                    <input
                      type="checkbox"
                      disabled={!isHost}
                      checked={settings.ambientRain}
                      onChange={(e) => void patchSettings({ ambientRain: e.target.checked })}
                      className="accent-amber-600 w-4 h-4"
                    />
                  </label>

                  <label className="flex items-center justify-between py-1">
                    <span className="text-[#dfd1b8]">Vibrație discretă când e rândul tău</span>
                    <input
                      type="checkbox"
                      disabled={!isHost}
                      checked={settings.vibrateOnWake}
                      onChange={(e) => void patchSettings({ vibrateOnWake: e.target.checked })}
                      className="accent-amber-600 w-4 h-4"
                    />
                  </label>
                </div>
              </div>
            )}
          </MedievalCard>
        </div>
      </main>

      {/* Character & House Guild Customizer Modal */}
      {showCustomizer && (
        <div
          className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-end sm:items-center justify-center"
          onClick={() => setShowCustomizer(false)}
        >
          <div
            className="w-full max-w-xl max-h-[88dvh] panel-hearth rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden animate-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3.5 border-b border-[#c9a35b]/25 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCustTab('avatar')}
                  className={`font-display text-xs font-bold px-3 py-1.5 rounded-lg border inline-flex items-center gap-1.5 ${
                    custTab === 'avatar'
                      ? 'bg-[#c9a35b]/25 text-[#f7e7c0] border-[#d5b26b]/55'
                      : 'text-[#b5a78e] border-transparent'
                  }`}
                >
                  <Palette className="w-3.5 h-3.5" />
                  Personaj (20)
                </button>
                <button
                  type="button"
                  onClick={() => setCustTab('house')}
                  className={`font-display text-xs font-bold px-3 py-1.5 rounded-lg border inline-flex items-center gap-1.5 ${
                    custTab === 'house'
                      ? 'bg-[#c9a35b]/25 text-[#f7e7c0] border-[#d5b26b]/55'
                      : 'text-[#b5a78e] border-transparent'
                  }`}
                >
                  <Home className="w-3.5 h-3.5" />
                  Casă (8)
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomizer(false)}
                className="p-1.5 rounded-lg btn-medieval-stone"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto pb-safe">
              <p className="font-serif-medieval italic text-sm text-[#c9baa0] mb-3">
                Pur cosmetic — <strong>nu</strong> are legătură cu rolul tău secret din meci. Fiecare sătean are un personaj unic.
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
                            ? 'bg-[#c9a35b]/22 border-[#e3c073] shadow-[0_0_20px_rgba(201,163,91,0.22)]'
                            : takenHuman
                              ? 'bg-black/30 border-stone-800 opacity-40 cursor-not-allowed'
                              : 'bg-black/38 border-[#c9a35b]/18 hover:border-[#c9a35b]/50 active:scale-95'
                        }`}
                      >
                        <CharacterSprite avatarId={skin.id} size={58} />
                        <span className="font-display text-[10.5px] font-bold text-[#f5ebd6] mt-1 truncate max-w-full">
                          {skin.nameRo}
                        </span>
                        <span className="text-[9.5px] text-[#b5a78e] truncate max-w-full">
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
                            ? 'bg-[#c9a35b]/22 border-[#e3c073] shadow-[0_0_20px_rgba(201,163,91,0.22)]'
                            : 'bg-black/38 border-[#c9a35b]/18 hover:border-[#c9a35b]/50 active:scale-95'
                        }`}
                      >
                        <HouseSprite houseId={hs.id} size={82} lightsOn />
                        <span className="font-display text-[11px] font-bold text-[#f5ebd6] mt-1.5 text-center">
                          {hs.nameRo}
                        </span>
                        <span className="text-[10px] text-[#b5a78e] text-center">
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

      {/* Fixed Bottom Start Dock */}
      <div className="fixed bottom-0 inset-x-0 z-20 dock-medieval px-4 pt-3 pb-safe">
        <div className="max-w-lg mx-auto">
          {isHost ? (
            <button
              type="button"
              disabled={!balanceSummary.isValid || starting}
              onClick={handleStart}
              className="w-full py-3.5 rounded-xl font-display font-bold tracking-[0.14em] uppercase text-sm btn-medieval-primary flex items-center justify-center gap-2 disabled:opacity-40"
            >
              <Play className="w-4 h-4 fill-current" />
              {starting
                ? 'Se pornește meciul...'
                : balanceSummary.isValid
                  ? `Începe Meciul (${players.length} săteni)`
                  : balanceSummary.validationErrorRo}
            </button>
          ) : (
            <div className="w-full py-3 rounded-xl text-center font-serif-medieval italic text-base text-[#dfd1b5] bg-black/35 border border-[#c9a35b]/25">
              {balanceSummary.isValid
                ? 'Se așteaptă ca hostul să dea semnalul de start...'
                : balanceSummary.validationErrorRo}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
