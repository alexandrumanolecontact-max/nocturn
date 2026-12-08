import { io, type Socket } from 'socket.io-client';

const STORAGE_KEY = 'nocturn_session_v1';

export interface SavedSession {
  roomCode: string;
  playerId: string;
  sessionToken: string;
  name: string;
}

export function loadSavedSession(): SavedSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedSession>;
    if (parsed.roomCode && parsed.sessionToken && parsed.name && parsed.playerId) {
      return parsed as SavedSession;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveSession(session: SavedSession | null): void {
  try {
    if (!session) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // ignore storage quota
  }
}

let socketInstance: Socket | null = null;

export function getSocket(): Socket {
  if (!socketInstance) {
    socketInstance = io({
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 600,
      reconnectionDelayMax: 3500,
    });
  }
  return socketInstance;
}

export function emitAck<T = unknown>(event: string, payload?: unknown): Promise<T> {
  const socket = getSocket();
  return new Promise((resolve, reject) => {
    socket.emit(
      event,
      payload,
      (resp: { ok: true; data: T } | { ok: false; error: string } | undefined) => {
        if (!resp) {
          reject(new Error('Fără răspuns de la server.'));
        } else if (resp.ok) {
          resolve(resp.data);
        } else {
          reject(new Error(resp.error));
        }
      },
    );
  });
}
