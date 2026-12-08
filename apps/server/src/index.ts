import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import type { GameSettings, TrialVoteChoice } from '@nocturn/engine';
import { RoomManager } from './roomManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3001);

function getLanAddresses(): string[] {
  const nets = os.networkInterfaces();
  const urls: string[] = [];
  for (const entries of Object.values(nets)) {
    if (!entries) continue;
    for (const net of entries) {
      if (net.family === 'IPv4' && !net.internal) {
        urls.push(net.address);
      }
    }
  }
  return urls;
}

const app = express();
app.set('trust proxy', 1);
app.use(cors({ origin: true }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, name: 'Nocturn Server', time: Date.now() });
});

app.get('/api/network-info', (_req, res) => {
  res.json({ lanIps: getLanAddresses(), port: PORT });
});

// Serve built web PWA when present (single-server production mode!)
const webDistDir = path.resolve(__dirname, '../../web/dist');
if (fs.existsSync(webDistDir)) {
  app.use(express.static(webDistDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
      return next();
    }
    res.sendFile(path.join(webDistDir, 'index.html'));
  });
}

const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: { origin: true, credentials: true },
  pingInterval: 10000,
  pingTimeout: 25000,
});

// Track playerId -> socketId(s) so each socket receives ONLY its own filtered ClientGameView!
const socketMeta = new Map<string, { roomCode: string; playerId: string }>();

const rooms = new RoomManager((roomCode, getView) => {
  for (const [socketId, meta] of socketMeta.entries()) {
    if (meta.roomCode !== roomCode) continue;
    try {
      const view = getView(meta.playerId);
      io.to(socketId).emit('game:state', view);
    } catch {
      // Player might have been kicked
      io.to(socketId).emit('room:kicked');
      socketMeta.delete(socketId);
    }
  }
});

type AckFn<T = unknown> = (resp: { ok: true; data?: T } | { ok: false; error: string }) => void;

function safe<T>(fn: () => T, ack?: AckFn<T>): void {
  try {
    const data = fn();
    ack?.({ ok: true, data });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Eroare neașteptată.';
    ack?.({ ok: false, error: msg });
  }
}

io.on('connection', (socket) => {
  const pushMyView = () => {
    const meta = socketMeta.get(socket.id);
    if (!meta) return;
    const view = rooms.getView(meta.roomCode, meta.playerId);
    if (view) socket.emit('game:state', view);
  };

  socket.on('room:create', (payload: { name: string }, ack?: AckFn) => {
    safe(() => {
      const res = rooms.createRoom(payload?.name ?? '');
      socketMeta.set(socket.id, { roomCode: res.roomCode, playerId: res.playerId });
      pushMyView();
      return res;
    }, ack);
  });

  socket.on(
    'room:join',
    (payload: { roomCode: string; name?: string; sessionToken?: string }, ack?: AckFn) => {
      safe(() => {
        const res = rooms.joinRoom(
          payload?.roomCode ?? '',
          payload?.name ?? '',
          payload?.sessionToken,
        );
        socketMeta.set(socket.id, { roomCode: res.roomCode, playerId: res.playerId });
        pushMyView();
        return res;
      }, ack);
    },
  );

  socket.on('room:leave', (_payload: unknown, ack?: AckFn) => {
    safe(() => {
      const meta = socketMeta.get(socket.id);
      if (meta) {
        // Delete leaving socket metadata first so it won't receive the game_over broadcast
        socketMeta.delete(socket.id);
        rooms.leaveRoom(meta.roomCode, meta.playerId);
      }
    }, ack);
  });

  socket.on('room:settings', (patch: Partial<GameSettings>, ack?: AckFn) => {
    safe(() => {
      const meta = socketMeta.get(socket.id);
      if (!meta) throw new Error('Nu ești într-o cameră.');
      rooms.updateSettings(meta.roomCode, meta.playerId, patch);
    }, ack);
  });

  socket.on('room:add_bot', (_payload: unknown, ack?: AckFn) => {
    safe(() => {
      const meta = socketMeta.get(socket.id);
      if (!meta) throw new Error('Nu ești într-o cameră.');
      rooms.addBot(meta.roomCode, meta.playerId);
    }, ack);
  });

  socket.on('room:kick', (payload: { targetId: string }, ack?: AckFn) => {
    safe(() => {
      const meta = socketMeta.get(socket.id);
      if (!meta) throw new Error('Nu ești într-o cameră.');
      rooms.kickPlayer(meta.roomCode, meta.playerId, payload.targetId);
    }, ack);
  });

  socket.on(
    'player:appearance',
    (payload: { avatarId?: number; houseId?: number }, ack?: AckFn) => {
      safe(() => {
        const meta = socketMeta.get(socket.id);
        if (!meta) throw new Error('Nu ești într-o cameră.');
        rooms.updateAppearance(meta.roomCode, meta.playerId, payload ?? {});
      }, ack);
    },
  );

  socket.on('game:start', (_payload: unknown, ack?: AckFn) => {
    safe(() => {
      const meta = socketMeta.get(socket.id);
      if (!meta) throw new Error('Nu ești într-o cameră.');
      rooms.startGame(meta.roomCode, meta.playerId);
    }, ack);
  });

  socket.on('game:ready', (_payload: unknown, ack?: AckFn) => {
    safe(() => {
      const meta = socketMeta.get(socket.id);
      if (!meta) throw new Error('Nu ești într-o cameră.');
      rooms.markReady(meta.roomCode, meta.playerId);
    }, ack);
  });

  socket.on(
    'game:night_action',
    (payload: { targetId?: string | null; selfAlert?: boolean; confirmed?: boolean }, ack?: AckFn) => {
      safe(() => {
        const meta = socketMeta.get(socket.id);
        if (!meta) throw new Error('Nu ești într-o cameră.');
        rooms.submitNightAction(meta.roomCode, meta.playerId, payload ?? {});
      }, ack);
    },
  );

  socket.on('game:advance_morning', (_payload: unknown, ack?: AckFn) => {
    safe(() => {
      const meta = socketMeta.get(socket.id);
      if (!meta) throw new Error('Nu ești într-o cameră.');
      rooms.advanceMorning(meta.roomCode, meta.playerId);
    }, ack);
  });

  socket.on('game:mayor_reveal', (_payload: unknown, ack?: AckFn) => {
    safe(() => {
      const meta = socketMeta.get(socket.id);
      if (!meta) throw new Error('Nu ești într-o cameră.');
      rooms.revealMayor(meta.roomCode, meta.playerId);
    }, ack);
  });

  socket.on('game:nominate', (payload: { targetId: string | null }, ack?: AckFn) => {
    safe(() => {
      const meta = socketMeta.get(socket.id);
      if (!meta) throw new Error('Nu ești într-o cameră.');
      rooms.toggleNomination(meta.roomCode, meta.playerId, payload?.targetId ?? null);
    }, ack);
  });

  socket.on('game:trial_vote', (payload: { choice: TrialVoteChoice }, ack?: AckFn) => {
    safe(() => {
      const meta = socketMeta.get(socket.id);
      if (!meta) throw new Error('Nu ești într-o cameră.');
      rooms.submitTrialVote(meta.roomCode, meta.playerId, payload.choice);
    }, ack);
  });

  socket.on('game:continue_verdict', (_payload: unknown, ack?: AckFn) => {
    safe(() => {
      const meta = socketMeta.get(socket.id);
      if (!meta) throw new Error('Nu ești într-o cameră.');
      rooms.continueAfterVerdict(meta.roomCode, meta.playerId);
    }, ack);
  });

  socket.on('player:will', (payload: { text: string }) => {
    const meta = socketMeta.get(socket.id);
    if (!meta) return;
    try {
      rooms.updateWill(meta.roomCode, meta.playerId, String(payload?.text ?? ''));
    } catch {
      // ignore
    }
  });

  socket.on('player:death_note', (payload: { text: string; keepDeathNote?: boolean }) => {
    const meta = socketMeta.get(socket.id);
    if (!meta) return;
    try {
      rooms.updateDeathNote(
        meta.roomCode,
        meta.playerId,
        String(payload?.text ?? ''),
        payload?.keepDeathNote,
      );
    } catch {
      // ignore
    }
  });

  socket.on('player:note', (payload: { targetId: string; note: string }) => {
    const meta = socketMeta.get(socket.id);
    if (!meta) return;
    try {
      rooms.updatePrivateNote(
        meta.roomCode,
        meta.playerId,
        String(payload?.targetId ?? ''),
        String(payload?.note ?? ''),
      );
    } catch {
      // ignore
    }
  });

  socket.on('host:pause', (_payload: unknown, ack?: AckFn) => {
    safe(() => {
      const meta = socketMeta.get(socket.id);
      if (!meta) throw new Error('Nu ești într-o cameră.');
      rooms.hostTogglePause(meta.roomCode, meta.playerId);
    }, ack);
  });

  socket.on('host:skip', (_payload: unknown, ack?: AckFn) => {
    safe(() => {
      const meta = socketMeta.get(socket.id);
      if (!meta) throw new Error('Nu ești într-o cameră.');
      rooms.hostSkipPhase(meta.roomCode, meta.playerId);
    }, ack);
  });

  socket.on('host:play_again', (_payload: unknown, ack?: AckFn) => {
    safe(() => {
      const meta = socketMeta.get(socket.id);
      if (!meta) throw new Error('Nu ești într-o cameră.');
      rooms.playAgain(meta.roomCode, meta.playerId);
    }, ack);
  });

  socket.on('disconnect', () => {
    const meta = socketMeta.get(socket.id);
    socketMeta.delete(socket.id);
    if (!meta) return;
    // Only mark disconnected if no other active socket represents the same player
    const stillConnected = [...socketMeta.values()].some(
      (m) => m.roomCode === meta.roomCode && m.playerId === meta.playerId,
    );
    if (!stillConnected) {
      rooms.setConnected(meta.roomCode, meta.playerId, false);
    }
  });
});

httpServer.listen(PORT, '0.0.0.0', () => {
  const ips = getLanAddresses();
  console.log(`\n🌙 Nocturn server pornit pe http://localhost:${PORT}`);
  if (ips.length > 0) {
    console.log(`📱 Rețea locală (Wi-Fi): ${ips.map((ip) => `http://${ip}:${PORT}`).join(', ')}`);
  }
  console.log('');
});
