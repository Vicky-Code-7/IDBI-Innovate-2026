import React, { useEffect, useRef } from 'react';

interface LogEntry {
  timestamp?: string;
  phase?: string;
  status?: string;
  message: string;
  detail?: string;
  threat_level?: string;
}

interface Props {
  entries: LogEntry[];
  title?: string;
}

const statusColor: Record<string, string> = {
  attack:    '#ff3366',
  breach:    '#ff3366',
  shield:    '#fbbf24',
  protected: '#00ff88',
  trap:      '#a78bfa',
  complete:  '#00d4ff',
  blocked:   '#00ff88',
  error:     '#ff3366',
};

export default function TerminalLog({ entries, title = 'SYSTEM LOG' }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [entries]);

  return (
    <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #1a4a7a' }}>
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2" style={{ background: '#0a1628', borderBottom: '1px solid #1a4a7a' }}>
        <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#ff3366' }} />
        <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#fbbf24' }} />
        <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#00ff88' }} />
        <span className="ml-3 text-xs font-mono" style={{ color: '#64748b' }}>{title}</span>
      </div>

      {/* Body */}
      <div className="p-4 font-mono text-xs space-y-2 overflow-y-auto" style={{ background: '#020817', minHeight: '200px', maxHeight: '340px' }}>
        {entries.length === 0 && (
          <div style={{ color: '#475569' }}>{'> awaiting input...'}</div>
        )}
        {entries.map((entry, i) => (
          <div key={i} className="flex gap-3">
            <span style={{ color: '#475569', minWidth: '70px' }}>
              [{String(i + 1).padStart(2, '0')}]
            </span>
            <div className="flex-1">
              <span style={{ color: statusColor[entry.status || ''] || '#00d4ff' }}>
                {entry.phase ? `[${entry.phase}] ` : ''}
              </span>
              <span style={{ color: '#e2e8f0' }}>{entry.message}</span>
              {entry.detail && (
                <div className="mt-0.5 pl-2 border-l" style={{ color: '#64748b', borderColor: '#1a4a7a' }}>
                  {entry.detail}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
