import { useEffect, useState } from 'react';
import { Compass, Feather, KeyRound, ScrollText, Users } from 'lucide-react';
import { ALL_ROLES } from '@nocturn/engine';
import { audioEngine } from '../lib/audio';
import { loadSavedSession, type SavedSession } from '../lib/socket';
import {
  AlpineBackdrop,
  MedievalCard,
  MedievalDivider,
  MountainCrest,
  WaxSeal,
} from './MedievalChrome';
import { CharacterSprite } from './TownAssets';

interface Props {
  connected: boolean;
  onCreate: (name: string) => Promise<void>;
  onJoin: (roomCode: string, name: string, sessionToken?: string) => Promise<void>;
  error: string | null;
  clearError: () => void;
}

export function HomeScreen({ connected, onCreate, onJoin, error, clearError }: Props) {
  const urlRoom = (() => {
    const params = new URLSearchParams(window.location.search);
    return (params.get('room') ?? '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
  })();

  const [mode, setMode] = useState<'join' | 'create'>(urlRoom ? 'join' : 'create');
  const [name, setName] = useState<string>(() => loadSavedSession()?.name ?? '');
  const [roomCode, setRoomCode] = useState<string>(urlRoom);
  const [busy, setBusy] = useState(false);
  const [slowWake, setSlowWake] = useState(false);
  const [saved] = useState<SavedSession | null>(() => loadSavedSession());

  useEffect(() => {
    if (connected) {
      setSlowWake(false);
      return;
    }
    const id = window.setTimeout(() => setSlowWake(true), 4000);
    return () => window.clearTimeout(id);
  }, [connected]);

  useEffect(() => {
    clearError();
  }, [mode, name, roomCode, clearError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    audioEngine.unlock();
    if (!name.trim() || busy) return;
    setBusy(true);
    try {
      if (mode === 'create') {
        await onCreate(name.trim());
      } else {
        await onJoin(roomCode.trim().toUpperCase(), name.trim());
      }
    } finally {
      setBusy(false);
    }
  };

  const handleResume = async () => {
    if (!saved || busy) return;
    audioEngine.unlock();
    setBusy(true);
    try {
      await onJoin(saved.roomCode, saved.name, saved.sessionToken);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative min-h-dvh flex flex-col items-center justify-center px-5 py-9 overflow-x-hidden">
      <AlpineBackdrop scene="home" />

      <div className="relative z-10 w-full max-w-md space-y-6 animate-card">
        {/* Heraldic Crest & Monumental Title */}
        <header className="text-center space-y-2.5">
          <div className="flex justify-center">
            <MountainCrest size={92} />
          </div>

          <div className="space-y-1">
            <h1 className="font-crest text-4xl sm:text-[2.8rem] font-bold tracking-[0.14em] text-brass-glow leading-none">
              NOCTURN
            </h1>
            <MedievalDivider label="Mafia × Town of Salem" className="max-w-[290px] mx-auto pt-1" />
          </div>

          <p className="font-serif-medieval italic text-base sm:text-lg text-[#e7dbc3]/90 max-w-xs mx-auto leading-snug drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            „Când se lasă ceața peste satul din munți, nimeni nu e cine pare a fi.”
          </p>

          {/* Village Travelers Parade on a subtle stone ridge */}
          <div className="relative pt-1 pointer-events-none">
            <div className="flex items-end justify-center -space-x-2.5">
              <CharacterSprite avatarId={0} size={46} className="opacity-95" />
              <CharacterSprite avatarId={5} size={50} />
              <CharacterSprite avatarId={17} size={56} />
              <CharacterSprite avatarId={7} size={50} flipX />
              <CharacterSprite avatarId={2} size={46} flipX className="opacity-95" />
            </div>
            <div className="h-px w-64 mx-auto -mt-1 bg-gradient-to-r from-transparent via-[#c9a35b]/45 to-transparent" />
          </div>
        </header>

        {/* Saved Session Quick Return */}
        {saved && !urlRoom && (
          <button
            type="button"
            onClick={handleResume}
            disabled={busy || !connected}
            className="w-full panel-hearth rounded-2xl px-4 py-3.5 flex items-center justify-between text-left hover:brightness-110 transition active:scale-[0.99] relative"
          >
            <div className="flex items-center gap-3 min-w-0">
              <WaxSeal tone="gold" glyph="↺" size={34} />
              <div className="min-w-0">
                <div className="font-display text-[10px] uppercase tracking-[0.22em] text-[#e5c57e] font-semibold">
                  Întoarce-te în sat
                </div>
                <div className="text-sm text-[#f5ebd4] truncate mt-0.5">
                  Camera{' '}
                  <span className="font-mono font-bold tracking-[0.22em] text-[#f2d38a]">
                    {saved.roomCode}
                  </span>{' '}
                  · {saved.name}
                </div>
              </div>
            </div>
            <span className="font-display text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg bg-[#c9a35b]/20 text-[#f5e1b0] border border-[#c9a35b]/45 shrink-0">
              Intră
            </span>
          </button>
        )}

        {/* Carved Alpine Slate Entry Ledger */}
        <MedievalCard variant="hearth" className="p-6 space-y-5">
          {/* Engraved Mode Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-black/45 border border-[#c9a35b]/25">
            <button
              type="button"
              onClick={() => setMode('create')}
              className={`py-2.5 rounded-lg font-display text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-1.5 transition ${
                mode === 'create'
                  ? 'bg-gradient-to-b from-[#9c7632]/40 to-[#594017]/40 text-[#f7e7c0] border border-[#d5b26b]/55 shadow'
                  : 'text-[#bfb197]/75 hover:text-[#efe2c4]'
              }`}
            >
              <Feather className="w-3.5 h-3.5" />
              Sat nou
            </button>
            <button
              type="button"
              onClick={() => setMode('join')}
              className={`py-2.5 rounded-lg font-display text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-1.5 transition ${
                mode === 'join'
                  ? 'bg-gradient-to-b from-[#85252b]/45 to-[#4f1317]/45 text-[#fae3e3] border border-[#cf6a6e]/50 shadow'
                  : 'text-[#bfb197]/75 hover:text-[#efe2c4]'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              Intră cu cod
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d9c59d] mb-1.5">
                Numele călătorului
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ex. Andrei"
                maxLength={20}
                autoComplete="nickname"
                className="w-full px-4 py-3.5 rounded-xl input-medieval placeholder:text-[#7e725e] text-base"
              />
            </div>

            {mode === 'join' && (
              <div>
                <label className="block font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d9c59d] mb-1.5">
                  Sigiliul camerei (4 litere)
                </label>
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) =>
                    setRoomCode(
                      e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4),
                    )
                  }
                  placeholder="ABCD"
                  maxLength={4}
                  autoCapitalize="characters"
                  className="w-full px-4 py-3 rounded-xl input-medieval text-center font-display text-2xl font-bold tracking-[0.42em] text-[#f2d694] placeholder:text-[#52493b]"
                />
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-[#471216]/85 border border-[#c95358]/55 px-4 py-3 text-xs text-[#fcd5d5]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={
                !connected ||
                busy ||
                name.trim().length < 2 ||
                (mode === 'join' && roomCode.trim().length < 4)
              }
              className="w-full py-4 rounded-xl font-display font-bold tracking-[0.16em] uppercase text-sm btn-medieval-primary disabled:opacity-40 disabled:pointer-events-none"
            >
              {!connected
                ? 'Se leagă drumul spre sat...'
                : busy
                  ? 'Se deschid porțile...'
                  : mode === 'create'
                    ? 'Întemeiază Camera'
                    : 'Treci de Porți'}
            </button>

            {!connected && slowWake && (
              <p className="font-serif-medieval italic text-sm text-center text-[#ebd29b]/85 leading-snug">
                Serverul se trezește din repaus (hosting gratuit). Prima pornire durează ~30–40 de secunde...
              </p>
            )}
          </form>
        </MedievalCard>

        {/* Three Heraldic Lore Medallions */}
        <div className="grid grid-cols-3 gap-2.5 text-center text-[11px] text-[#cbbca0]">
          <div className="panel-medieval rounded-xl px-2 py-3 space-y-0.5">
            <Users className="w-4 h-4 mx-auto text-[#8bd6b3] mb-1" />
            <div className="font-display font-bold text-[#f3e6cb] text-[11px]">4–24 Săteni</div>
            <div className="text-[10px] text-[#a99b82]">Auto-echilibrat</div>
          </div>
          <div className="panel-medieval rounded-xl px-2 py-3 space-y-0.5">
            <ScrollText className="w-4 h-4 mx-auto text-[#e3c073] mb-1" />
            <div className="font-display font-bold text-[#f3e6cb] text-[11px]">
              {ALL_ROLES.length} Roluri
            </div>
            <div className="text-[10px] text-[#a99b82]">6 grupuri Invest</div>
          </div>
          <div className="panel-medieval rounded-xl px-2 py-3 space-y-0.5">
            <Compass className="w-4 h-4 mx-auto text-[#d4a3f5] mb-1" />
            <div className="font-display font-bold text-[#f3e6cb] text-[11px]">Față în față</div>
            <div className="text-[10px] text-[#a99b82]">Narator EN · OLED</div>
          </div>
        </div>
      </div>
    </div>
  );
}
