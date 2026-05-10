'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';

export default function HomePage() {
  const router = useRouter();
  const [roomInput, setRoomInput] = useState('');

  const createRoom = () => {
    const id = uuidv4();
    router.push(`/room/${id}`);
  };

  const joinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const id = roomInput.trim();
    if (!id) return;
    router.push(`/room/${id}`);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-900/40 mb-4">
            <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white via-violet-200 to-indigo-300 bg-clip-text text-transparent">
            WebRTC Chat
          </h1>
          <p className="text-gray-400 text-sm mt-1 text-center">
            Peer-to-peer video calls, no plugins required
          </p>
        </div>

        {/* Card */}
        <div className="glass rounded-3xl p-8 space-y-6">
          {/* Create room */}
          <div>
            <button
              id="create-room-btn"
              onClick={createRoom}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-base transition-all duration-200 shadow-lg shadow-violet-900/30 hover:shadow-violet-900/50 hover:scale-[1.02] active:scale-100"
            >
              + Create New Room
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-gray-500 text-sm">or join existing</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Join room */}
          <form onSubmit={joinRoom} className="space-y-3">
            <input
              id="room-id-input"
              type="text"
              value={roomInput}
              onChange={(e) => setRoomInput(e.target.value)}
              placeholder="Enter Room ID (UUID)"
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder-gray-500 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-all text-sm"
            />
            <button
              id="join-room-btn"
              type="submit"
              disabled={!roomInput.trim()}
              className="w-full py-3 rounded-2xl border border-white/15 hover:bg-white/5 text-white font-medium text-base transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed hover:border-violet-400/40"
            >
              Join Room →
            </button>
          </form>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-3 mt-6">
          {[
            { icon: '🔒', label: 'Encrypted P2P' },
            { icon: '👥', label: 'Up to 4 peers' },
            { icon: '💬', label: 'Live chat' },
          ].map((f) => (
            <div key={f.label} className="glass rounded-2xl p-3 text-center">
              <div className="text-xl mb-1">{f.icon}</div>
              <div className="text-gray-400 text-xs">{f.label}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
