'use client';

import { useEffect, useRef } from 'react';

interface VideoTileProps {
  stream: MediaStream | null;
  muted?: boolean;
  label?: string;
  'data-test-id'?: string;
  className?: string;
  mirrored?: boolean;
}

export default function VideoTile({
  stream,
  muted = false,
  label,
  'data-test-id': testId,
  className = '',
  mirrored = false,
}: VideoTileProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className={`relative rounded-2xl overflow-hidden bg-gray-900 ${className}`}>
      {stream ? (
        <video
          ref={videoRef}
          data-test-id={testId}
          autoPlay
          playsInline
          muted={muted}
          style={{ transform: mirrored ? 'scaleX(-1)' : 'none' }}
          className="w-full h-full object-cover"
        />
      ) : (
        <div data-test-id={testId} className="w-full h-full flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-gray-400">
            <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center">
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
              </svg>
            </div>
            <span className="text-sm">No video</span>
          </div>
        </div>
      )}
      {label && (
        <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-lg">
          {label}
        </div>
      )}
    </div>
  );
}
