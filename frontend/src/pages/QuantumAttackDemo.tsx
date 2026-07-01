import React, { useState } from 'react';
import { authAPI } from '../utils/api';

type Step = {
  step: number;
  timestamp_ms: number;
  phase: string;
  status: string;
  message: string;
  detail: string;
  threat_level: string;
};

const STATUS_CONFIG: Record<string, { color: string; bg: string; icon: string }> = {
  attack:    { color: '#ff3366', bg: 'rgba(255,51,102,0.08)',  icon: '⚡' },
  breach:    { color: '#ff3366', bg: 'rgba(255,51,102,0.15)',  icon: '✗' },
  shield:    { color: '#fbbf24', bg: 'rgba(251,191,36,0.08)',  icon: '◉' },
  protected: { color: '#00d4ff', bg: 'rgba(0,212,255,0.08)',   icon: '⬡' },
  trap:      { color: '#7c3aed', bg: 'rgba(124,58,237,0.08)',  icon: '⚗' },
  complete:  { color: '#00ff88', bg: 'rgba(0,255,136,0.08)',   icon: '✓' },
  blocked:   { color: '#00ff88', bg: 'rgba(0,255,136,0.08)',   icon: '⊕' },
};

export default function QuantumAttackDemo() {
  const [running, setRunning]     = useState(false);
  const [steps, setSteps]         = useState<Step[]>([]);
  const [visibleIdx, setVisible]  = useState(-1);
  const [demoData, setDemoData]   = useState<any>(null);

  const runDemo = async () => {
    setRunning(true);
    setSteps([]);
    setVisible(-1);
    setDemoData(null);

    try {
      const res = await authAPI.demoAttack();
      const data = res.data;
      setDemoData(data);
      const allSteps: Step[] = data.phase_2_attack_timeline || [];
      setSteps(allSteps);

      // Animate steps one by one
      for (let i = 0; i < allSteps.length; i++) {
        await delay(allSteps[i].timestamp_ms + 400);
        setVisible(i);
      }
    } finally {
      setRunning(false);
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#e2e8f0', marginBottom: 4 }}>
        ⚡ Quantum Attack Simulation
      </h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Watch a live simulation: Traditional RSA session is broken by a quantum computer, then QuantumShield intercepts using PQC.
      </p>

      {/* Phase Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <PhaseCard
          num="01"
          title="Traditional Session"
          desc="RSA-2048 encrypted banking session"
          color="#ff3366"
          detail={demoData?.phase_1_traditional}
          active={!!demoData}
        />
        <PhaseCard
          num="02"
          title="Quantum Attack"
          desc="Shor's Algorithm breaks RSA in ~8h"
          color="#f97316"
          detail={null}
          active={running || !!demoData}
        />
        <PhaseCard
          num="03"
          title="QuantumShield PQC"
          desc="CRYSTALS-Kyber + Dilithium blocks it"
          color="#00ff88"
          detail={demoData?.phase_3_pqc_protected}
          active={!running && !!demoData}
        />
      </div>

      {/* Run button */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
        <button
          onClick={runDemo}
          disabled={running}
          style={{
            padding: '14px 40px', borderRadius: 12,
            background: running ? '#1a4a7a' : 'linear-gradient(135deg, #ff3366, #7c3aed)',
            border: 'none', color: '#fff', fontSize: 14, fontWeight: 700,
            cursor: running ? 'not-allowed' : 'pointer', letterSpacing: 0.5,
            minWidth: 240
          }}
        >
          {running ? '◈ Simulation Running...' : '⚡ Run Quantum Attack Demo'}
        </button>
      </div>

      {/* Attack Timeline */}
      {steps.length > 0 && (
        <div style={{
          background: '#0a1628',
          border: '1px solid #1a4a7a',
          borderRadius: 16, padding: 24
        }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0', marginBottom: 20 }}>
            Attack Timeline — Live Feed
          </h2>
          <div style={{ position: 'relative' }}>
            {/* Timeline line */}
            <div style={{
              position: 'absolute', left: 20, top: 20, bottom: 20, width: 2,
              background: '#1a4a7a'
            }} />
            <div className="space-y-4">
              {steps.map((step, i) => {
                const cfg = STATUS_CONFIG[step.status] || STATUS_CONFIG.attack;
                const visible = i <= visibleIdx;
                return (
                  <div
                    key={step.step}
                    style={{
                      display: 'flex', gap: 16,
                      opacity: visible ? 1 : 0.15,
                      transition: 'opacity 0.5s ease',
                      paddingLeft: 12
                    }}
                  >
                    {/* Circle */}
                    <div style={{
                      width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                      background: cfg.bg, border: `2px solid ${cfg.color}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 16, color: cfg.color, zIndex: 1
                    }}>
                      {visible ? cfg.icon : step.step}
                    </div>
                    {/* Content */}
                    <div style={{
                      flex: 1, padding: '10px 16px', borderRadius: 10,
                      background: visible ? cfg.bg : 'transparent',
                      border: `1px solid ${visible ? cfg.color + '30' : '#1a4a7a'}`,
                      transition: 'all 0.5s ease'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <div style={{ fontSize: 11, color: cfg.color, fontWeight: 700, letterSpacing: 0.5 }}>
                          {step.phase.replace(/_/g, ' ')}
                        </div>
                        <ThreatBadge level={step.threat_level} />
                      </div>
                      <div style={{ fontSize: 13, color: '#e2e8f0', fontWeight: 500 }}>
                        {step.message}
                      </div>
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                        {step.detail}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Conclusion */}
          {!running && visibleIdx >= steps.length - 1 && (
            <div style={{
              marginTop: 24, padding: '16px 20px', borderRadius: 12,
              background: 'rgba(0,255,136,0.08)',
              border: '1px solid rgba(0,255,136,0.3)',
              fontSize: 13, color: '#00ff88', textAlign: 'center', fontWeight: 600
            }}>
              ✓ QuantumShield successfully blocked the quantum attack.
              Session secured with CRYSTALS-Kyber-512 + Dilithium-2 (FIPS 203/204).
              Attack intelligence captured. HoneyVault trap deployed.
            </div>
          )}
        </div>
      )}

      {/* PQC vs Classical Comparison */}
      <div className="grid grid-cols-2 gap-4 mt-6">
        <CompareCard
          title="Before: RSA-2048"
          color="#ff3366"
          items={[
            { label: 'Key Exchange',      value: 'ECDH P-256 (breakable)',  bad: true },
            { label: 'Signatures',        value: 'ECDSA (Shor-vulnerable)', bad: true },
            { label: 'Encryption',        value: 'AES-128 (Grover-halved)', bad: true },
            { label: 'Quantum Safe',      value: 'NO ✗',                    bad: true },
            { label: 'Break Time (CRQC)', value: '~8 hours',                bad: true },
          ]}
        />
        <CompareCard
          title="After: QuantumShield PQC"
          color="#00ff88"
          items={[
            { label: 'Key Exchange',      value: 'CRYSTALS-Kyber-512 (FIPS 203)', bad: false },
            { label: 'Signatures',        value: 'CRYSTALS-Dilithium-2 (FIPS 204)', bad: false },
            { label: 'Encryption',        value: 'AES-256-GCM (quantum-safe)',    bad: false },
            { label: 'Quantum Safe',      value: 'YES ✓',                          bad: false },
            { label: 'Break Time (CRQC)', value: '> 10^30 years',                  bad: false },
          ]}
        />
      </div>
    </div>
  );
}

function PhaseCard({ num, title, desc, color, detail, active }: any) {
  return (
    <div style={{
      background: '#0a1628',
      border: `1px solid ${active ? color + '50' : '#1a4a7a'}`,
      borderRadius: 12, padding: 16,
      opacity: active ? 1 : 0.5,
      transition: 'all 0.5s'
    }}>
      <div style={{ fontSize: 28, fontWeight: 800, color: `${color}40`, lineHeight: 1 }}>{num}</div>
      <div style={{ fontSize: 13, fontWeight: 700, color, marginTop: 4 }}>{title}</div>
      <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>{desc}</div>
      {detail && (
        <div style={{ marginTop: 10, fontSize: 10, fontFamily: 'monospace', color: `${color}90` }}>
          {Object.entries(detail).slice(0, 3).map(([k, v]: any) => (
            <div key={k}>{k.replace(/_/g, ' ')}: {String(v).slice(0, 30)}</div>
          ))}
        </div>
      )}
    </div>
  );
}

function ThreatBadge({ level }: { level: string }) {
  const c = { CRITICAL: '#ff3366', HIGH: '#f97316', MEDIUM: '#fbbf24', LOW: '#00ff88', NONE: '#00ff88' }[level] || '#94a3b8';
  return (
    <span style={{
      fontSize: 9, fontWeight: 700, letterSpacing: 1, padding: '2px 7px', borderRadius: 12,
      background: `${c}15`, border: `1px solid ${c}40`, color: c
    }}>{level}</span>
  );
}

function CompareCard({ title, color, items }: { title: string; color: string; items: any[] }) {
  return (
    <div style={{
      background: '#0a1628',
      border: `1px solid ${color}30`,
      borderRadius: 12, padding: 16
    }}>
      <div style={{ fontSize: 13, fontWeight: 700, color, marginBottom: 12 }}>{title}</div>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: '#64748b' }}>{item.label}</span>
            <span style={{ fontSize: 11, color: item.bad ? '#ff3366' : '#00ff88', fontWeight: 500 }}>
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function delay(ms: number) {
  return new Promise(res => setTimeout(res, ms));
}
