import React, { useState, useEffect } from 'react';
import { riskAPI } from '../utils/api';
const INFRA_OPTIONS = [
  { id: 'legacy',       label: 'Legacy Banking',   desc: 'RSA + ECC + AES-128 — current IDBI setup', color: '#ff3366' },
  { id: 'transitional', label: 'Transitional',      desc: 'Hybrid classical + partial PQC',           color: '#fbbf24' },
  { id: 'pqc_ready',   label: 'PQC Ready',         desc: 'Full CRYSTALS suite — QuantumShield',       color: '#00ff88' },
];

export default function RiskSimulator() {
  const [infra, setInfra]         = useState('legacy');
  const [assessment, setAssessment] = useState<any>(null);
  const [loading, setLoading]     = useState(false);

  useEffect(() => { runAssessment('legacy'); }, []);

  const runAssessment = async (infraType: string) => {
    setLoading(true);
    setInfra(infraType);
    try {
      const res = await riskAPI.assess({ infrastructure: infraType });
      setAssessment(res.data);
    } finally {
      setLoading(false);
    }
  };

  const riskColor = (level: string) =>
    ({ CRITICAL: '#ff3366', HIGH: '#f97316', MEDIUM: '#fbbf24', LOW: '#00ff88' }[level] || '#94a3b8');

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#e2e8f0', marginBottom: 4 }}>
        ◉ Quantum Risk Simulator
      </h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Select your banking infrastructure to see how quantum computers threaten your cryptographic posture.
      </p>

      {/* Infrastructure Selector */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {INFRA_OPTIONS.map(opt => (
          <button
            key={opt.id}
            onClick={() => runAssessment(opt.id)}
            style={{
              padding: '16px 20px', borderRadius: 12, textAlign: 'left', cursor: 'pointer',
              border: `2px solid ${infra === opt.id ? opt.color : '#1a4a7a'}`,
              background: infra === opt.id ? `${opt.color}10` : '#0a1628',
              transition: 'all 0.2s'
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: infra === opt.id ? opt.color : '#e2e8f0' }}>
              {opt.label}
            </div>
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>{opt.desc}</div>
          </button>
        ))}
      </div>

      {loading && (
        <div style={{ color: '#00d4ff', fontFamily: 'monospace', fontSize: 12, padding: '20px 0' }}>
          ◈ Running quantum risk assessment...
        </div>
      )}

      {assessment && !loading && (
        <div className="space-y-6">
          {/* Overall Score */}
          <div style={{
            background: '#0a1628',
            border: `1px solid ${riskColor(assessment.risk_level)}30`,
            borderRadius: 16, padding: 24,
            display: 'flex', gap: 32, alignItems: 'center'
          }}>
            {/* Big score */}
            <div style={{ textAlign: 'center', flexShrink: 0 }}>
              <div style={{ fontSize: 11, color: '#64748b', letterSpacing: 1, marginBottom: 4 }}>
                QUANTUM RISK SCORE
              </div>
              <div style={{
                fontSize: 64, fontWeight: 900,
                color: riskColor(assessment.risk_level),
                lineHeight: 1
              }}>{assessment.risk_score}</div>
              <div style={{
                marginTop: 8, padding: '4px 16px', borderRadius: 20, display: 'inline-block',
                background: `${riskColor(assessment.risk_level)}15`,
                border: `1px solid ${riskColor(assessment.risk_level)}40`,
                color: riskColor(assessment.risk_level),
                fontSize: 11, fontWeight: 700, letterSpacing: 1
              }}>{assessment.risk_level}</div>
            </div>

            {/* Details */}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0', marginBottom: 8 }}>
                {assessment.recommendation}
              </div>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                Quantum threat horizon: <span style={{ color: '#fbbf24' }}>{assessment.quantum_threat_horizon}</span>
              </div>
              <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                <Chip label={`${assessment.exposed_algorithms?.length ?? 0} Exposed`} color="#ff3366" />
                <Chip label={`${assessment.protected_algorithms?.length ?? 0} Protected`} color="#00ff88" />
              </div>
            </div>
          </div>

          {/* Vulnerability table + radar */}
          <div className="grid grid-cols-2 gap-4">
            {/* Exposed algorithms */}
            <div style={{ background: '#0a1628', border: '1px solid #1a4a7a', borderRadius: 12, padding: 16 }}>
              <h3 style={{ fontSize: 13, fontWeight: 600, color: '#ff3366', marginBottom: 12 }}>
                ✗ Vulnerable Algorithms ({assessment.exposed_algorithms?.length})
              </h3>
              {(assessment.exposed_algorithms || []).length === 0 ? (
                <div style={{ color: '#00ff88', fontSize: 12 }}>✓ No exposed algorithms — PQC Ready!</div>
              ) : (
                <div className="space-y-3">
                  {assessment.exposed_algorithms.map((v: any, i: number) => (
                    <div key={i} style={{
                      padding: '10px 12px', borderRadius: 8,
                      background: 'rgba(255,51,102,0.05)',
                      border: '1px solid rgba(255,51,102,0.2)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: '#ff3366' }}>{v.target}</div>
                        <div style={{
                          fontSize: 10, padding: '2px 8px', borderRadius: 10,
                          background: cvssColor(v.cvss_score) + '20',
                          border: `1px solid ${cvssColor(v.cvss_score)}40`,
                          color: cvssColor(v.cvss_score), fontWeight: 700
                        }}>CVSS {v.cvss_score}</div>
                      </div>
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                        Quantum break: <span style={{ color: '#fbbf24' }}>{v.quantum_hours}h</span> ·
                        Attack: <span style={{ color: '#f97316' }}>{v.quantum_algorithm}</span>
                      </div>
                      <div style={{ fontSize: 10, color: '#475569', marginTop: 2 }}>
                        Qubits required: {v.qubit_requirement.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Radar or Timeline */}
            <div style={{ background: '#0a1628', border: '1px solid #1a4a7a', borderRadius: 12, padding: 16 }}>
              <h3 style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0', marginBottom: 12 }}>
                Quantum Attack Timeline (by Year)
              </h3>
              <div className="space-y-2">
                {(assessment.attack_timeline || []).map((t: any, i: number) => (
                  <div key={i}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                      <span style={{ fontSize: 11, color: '#94a3b8' }}>
                        {t.year} · {t.qubits.toLocaleString()} qubits
                      </span>
                      <span style={{ fontSize: 10, color: t.algorithms_at_risk.length > 0 ? '#ff3366' : '#00ff88' }}>
                        {t.algorithms_at_risk.length > 0
                          ? `${t.algorithms_at_risk.length} at risk`
                          : '✓ Safe'}
                      </span>
                    </div>
                    <div style={{ height: 5, background: '#1a4a7a', borderRadius: 3 }}>
                      <div style={{
                        height: '100%',
                        width: `${Math.min(100, t.algorithms_at_risk.length * 25)}%`,
                        background: t.algorithms_at_risk.length > 0
                          ? 'linear-gradient(90deg, #ff3366, #f97316)'
                          : '#00ff88',
                        borderRadius: 3, transition: 'width 0.8s ease'
                      }} />
                    </div>
                    {t.algorithms_at_risk.length > 0 && (
                      <div style={{ fontSize: 10, color: '#475569', marginTop: 2 }}>
                        {t.algorithms_at_risk.join(', ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Protected algorithms */}
          <div style={{ background: '#0a1628', border: '1px solid #1a4a7a', borderRadius: 12, padding: 16 }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: '#00ff88', marginBottom: 12 }}>
              ✓ Quantum-Safe Algorithms
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {(assessment.protected_algorithms || []).map((v: any, i: number) => (
                <div key={i} style={{
                  padding: '10px 12px', borderRadius: 8,
                  background: 'rgba(0,255,136,0.05)',
                  border: '1px solid rgba(0,255,136,0.2)'
                }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#00ff88' }}>{v.target}</div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 3 }}>
                    {v.quantum_algorithm} — <span style={{ color: '#00ff88' }}>RESISTANT</span>
                  </div>
                  <div style={{ fontSize: 10, color: '#475569', marginTop: 2 }}>CVSS: 0.0 (safe)</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Chip({ label, color }: { label: string; color: string }) {
  return (
    <span style={{
      padding: '3px 10px', borderRadius: 12, fontSize: 11, fontWeight: 600,
      background: `${color}15`, border: `1px solid ${color}40`, color
    }}>{label}</span>
  );
}

function cvssColor(score: number) {
  if (score >= 9) return '#ff3366';
  if (score >= 7) return '#f97316';
  if (score >= 4) return '#fbbf24';
  return '#00ff88';
}
