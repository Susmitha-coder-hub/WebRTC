'use client';

import { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '@/hooks/useChat';

interface ChatPanelProps {
  messages: ChatMessage[];
  onSend: (text: string) => void;
}

export default function ChatPanel({ messages, onSend }: ChatPanelProps) {
  const [input, setInput] = useState('');
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSend(input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-gray-900/80 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/10 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        <span className="text-white font-semibold text-sm tracking-wide">Live Chat</span>
      </div>

      {/* Message log */}
      <div
        ref={logRef}
        data-test-id="chat-log"
        className="flex-1 overflow-y-auto p-3 space-y-2 min-h-0 scrollbar-thin scrollbar-thumb-white/10"
      >
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full text-gray-500 text-sm">
            No messages yet — say hi! 👋
          </div>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            data-test-id="chat-message"
            className={`flex flex-col ${msg.isSelf ? 'items-end' : 'items-start'}`}
          >
            {!msg.isSelf && (
              <span className="text-xs text-gray-400 mb-0.5 px-1">{msg.senderName}</span>
            )}
            <div
              className={`max-w-[85%] rounded-xl px-3 py-2 text-sm break-words
                ${msg.isSelf
                  ? 'bg-violet-600 text-white rounded-br-sm'
                  : 'bg-white/10 text-gray-100 rounded-bl-sm'
                }`}
            >
              {msg.message}
            </div>
            <span className="text-xs text-gray-600 mt-0.5 px-1">
              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-white/10 flex gap-2">
        <input
          data-test-id="chat-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message…"
          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm placeholder-gray-500 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/40 transition-all"
        />
        <button
          data-test-id="chat-submit"
          type="submit"
          disabled={!input.trim()}
          className="px-4 py-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-sm font-medium transition-all"
        >
          Send
        </button>
      </form>
    </div>
  );
}
