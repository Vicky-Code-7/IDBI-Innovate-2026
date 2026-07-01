import React from 'react';

interface Props {
  title: string;
  value: string | number;
  sub?: string;
  color?: string;
  icon?: string;
}

export default function StatCard({ title, value, sub, color = '#00d4ff', icon }: Props) {
  return (
    <div className="rounded-xl p-5 flex flex-col gap-2"
         style={{ background: '#0d2137', border: '1px solid #1a4a7a' }}>
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-widest" style={{ color: '#64748b' }}>{title}</span>
        {icon && <span className="text-lg">{icon}</span>}
      </div>
      <div className="text-3xl font-bold font-mono" style={{ color }}>{value}</div>
      {sub && <div className="text-xs" style={{ color: '#64748b' }}>{sub}</div>}
    </div>
  );
}
