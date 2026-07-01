import React, { useState, useEffect } from 'react';
import { riskAPI } from '../utils/api';

export default function HoneyVault() {
  const [threatLandscape, setLandscape] = useState<any>(null);
  const [attacking, setAttacking]       = useState(false);
  const [trapLog, setTrapLog]           = useState<string[]>([]);
  const [trapped, setTrapped]           = useState(false);

  useEffect(() => {
    riskAPI.threatLandscape().then(r => setLandscape(r.data));
  }, []);

  const simulateAttacker = async () => {
    setAttacking(true);
    setTrapLog([]);
    setTrapped(false);

    const logs = [
      '> Attacker reconnaissance initiated...',
      '> Scanning IDBI Bank network for high-value assets...',
      '> Found: Corporate accounts with large balances',
      '> Attempting unauthorized access...',
      '⚠ QUANTUMSHIELD: Behavioral anomaly detected — trust score 4.2',
      '⚠ QUANTUMSHIELD: Unknown device fingerprint detected',
      '⚠ QUANTUMSHIELD: 3:47 AM login — outside normal session hours',
      '◉ ADAPTIVE ENGINE: Risk Level = CRITICAL — activating HoneyVault',
      '⚗ HONEYVAULT: Decoy assets deployed',
      '> Attacker accesses DECOY account: ₹12,47,832 (fake)',
      '> Attacker initiates ₹10,00,000 transfer...',
      '◈ HONEYVAULT: Attack path being mapped...',
      '◈ THREAT INTEL: Capture complete. 12 IOCs logged.',
      '◈ SECURITY RULES: Auto-updated from attack signature',
      '✓ REAL ACCOUNTS: Untouched. Zero data leaked.',
      '✓ QUANTUMSHIELD: Attack intelligence shared with IDBI SOC',
    ];

    for (const log of logs) {
      await delay(300);
      setTrapLog(prev => [...prev, log]);
    }
    setTrapped(true);
    setAttacking(false);
  };

  const threatActors = threatLandscape?.threat_actors || [];

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#e2e8f0', marginBottom: 4 }}>
        ⚗ HoneyVault — Quantum Deception Platform
      </h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Fake high-value banking assets that trap, track, and generate intelligence on attackers — without exposing real accounts.
      </p>

      {/* How it works */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { step: '01', icon: '⚡', title: 'Attacker Detected', desc: 'Behavioral AI flags CRITICAL risk score', color: '#ff3366' },
          { step: '02', icon: '⚗', title: 'HoneyVault Deploys', desc: 'Decoy accounts with fake balances activated', color: '#7c3aed' },
          { step: '03', icon: '◈', title: 'Attack Mapped', desc: 'Attack path, tools, and techniques captured', color: '#fbbf24' },
          { step: '04', icon: '✓', title: 'Intelligence Generated', desc: 'Security rules auto-update. Real accounts safe.', color: '#00ff88' },
        ].map((item) => (
          <div key={item.step} style={{
            background: '#0a1628', border: `1px solid ${item.color}30`, borderRadius: 12, padding: 16
          }}>
            <div style={{ fontSize: 28, fontWeight: 900, color: `${item.color}30`, lineHeight: 1 }}>{item.step}</div>
            <div style={{ fontSize: 20, marginTop: 4 }}>{item.icon}</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: item.color, marginTop: 8 }}>{item.title}</div>
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>{item.desc}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Demo terminal */}
        <div style={{ background: '#0a1628', border: '1px solid #1a4a7a', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, color: '#7c3aed' }}>Live Attack Simulation</h2>
            <button
              onClick={simulateAttacker}
              disabled={attacking}
              style={{
                padding: '8px 16px', borderRadius: 8,
                background: attacking ? '#1a4a7a' : 'rgba(124,58,237,0.2)',
                border: '1px solid #7c3aed', color: '#c4b5fd',
                fontSize: 12, fontWeight: 700, cursor: 'pointer'
              }}
            >
              {attacking ? '◈ Running...' : '⚗ Simulate Attack'}
            </button>
          </div>

          {/* Terminal */}
          <div style={{
            background: '#020817', borderRadius: 10, border: '1px solid #1a4a7a',
            padding: 16, fontFamily: 'monospace', fontSize: 11, lineHeight: 1.8,
            minHeight: 280, maxHeight: 340, overflowY: 'auto'
          }}>
            <div style={{ color: '#475569', marginBottom: 8 }}>{'> QuantumShield HoneyVault — Real-time Attack Monitor'}</div>
            {trapLog.map((log, i) => (
              <div key={i} style={{
                color: log.startsWith('✓') ? '#00ff88'
                  : log.startsWith('⚠') ? '#fbbf24'
                  : log.startsWith('◉') ? '#f97316'
                  : log.startsWith('⚗') ? '#c4b5fd'
                  : log.startsWith('◈') ? '#00d4ff'
                  : log.startsWith('>') ? '#94a3b8'
                  : '#e2e8f0'
              }}>{log}</div>
            ))}
            {!attacking && trapLog.length === 0 && (
              <div style={{ color: '#475569' }}>{'> Click "Simulate Attack" to run demo...'}</div>
            )}
          </div>

          {/* Result */}
          {trapped && (
            <div style={{
              marginTop: 16, padding: 14, borderRadius: 10,
              background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.3)',
              fontSize: 12, color: '#00ff88', textAlign: 'center', fontWeight: 600
            }}>
              ✓ Attacker trapped. Real accounts: SAFE. 12 IOCs captured. SOC alerted.
            </div>
          )}
        </div>

        {/* Threat actors */}
        <div style={{ background: '#0a1628', border: '1px solid #1a4a7a', borderRadius: 16, padding: 24 }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0', marginBottom: 16 }}>
            Active Threat Actors
          </h2>
          <div className="space-y-3 mb-6">
            {threatActors.map((t: any, i: number) => {
              const threatColors: Record<string, string> = { CRITICAL: '#ff3366', HIGH: '#f97316', MEDIUM: '#fbbf24', EMERGING: '#7c3aed' };
              const c = threatColors[t.threat_level] || '#94a3b8';
              return (
                <div key={i} style={{
                  padding: '12px 14px', borderRadius: 10,
                  background: `${c}08`, border: `1px solid ${c}20`
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#e2e8f0' }}>{t.name}</div>
                    <span style={{
                      fontSize: 10, padding: '2px 8px', borderRadius: 12, fontWeight: 700,
                      background: `${c}15`, border: `1px solid ${c}40`, color: c
                    }}>{t.threat_level}</span>
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                    Timeline: <span style={{ color: '#fbbf24' }}>{t.timeline}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Decoy accounts */}
          <div>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: '#7c3aed', marginBottom: 10 }}>
              Active HoneyVault Decoys
            </h3>
            {[
              { id: 'DECOY-4F2A', type: 'Corporate Savings', balance: '₹1,47,23,500', status: 'BAIT ACTIVE' },
              { id: 'DECOY-8B1C', type: 'High-Net-Worth',    balance: '₹89,42,100',   status: 'BAIT ACTIVE' },
              { id: 'DECOY-2D9E', type: 'Treasury Account',  balance: '₹4,12,50,000', status: 'BAIT ACTIVE' },
            ].map((d, i) => (
              <div key={i} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '8px 12px', borderRadius: 8, marginBottom: 6,
                background: 'rgba(124,58,237,0.05)', border: '1px solid rgba(124,58,237,0.2)'
              }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#c4b5fd' }}>{d.id}</div>
                  <div style={{ fontSize: 10, color: '#64748b' }}>{d.type}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 12, color: '#e2e8f0' }}>{d.balance}</div>
                  <div style={{ fontSize: 9, color: '#7c3aed' }}>⚗ {d.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function delay(ms: number) {
  return new Promise(res => setTimeout(res, ms));
}
