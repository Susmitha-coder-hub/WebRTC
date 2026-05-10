'use client';

import { ConnectionStatus } from '@/hooks/useWebRTC';

interface StatusBadgeProps {
  status: ConnectionStatus;
}

const config: Record<ConnectionStatus, { label: string; color: string; dot: string; testId: string }> = {
  waiting: {
    label: 'Waiting for others…',
    color: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    dot: 'bg-yellow-400 animate-pulse',
    testId: 'status-waiting',
  },
  connecting: {
    label: 'Connecting…',
    color: 'text-blue-400 bg-blue-400/10 border-blue-400/30',
    dot: 'bg-blue-400 animate-ping',
    testId: 'status-connecting',
  },
  connected: {
    label: 'Connected',
    color: 'text-green-400 bg-green-400/10 border-green-400/30',
    dot: 'bg-green-400',
    testId: 'status-connected',
  },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const { label, color, dot, testId } = config[status];

  return (
    <div
      data-test-id={testId}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium ${color}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </div>
  );
}
