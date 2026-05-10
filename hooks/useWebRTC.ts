'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Socket } from 'socket.io-client';

export type ConnectionStatus = 'waiting' | 'connecting' | 'connected';

interface RemotePeer {
  peerId: string;
  stream: MediaStream | null;
  connectionState: RTCPeerConnectionState;
}

const STUN_SERVER = process.env.NEXT_PUBLIC_STUN_SERVER || 'stun:stun.l.google.com:19302';

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: STUN_SERVER },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
  ],
};

export function useWebRTC(
  socket: React.MutableRefObject<Socket | null>,
  localStream: MediaStream | null,
  roomId: string
) {
  const pcsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const [peers, setPeers] = useState<RemotePeer[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>('waiting');

  // Helper: update the peers state from pcsRef
  const syncPeers = useCallback(() => {
    setPeers((prev) => {
      const next: RemotePeer[] = [];
      pcsRef.current.forEach((pc, peerId) => {
        const existing = prev.find((p) => p.peerId === peerId);
        next.push({ peerId, stream: existing?.stream ?? null, connectionState: pc.connectionState });
      });
      return next;
    });
  }, []);

  const createPeerConnection = useCallback(
    (peerId: string): RTCPeerConnection => {
      const pc = new RTCPeerConnection(ICE_SERVERS);

      // Add local tracks
      if (localStream) {
        localStream.getTracks().forEach((track) => pc.addTrack(track, localStream));
      }

      // ICE trickle
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.current?.emit('ice-candidate', { targetId: peerId, candidate: event.candidate.toJSON() });
        }
      };

      // Remote stream
      pc.ontrack = (event) => {
        const remoteStream = event.streams[0] ?? new MediaStream([event.track]);
        setPeers((prev) =>
          prev.map((p) => (p.peerId === peerId ? { ...p, stream: remoteStream } : p))
        );
      };

      pc.onconnectionstatechange = () => {
        syncPeers();
        // Derive overall status
        const states = Array.from(pcsRef.current.values()).map((c) => c.connectionState);
        if (states.some((s) => s === 'connected')) {
          setStatus('connected');
        } else if (states.some((s) => s === 'connecting' || s === 'new')) {
          setStatus('connecting');
        } else {
          setStatus('waiting');
        }
      };

      pcsRef.current.set(peerId, pc);

      // Immediately add to peers list
      setPeers((prev) => {
        if (prev.find((p) => p.peerId === peerId)) return prev;
        return [...prev, { peerId, stream: null, connectionState: 'new' }];
      });

      return pc;
    },
    [localStream, socket, syncPeers]
  );

  const makeOffer = useCallback(
    async (peerId: string) => {
      if (!localStream) return;
      setStatus('connecting');
      const pc = createPeerConnection(peerId);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.current?.emit('offer', { targetId: peerId, offer: pc.localDescription });
    },
    [createPeerConnection, localStream, socket]
  );

  const removePeer = useCallback((peerId: string) => {
    const pc = pcsRef.current.get(peerId);
    if (pc) {
      pc.close();
      pcsRef.current.delete(peerId);
    }
    setPeers((prev) => prev.filter((p) => p.peerId !== peerId));

    // Update status
    if (pcsRef.current.size === 0) setStatus('waiting');
  }, []);

  const closeAll = useCallback(() => {
    pcsRef.current.forEach((pc) => pc.close());
    pcsRef.current.clear();
    setPeers([]);
    setStatus('waiting');
  }, []);

  // Attach signaling listeners once socket + localStream are ready
  useEffect(() => {
    const s = socket.current;
    if (!s) return;

    const onExistingPeers = (peerIds: string[]) => {
      peerIds.slice(0, 3).forEach((peerId) => makeOffer(peerId));
    };

    const onUserJoined = (peerId: string) => {
      setStatus('connecting');
      // The new peer will send us an offer; we just ensure slot exists
      if (!pcsRef.current.has(peerId)) {
        setPeers((prev) => {
          if (prev.find((p) => p.peerId === peerId)) return prev;
          return [...prev, { peerId, stream: null, connectionState: 'new' }];
        });
      }
    };

    const onOffer = async ({ senderId, offer }: { senderId: string; offer: RTCSessionDescriptionInit }) => {
      setStatus('connecting');
      let pc = pcsRef.current.get(senderId);
      if (!pc) pc = createPeerConnection(senderId);
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      s.emit('answer', { targetId: senderId, answer: pc.localDescription });
    };

    const onAnswer = async ({ senderId, answer }: { senderId: string; answer: RTCSessionDescriptionInit }) => {
      const pc = pcsRef.current.get(senderId);
      if (pc) await pc.setRemoteDescription(new RTCSessionDescription(answer));
    };

    const onIceCandidate = async ({ senderId, candidate }: { senderId: string; candidate: RTCIceCandidateInit }) => {
      const pc = pcsRef.current.get(senderId);
      if (pc) {
        try { await pc.addIceCandidate(new RTCIceCandidate(candidate)); } catch { /* ignore */ }
      }
    };

    const onUserLeft = (peerId: string) => {
      removePeer(peerId);
    };

    s.on('existing-peers', onExistingPeers);
    s.on('user-joined', onUserJoined);
    s.on('offer', onOffer);
    s.on('answer', onAnswer);
    s.on('ice-candidate', onIceCandidate);
    s.on('user-left', onUserLeft);

    return () => {
      s.off('existing-peers', onExistingPeers);
      s.off('user-joined', onUserJoined);
      s.off('offer', onOffer);
      s.off('answer', onAnswer);
      s.off('ice-candidate', onIceCandidate);
      s.off('user-left', onUserLeft);
    };
  }, [socket, makeOffer, createPeerConnection, removePeer]);

  return { peers, status, closeAll };
}
