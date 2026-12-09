import { useCallback, useEffect, useRef, useState } from 'react';
import type { ClientGameView } from '@nocturn/engine';
import { LogOut, Volume2, VolumeX, WifiOff } from 'lucide-react';
import { audioEngine } from './lib/audio';
import { emitAck, getSocket, loadSavedSession, saveSession } from './lib/socket';
import { HomeScreen } from './components/HomeScreen';
import { LobbyScreen } from './components/LobbyScreen';
import { RoleRevealScreen } from './components/RoleRevealScreen';
import { NightScreen } from './components/NightScreen';
import { MorningScreen } from './components/MorningScreen';
import { DayScreen } from './components/DayScreen';
import { GameOverScreen } from './components/GameOverScreen';
import { MedievalCard, MedievalDivider, WaxSeal } from './components/MedievalChrome';
import {
  GameBottomBar,
  GuideDrawer,
  RoleModal,
  WillDrawer,
  type ActiveDrawer,
} from './components/Drawers';

export function App() {
  const [connected, setConnected] = useState(false);
  const [view, setView] = useState<ClientGameView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [drawer, setDrawer] = useState<ActiveDrawer>('none');
  const [confirmExit, setConfirmExit] = useState(false);
  const [mafiaTeamHidden, setMafiaTeamHidden] = useState(false);
  const [narratorOverride, setNarratorOverride] = useState<boolean | null>(null);

  // Local instant-response buffers for Will, Death Note, and private claim notes
  const [willText, setWillText] = useState('');
  const [deathNoteText, setDeathNoteText] = useState('');
  const [keepDeathNote, setKeepDeathNote] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const willSyncRef = useRef<number | null>(null);
  const dnSyncRef = useRef<number | null>(null);
  const lastCueIdRef = useRef<number>(0);
  const wasMyTurnRef = useRef<boolean>(false);
  const syncedGameKeyRef = useRef<string>('');

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  // Socket lifecycle & automatic session reconnection
  useEffect(() => {
    const socket = getSocket();

    const onConnect = () => {
      setConnected(true);
      const saved = loadSavedSession();
      const params = new URLSearchParams(window.location.search);
      const urlRoom = params.get('room')?.toUpperCase();
      if (saved && (!urlRoom || urlRoom === saved.roomCode)) {
        socket.emit(
          'room:join',
          {
            roomCode: saved.roomCode,
            name: saved.name,
            sessionToken: saved.sessionToken,
          },
          (resp: { ok: boolean }) => {
            if (!resp?.ok) {
              // Room expired; clear stale session silently
              saveSession(null);
            }
          },
        );
      }
    };

    const onDisconnect = () => setConnected(false);
    const onState = (nextView: ClientGameView) => {
      setView(nextView);
    };
    const onKicked = () => {
      saveSession(null);
      setView(null);
      setDrawer('none');
      showToast('Ai fost eliminat din cameră.');
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('game:state', onState);
    socket.on('room:kicked', onKicked);

    if (socket.connected) onConnect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('game:state', onState);
      socket.off('room:kicked', onKicked);
    };
  }, [showToast]);

  // Sync local text buffers on room change / new game start
  useEffect(() => {
    if (!view) {
      syncedGameKeyRef.current = '';
      return;
    }
    const key = `${view.roomCode}:${view.phase === 'lobby' ? 'lobby' : view.me.originalRole ?? 'none'}`;
    if (key !== syncedGameKeyRef.current) {
      syncedGameKeyRef.current = key;
      setWillText(view.me.lastWill);
      setDeathNoteText(view.me.deathNote);
      setKeepDeathNote(view.me.keepDeathNote);
      setNotes(view.me.privateNotes);
      setMafiaTeamHidden(false);
    }
  }, [view]);

  // Close drawers automatically when entering dark night sleep so no bright overlay lingers!
  useEffect(() => {
    if (view && (view.phase === 'night_intro' || view.phase === 'night_step')) {
      setDrawer('none');
    }
  }, [view?.phase]);

  // Narrator Audio Engine (default ON for Host device, toggleable on ANY device!)
  const narratorActive = view ? (narratorOverride ?? view.me.isHost) : false;

  useEffect(() => {
    if (!view || !narratorActive) {
      audioEngine.setAmbientRain(false);
      return;
    }
    const isDarkNight =
      (view.phase === 'night_intro' || view.phase === 'night_step') && !view.paused;
    audioEngine.setAmbientRain(isDarkNight && view.settings.ambientRain);
  }, [view?.phase, view?.paused, view?.settings.ambientRain, narratorActive, view]);

  useEffect(() => {
    if (!view) return;
    if (view.audioCueId === lastCueIdRef.current) return;
    lastCueIdRef.current = view.audioCueId;
    if (!narratorActive) return;

    audioEngine.playSound(view.audioCueSound);
    if (view.settings.narratorVoice && view.audioCueTextRo) {
      audioEngine.speak(view.audioCueTextRo);
    }
  }, [
    view?.audioCueId,
    view?.audioCueSound,
    view?.audioCueTextRo,
    view?.settings.narratorVoice,
    narratorActive,
    view,
  ]);

  // Gentle private haptic buzz when it becomes YOUR turn during night_step
  useEffect(() => {
    const isNowMyTurn = Boolean(view?.me.isMyTurnTonight);
    if (isNowMyTurn && !wasMyTurnRef.current && view?.settings.vibrateOnWake) {
      audioEngine.vibrateWake();
    }
    wasMyTurnRef.current = isNowMyTurn;
  }, [view?.me.isMyTurnTonight, view?.settings.vibrateOnWake]);

  const handleCreate = async (name: string) => {
    setError(null);
    try {
      const data = await emitAck<{
        roomCode: string;
        playerId: string;
        sessionToken: string;
      }>('room:create', { name });
      saveSession({ ...data, name });
      window.history.replaceState({}, '', `/?room=${data.roomCode}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Nu s-a putut crea camera.');
    }
  };

  const handleJoin = async (roomCode: string, name: string, sessionToken?: string) => {
    setError(null);
    try {
      const data = await emitAck<{
        roomCode: string;
        playerId: string;
        sessionToken: string;
      }>('room:join', { roomCode, name, sessionToken });
      saveSession({ ...data, name });
      window.history.replaceState({}, '', `/?room=${data.roomCode}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Nu s-a putut intra în cameră.');
    }
  };

  const handleLeave = () => {
    audioEngine.setAmbientRain(false);
    audioEngine.stopSpeech();
    void emitAck('room:leave').catch(() => {});
    saveSession(null);
    setView(null);
    setDrawer('none');
    setConfirmExit(false);
    setNarratorOverride(null);
    window.history.replaceState({}, '', '/');
  };

  const handleChangeWill = (text: string) => {
    setWillText(text);
    if (willSyncRef.current) window.clearTimeout(willSyncRef.current);
    willSyncRef.current = window.setTimeout(() => {
      getSocket().emit('player:will', { text });
    }, 220);
  };

  const handleAppendWill = (line: string) => {
    const base = willText.endsWith('\n') || willText.length === 0 ? willText : `${willText}\n`;
    const next = `${base}${line}\n`;
    setWillText(next);
    getSocket().emit('player:will', { text: next });
  };

  const handleChangeDeathNote = (text: string, keep: boolean) => {
    setDeathNoteText(text);
    setKeepDeathNote(keep);
    if (dnSyncRef.current) window.clearTimeout(dnSyncRef.current);
    dnSyncRef.current = window.setTimeout(() => {
      getSocket().emit('player:death_note', { text, keepDeathNote: keep });
    }, 220);
  };

  const handleChangeNote = (targetId: string, note: string) => {
    setNotes((prev) => ({ ...prev, [targetId]: note }));
    getSocket().emit('player:note', { targetId, note });
  };

  if (!view) {
    return (
      <HomeScreen
        connected={connected}
        onCreate={handleCreate}
        onJoin={handleJoin}
        error={error}
        clearError={clearError}
      />
    );
  }

  const showBottomBar =
    view.phase === 'pre_night' ||
    view.phase === 'morning' ||
    view.phase === 'day_discussion' ||
    view.phase === 'trial_defense' ||
    view.phase === 'trial_vote' ||
    view.phase === 'trial_verdict';

  const isOledDark =
    view.phase === 'night_intro' || (view.phase === 'night_step' && !view.me.isMyTurnTonight);

  return (
    <div className="relative min-h-dvh">
      {/* Reconnect Banner (hidden on OLED dark screen to avoid flashing) */}
      {!connected && !isOledDark && (
        <div className="fixed top-0 inset-x-0 z-50 bg-[#59161a]/95 border-b border-[#d5b26b]/50 text-[#fcebe8] text-xs py-1.5 px-3 flex items-center justify-center gap-1.5 font-display tracking-wide shadow-lg backdrop-blur-md">
          <WifiOff className="w-3.5 h-3.5 text-[#f2d99d]" />
          Conexiune pierdută — se reconectează automat...
        </div>
      )}

      {/* Floating top-right audio + exit controls during active non-OLED phases */}
      {showBottomBar && (
        <div className="fixed top-3 right-3 z-30 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              audioEngine.unlock();
              setNarratorOverride(!narratorActive);
            }}
            title="Pornește / oprește Naratorul Audio pe acest telefon"
            className={`p-2 rounded-full border backdrop-blur-md shadow-lg transition ${
              narratorActive
                ? 'bg-[#2a2013]/90 border-[#d5b26b]/65 text-[#f5dfb0] hover:border-[#f2d99d]'
                : 'btn-medieval-stone text-[#8f8574]'
            }`}
          >
            {narratorActive ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setConfirmExit(true)}
            title="Ieși din meci (oprește jocul pentru toți)"
            className="btn-medieval-stone p-2 rounded-full backdrop-blur-md shadow-lg text-[#e0d4be] hover:text-[#f5b0b4] hover:border-[#c95b61]/70"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed top-14 inset-x-4 z-50 max-w-sm mx-auto panel-crimson rounded-xl text-[#fce9ea] font-serif-medieval text-sm px-4 py-3 text-center shadow-2xl animate-card">
          {toast}
        </div>
      )}

      {/* Screens */}
      {view.phase === 'lobby' && (
        <LobbyScreen
          view={view}
          onLeave={handleLeave}
          onError={showToast}
          narratorEnabled={narratorActive}
          onToggleNarrator={() => setNarratorOverride(!narratorActive)}
        />
      )}

      {view.phase === 'role_reveal' && (
        <RoleRevealScreen view={view} onRequestExit={() => setConfirmExit(true)} />
      )}

      {(view.phase === 'pre_night' ||
        view.phase === 'night_intro' ||
        view.phase === 'night_step') && (
        <NightScreen
          view={view}
          onOpenWill={() => setDrawer('will')}
          onRequestExit={() => setConfirmExit(true)}
          mafiaTeamHidden={mafiaTeamHidden}
          onToggleMafiaTeam={() => setMafiaTeamHidden((h) => !h)}
        />
      )}

      {view.phase === 'morning' && (
        <MorningScreen
          view={view}
          onAppendWill={handleAppendWill}
          mafiaTeamHidden={mafiaTeamHidden}
          onToggleMafiaTeam={() => setMafiaTeamHidden((h) => !h)}
        />
      )}

      {(view.phase === 'day_discussion' ||
        view.phase === 'trial_defense' ||
        view.phase === 'trial_vote' ||
        view.phase === 'trial_verdict') && (
        <DayScreen
          view={view}
          mafiaTeamHidden={mafiaTeamHidden}
          onToggleMafiaTeam={() => setMafiaTeamHidden((h) => !h)}
        />
      )}

      {view.phase === 'game_over' && (
        <GameOverScreen view={view} onLeave={handleLeave} />
      )}

      {/* Bottom utility bar */}
      {showBottomBar && (
        <GameBottomBar onOpen={setDrawer} nightLogCount={view.me.nightLog.length} />
      )}

      {/* Drawers & Modals */}
      {drawer === 'will' && (
        <WillDrawer
          view={view}
          willText={willText}
          onChangeWill={handleChangeWill}
          deathNoteText={deathNoteText}
          keepDeathNote={keepDeathNote}
          onChangeDeathNote={handleChangeDeathNote}
          onClose={() => setDrawer('none')}
        />
      )}

      {drawer === 'guide' && (
        <GuideDrawer
          view={view}
          notes={notes}
          onChangeNote={handleChangeNote}
          onClose={() => setDrawer('none')}
        />
      )}

      {drawer === 'role' && <RoleModal view={view} onClose={() => setDrawer('none')} />}

      {/* Confirm Exit Match Modal */}
      {confirmExit && view.phase !== 'lobby' && view.phase !== 'game_over' && (
        <div
          className="fixed inset-0 z-50 bg-black/84 backdrop-blur-sm flex items-center justify-center p-5"
          onClick={() => setConfirmExit(false)}
        >
          <div className="w-full max-w-sm animate-card" onClick={(e) => e.stopPropagation()}>
            <MedievalCard variant="crimson" className="p-6 space-y-4">
              <div className="text-center space-y-2.5">
                <WaxSeal tone="crimson" glyph="!" size={48} className="mx-auto" />
                <h3 className="font-display text-xl font-bold text-[#faf0dc]">
                  Părăsești satul?
                </h3>
                <MedievalDivider />
                <p className="font-serif-medieval text-[15px] text-[#f0d8d9] leading-snug">
                  Dacă ieși acum, <strong className="text-white">meciul se va încheia imediat</strong>{' '}
                  pentru toți jucătorii din cameră și se vor dezvălui toate rolurile.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmExit(false)}
                  className="btn-medieval-stone py-3 rounded-xl font-display text-xs font-semibold"
                >
                  Rămân
                </button>
                <button
                  type="button"
                  onClick={handleLeave}
                  className="btn-medieval-primary py-3 rounded-xl font-display text-xs font-bold"
                >
                  Termină jocul
                </button>
              </div>
            </MedievalCard>
          </div>
        </div>
      )}
    </div>
  );
}
