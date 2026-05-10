'use client';

import { useState, useCallback } from 'react';
import { Socket } from 'socket.io-client';

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  message: string;
  timestamp: string;
  isSelf: boolean;
}

export function useChat(socket: React.MutableRefObject<Socket | null>, roomId: string, selfId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const addMessage = useCallback(
    (msg: Omit<ChatMessage, 'isSelf'>) => {
      setMessages((prev) => [...prev, { ...msg, isSelf: msg.senderId === selfId }]);
    },
    [selfId]
  );

  const sendMessage = useCallback(
    (text: string, senderName: string) => {
      if (!text.trim()) return;
      const msg: ChatMessage = {
        id: crypto.randomUUID(),
        senderId: selfId,
        senderName,
        message: text.trim(),
        timestamp: new Date().toISOString(),
        isSelf: true,
      };
      setMessages((prev) => [...prev, msg]);
      socket.current?.emit('chat-message', { roomId, message: text.trim(), senderName });
    },
    [socket, roomId, selfId]
  );

  return { messages, sendMessage, addMessage };
}
