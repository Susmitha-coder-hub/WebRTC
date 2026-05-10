'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useSocket } from '@/hooks/useSocket';
import { useUserMedia } from '@/hooks/useUserMedia';
import { useWebRTC } from '@/hooks/useWebRTC';
import { useChat } from '@/hooks/useChat';
import VideoTile from '@/components/VideoTile';
import CallControls from '@/components/CallControls';
import ChatPanel from '@/components/ChatPanel';
import StatusBadge from '@/components/StatusBadge';

export default function RoomPage() {
  const router = useRouter();
  const params = useParams<{ roomId: string }>();
  const roomId = params?.roomId || '';
  
  // Custom hooks
  const { socket, connected } = useSocket();
  const { stream: localStream, error: mediaError, audioEnabled, videoEnabled, toggleAudio, toggleVideo, stopAll } = useUserMedia();
  const { peers, status, closeAll } = useWebRTC(socket, localStream, roomId);
  
  // Generate a random name for chat
  const [userName, setUserName] = useState('User');
  useEffect(() => {
    setUserName(`User ${Math.floor(Math.random() * 1000)}`);
  }, []);
  
  const selfId = socket.current?.id || '';
  const { messages, sendMessage } = useChat(socket, roomId, selfId);

  useEffect(() => {
    if (connected && socket.current && roomId) {
      socket.current.emit('join-room', roomId);
    }
  }, [connected, roomId, socket]);

  const handleHangup = () => {
    stopAll();
    closeAll();
    if (socket.current) {
      socket.current.disconnect();
    }
    router.push('/');
  };

  if (mediaError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-red-500/10 border border-red-500/50 rounded-2xl p-6 max-w-md text-center">
          <h2 className="text-xl font-semibold text-red-400 mb-2">Media Error</h2>
          <p className="text-gray-300 text-sm mb-4">{mediaError}</p>
          <button onClick={() => router.push('/')} className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all">
            Return Home
          </button>
        </div>
      </div>
    );
  }

  // Calculate layout based on peers + 1 (local)
  const totalParticipants = peers.length + 1;
  const gridClass = 
    totalParticipants === 1 ? 'grid-cols-1 md:w-3/4 mx-auto' :
    totalParticipants === 2 ? 'grid-cols-1 md:grid-cols-2' :
    totalParticipants === 3 ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' :
    'grid-cols-1 md:grid-cols-2';

  return (
    <div className="min-h-screen flex flex-col md:flex-row p-4 gap-4 bg-gray-950">
      
      {/* Main Video Area */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        
        {/* Header */}
        <div className="glass rounded-2xl p-4 flex items-center justify-between z-10 shrink-0">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="font-semibold text-lg leading-tight truncate max-w-[200px] md:max-w-md">Room: {roomId}</h1>
              <div className="text-xs text-gray-400">Total Participants: {totalParticipants}</div>
            </div>
          </div>
          <StatusBadge status={status} />
        </div>

        {/* Video Grid */}
        <div className="flex-1 relative min-h-[400px]">
          <div className={`absolute inset-0 grid gap-4 ${gridClass} auto-rows-fr`} data-test-id="remote-video-container">
            
            {/* Local Video */}
            <VideoTile
              stream={localStream}
              muted={true}
              label={`${userName} (You)`}
              data-test-id="local-video"
              mirrored={true}
            />

            {/* Remote Videos */}
            {peers.map((peer, i) => (
              <VideoTile
                key={peer.peerId}
                stream={peer.stream}
                label={`Peer ${i + 1}`}
              />
            ))}
            
          </div>
        </div>

        {/* Controls Bar */}
        <div className="glass rounded-3xl p-4 shrink-0 mt-auto">
          <CallControls
            audioEnabled={audioEnabled}
            videoEnabled={videoEnabled}
            onToggleAudio={toggleAudio}
            onToggleVideo={toggleVideo}
            onHangup={handleHangup}
          />
        </div>
      </div>

      {/* Chat Sidebar */}
      <div className="w-full md:w-80 lg:w-96 shrink-0 h-[400px] md:h-auto flex flex-col">
        <ChatPanel messages={messages} onSend={(text) => sendMessage(text, userName)} />
      </div>

    </div>
  );
}
