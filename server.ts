import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server, Socket } from 'socket.io';

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();
const port = parseInt(process.env.PORT || '3000', 10);

// Track rooms: roomId -> Set of socketIds
const rooms = new Map<string, Set<string>>();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket: Socket) => {
    console.log('User connected:', socket.id);
    let currentRoom: string | null = null;

    // ── Join Room ──────────────────────────────────────────────
    socket.on('join-room', (roomId: string) => {
      currentRoom = roomId;
      socket.join(roomId);

      if (!rooms.has(roomId)) {
        rooms.set(roomId, new Set());
      }

      const room = rooms.get(roomId)!;

      // Send existing peers to the new user
      const existingPeers = Array.from(room);
      socket.emit('existing-peers', existingPeers);

      // Notify existing peers about the new user
      socket.to(roomId).emit('user-joined', socket.id);

      room.add(socket.id);
      console.log(`User ${socket.id} joined room ${roomId}. Room size: ${room.size}`);
    });

    // ── WebRTC Signaling ───────────────────────────────────────
    socket.on('offer', ({ targetId, offer }: { targetId: string; offer: RTCSessionDescriptionInit }) => {
      io.to(targetId).emit('offer', { senderId: socket.id, offer });
    });

    socket.on('answer', ({ targetId, answer }: { targetId: string; answer: RTCSessionDescriptionInit }) => {
      io.to(targetId).emit('answer', { senderId: socket.id, answer });
    });

    socket.on('ice-candidate', ({ targetId, candidate }: { targetId: string; candidate: RTCIceCandidateInit }) => {
      io.to(targetId).emit('ice-candidate', { senderId: socket.id, candidate });
    });

    // ── Chat ───────────────────────────────────────────────────
    socket.on('chat-message', ({ roomId, message, senderName }: { roomId: string; message: string; senderName: string }) => {
      io.to(roomId).emit('chat-message', {
        senderId: socket.id,
        senderName,
        message,
        timestamp: new Date().toISOString(),
      });
    });

    // ── Disconnect ─────────────────────────────────────────────
    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
      if (currentRoom) {
        const room = rooms.get(currentRoom);
        if (room) {
          room.delete(socket.id);
          if (room.size === 0) {
            rooms.delete(currentRoom);
          }
        }
        // Notify remaining peers
        socket.to(currentRoom).emit('user-left', socket.id);
      }
    });
  });

  httpServer.listen(port, () => {
    console.log(`> Ready on http://localhost:${port}`);
  });
});
