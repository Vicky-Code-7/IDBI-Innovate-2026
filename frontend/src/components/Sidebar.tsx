import React from 'react';

interface NavItem {
  id: string;
  label: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard',   label: 'Dashboard',          icon: '⬡' },
  { id: 'login-demo',  label: 'Auth Demo',           icon: '🔐' },
  { id: 'attack-demo', label: 'Quantum Attack Demo', icon: '⚡' },
  { id: 'pqc',         label: 'PQC Algorithms',      icon: '🔑' },
  { id: 'risk',        label: 'Risk Simulator',      icon: '☢' },
  { id: 'transactions',label: 'Transactions',        icon: '₹' },
  { id: 'honeyvault',  label: 'HoneyVault',          icon: '🍯' },
];

interface Props {
  active: string;
  onNavigate: (id: string) => void;
}

export default function Sidebar({ active, onNavigate }: Props) {
  return (
    <aside className="w-64 min-h-screen flex flex-col" style={{ background: '#0a1628', borderRight: '1px solid #1a4a7a' }}>
      {/* Logo */}
      <div className="p-6 border-b" style={{ borderColor: '#1a4a7a' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg font-bold"
               style={{ background: 'linear-gradient(135deg, #0f3460, #2563eb)', border: '1px solid #00d4ff' }}>
            QS
          </div>
          <div>
            <div className="font-bold text-sm" style={{ color: '#00d4ff' }}>QuantumShield</div>
            <div className="text-xs" style={{ color: '#64748b' }}>Vault v1.0</div>
          </div>
        </div>
        <div className="mt-3 px-2 py-1 rounded text-xs text-center font-mono"
             style={{ background: 'rgba(0,255,136,0.1)', color: '#00ff88', border: '1px solid rgba(0,255,136,0.3)' }}>
          ● QUANTUM SHIELD ACTIVE
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all flex items-center gap-3"
            style={{
              background: active === item.id ? 'rgba(37,99,235,0.2)' : 'transparent',
              color: active === item.id ? '#00d4ff' : '#94a3b8',
              border: active === item.id ? '1px solid rgba(0,212,255,0.3)' : '1px solid transparent',
            }}
          >
            <span className="text-base w-5 text-center">{item.icon}</span>
            <span>{item.label}</span>
            {active === item.id && <span className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: '#00d4ff' }} />}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t text-xs" style={{ borderColor: '#1a4a7a', color: '#475569' }}>
        <div className="font-mono mb-1" style={{ color: '#00ff88' }}>NIST PQC Standards</div>
        <div>FIPS 203 · FIPS 204</div>
        <div>FIPS 197 · FIPS 202</div>
        <div className="mt-2" style={{ color: '#475569' }}>IDBI Innovate 2026</div>
      </div>
    </aside>
  );
}
