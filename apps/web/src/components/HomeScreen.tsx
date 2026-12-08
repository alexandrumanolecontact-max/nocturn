import { useEffect, useState } from 'react';
import { Flame, KeyRound, Moon, Sparkles, Users } from 'lucide-react';
import { audioEngine } from '../lib/audio';
import { loadSavedSession, type SavedSession } from '../lib/socket';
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
    <div className="min-h-dvh bg-noir flex flex-col items-center justify-center px-5 py-10">
      <div className="w-full max-w-md space-y-7 animate-card">
        {/* Emblem */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-red-950/90 to-stone-950 border border-amber-500/40 shadow-[0_0_40px_rgba(220,38,38,0.22)] relative">
            <Moon className="w-10 h-10 text-amber-400" strokeWidth={1.7} />
            <Flame className="w-5 h-5 text-red-500 absolute -top-1.5 -right-1.5 drop-shadow" />
          </div>
          <div>
            <h1 className="font-display text-4xl font-extrabold tracking-[0.14em] text-amber-100">
              NOCTURN
            </h1>
            <p className="text-xs uppercase tracking-[0.26em] text-amber-400/80 mt-1">
              Mafia × Town of Salem
            </p>
          </div>
          <p className="text-sm text-stone-400 max-w-xs mx-auto leading-relaxed">
            Joc social față în față cu prietenii. Telefonul este moderatorul, ruleta și carnețelul tău secret.
          </p>
          {/* Illustrated character parade preview */}
          <div className="flex items-end justify-center -space-x-2 pt-2 pointer-events-none">
            <CharacterSprite avatarId={0} size={44} className="opacity-90" />
            <CharacterSprite avatarId={5} size={48} />
            <CharacterSprite avatarId={17} size={54} />
            <CharacterSprite avatarId={3} size={48} flipX />
            <CharacterSprite avatarId={2} size={44} flipX className="opacity-90" />
          </div>
        </div>

        {/* Saved session quick resume */}
        {saved && !urlRoom && (
          <button
            type="button"
            onClick={handleResume}
            disabled={busy || !connected}
            className="w-full card-noir rounded-2xl p-4 flex items-center justify-between text-left border-amber-500/40 hover:border-amber-400/70 transition active:scale-[0.99]"
          >
            <div>
              <div className="text-[11px] uppercase tracking-widest text-amber-400 font-semibold">
                Revino în cameră
              </div>
              <div className="text-sm text-stone-100 mt-0.5">
                Camera <span className="font-mono font-bold tracking-widest text-amber-300">{saved.roomCode}</span> · {saved.name}
              </div>
            </div>
            <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-200 border border-amber-500/40">
              Intră
            </span>
          </button>
        )}

        {/* Main Card */}
        <div className="card-noir rounded-3xl p-6 shadow-2xl space-y-5">
          {/* Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-black/50 border border-stone-800">
            <button
              type="button"
              onClick={() => setMode('create')}
              className={`py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition ${
                mode === 'create'
                  ? 'bg-gradient-to-b from-amber-500/25 to-amber-600/15 text-amber-200 border border-amber-500/40 shadow'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Cameră nouă
            </button>
            <button
              type="button"
              onClick={() => setMode('join')}
              className={`py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition ${
                mode === 'join'
                  ? 'bg-gradient-to-b from-red-600/30 to-red-800/20 text-red-100 border border-red-500/40 shadow'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <KeyRound className="w-4 h-4" />
              Intră cu cod
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1.5">
                Numele tău
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ex. Andrei"
                maxLength={20}
                autoComplete="nickname"
                className="w-full px-4 py-3.5 rounded-xl bg-black/55 border border-stone-700/80 text-stone-100 placeholder:text-stone-600 focus:outline-none focus:border-amber-400/70 transition text-base"
              />
            </div>

            {mode === 'join' && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1.5">
                  Codul camerei (4 litere)
                </label>
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) =>
                    setRoomCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4))
                  }
                  placeholder="ABCD"
                  maxLength={4}
                  autoCapitalize="characters"
                  className="w-full px-4 py-3.5 rounded-xl bg-black/55 border border-stone-700/80 text-center font-mono text-2xl font-bold tracking-[0.4em] text-amber-200 placeholder:text-stone-700 focus:outline-none focus:border-red-400/70 transition"
                />
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-red-950/70 border border-red-500/45 px-4 py-3 text-sm text-red-200">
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
              className="w-full py-4 rounded-xl font-display font-bold tracking-wider text-base bg-gradient-to-r from-red-800 via-red-700 to-amber-700 text-amber-50 border border-amber-400/40 shadow-lg shadow-red-950/50 hover:brightness-110 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none transition"
            >
              {!connected
                ? 'Se conectează la server...'
                : busy
                  ? 'Se încarcă...'
                  : mode === 'create'
                    ? 'Creează Camera'
                    : 'Intră în Joc'}
            </button>

            {!connected && slowWake && (
              <p className="text-[11px] text-center text-amber-300/80 leading-snug">
                Serverul se trezește din repaus (hosting gratuit). Prima pornire durează ~30–40 de secunde...
              </p>
            )}
          </form>
        </div>

        {/* Highlights */}
        <div className="grid grid-cols-3 gap-2.5 text-center text-[11px] text-stone-400">
          <div className="rounded-xl bg-stone-900/60 border border-stone-800/80 px-2 py-3">
            <Users className="w-4 h-4 mx-auto text-emerald-400 mb-1" />
            <div className="font-semibold text-stone-200">4–24 jucători</div>
            <div>Auto-echilibrat</div>
          </div>
          <div className="rounded-xl bg-stone-900/60 border border-stone-800/80 px-2 py-3">
            <div className="text-base leading-none mb-1">🎭</div>
            <div className="font-semibold text-stone-200">18 roluri</div>
            <div>6 grupuri Invest</div>
          </div>
          <div className="rounded-xl bg-stone-900/60 border border-stone-800/80 px-2 py-3">
            <div className="text-base leading-none mb-1">🎙️</div>
            <div className="font-semibold text-stone-200">Narator EN</div>
            <div>+ OLED noaptea</div>
          </div>
        </div>
      </div>
    </div>
  );
}
