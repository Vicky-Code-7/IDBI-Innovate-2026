import React, { useState, useRef, useCallback } from 'react';
import { authAPI } from '../utils/api';

type KeyEvent = { key: string; press_time: number; release_time: number };

export default function LoginDemo() {
  const [userId, setUserId]       = useState('alice');
  const [password, setPassword]   = useState('');
  const [usePqc, setUsePqc]       = useState(true);
  const [loading, setLoading]     = useState(false);
  const [result, setResult]       = useState<any>(null);
  const [keyEvents, setKeyEvents] = useState<KeyEvent[]>([]);
  const [typing, setTyping]       = useState(false);
  const pressMap = useRef<Record<string, number>>({});

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    pressMap.current[e.key] = performance.now() / 1000;
    setTyping(true);
  }, []);

  const handleKeyUp = useCallback((e: React.KeyboardEvent) => {
    const pressTime = pressMap.current[e.key];
    if (pressTime !== undefined) {
      const releaseTime = performance.now() / 1000;
      setKeyEvents(prev => [...prev, { key: e.key, press_time: pressTime, release_time: releaseTime }]);
    }
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await authAPI.login({
        user_id: userId,
        password: password || 'SecurePass@123',
        device_id: userId === 'alice' ? 'dev_a1b2c3' : 'dev_unknown_999',
        keystroke_events: keyEvents,
        current_hour: new Date().getHours() + new Date().getMinutes() / 60,
        use_pqc: usePqc,
      });
      setResult({ ...res.data, error: false });
    } catch (err: any) {
      setResult({ error: true, message: err.response?.data?.detail || 'Login failed' });
    } finally {
      setLoading(false);
    }
  };

  const riskColor = (level: string) => ({
    LOW: '#00ff88', MEDIUM: '#fbbf24', HIGH: '#f97316', CRITICAL: '#ff3366'
  }[level] || '#94a3b8');

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#e2e8f0', marginBottom: 4 }}>
        ⊕ Behavioral Authentication Demo
      </h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Type your password naturally — the AI analyzes your keystroke rhythm, timing, and device to build a behavioral trust score.
      </p>

      <div className="grid grid-cols-2 gap-6">
        {/* Login Form */}
        <div style={{
          background: '#0a1628',
          border: '1px solid #1a4a7a',
          borderRadius: 16, padding: 24
        }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: '#00d4ff', marginBottom: 20 }}>
            IDBI Bank — QuantumShield Login
          </h2>

          {/* User selector */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 6 }}>
              Select Test User
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              {['alice', 'bob', 'attacker'].map(u => (
                <button
                  key={u}
                  onClick={() => { setUserId(u); setKeyEvents([]); setResult(null); }}
                  style={{
                    padding: '6px 14px', borderRadius: 8, border: '1px solid',
                    borderColor: userId === u ? '#00d4ff' : '#1a4a7a',
                    background: userId === u ? 'rgba(0,212,255,0.1)' : 'transparent',
                    color: userId === u ? '#00d4ff' : '#64748b',
                    fontSize: 12, cursor: 'pointer', fontWeight: userId === u ? 600 : 400
                  }}
                >{u}</button>
              ))}
            </div>
          </div>

          {/* User info */}
          <div style={{
            padding: '10px 12px', borderRadius: 8,
            background: userId === 'attacker' ? 'rgba(255,51,102,0.08)' : 'rgba(0,212,255,0.05)',
            border: `1px solid ${userId === 'attacker' ? '#ff336630' : '#00d4ff20'}`,
            marginBottom: 16, fontSize: 11, color: '#94a3b8'
          }}>
            {userId === 'alice' && '✓ Alice: Normal user · Device dev_a1b2c3 · Typical session hours 9-15h'}
            {userId === 'bob'   && '✓ Bob: Normal user · Device dev_d4e5f6 · Active account'}
            {userId === 'attacker' && '⚠ Attacker: Unknown device · 3AM login · Huge transaction'}
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 6 }}>
              Password <span style={{ color: '#475569' }}>(type slowly or fast to test rhythm detection)</span>
            </label>
            <input
              type="password"
              placeholder="SecurePass@123"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              onKeyUp={handleKeyUp}
              style={{
                width: '100%', padding: '10px 12px', borderRadius: 8,
                background: '#0d2137', border: '1px solid #1a4a7a',
                color: '#e2e8f0', fontSize: 13, outline: 'none'
              }}
            />
            {typing && (
              <div style={{ fontSize: 10, color: '#00ff88', marginTop: 4 }}>
                ◈ {keyEvents.length} keystrokes captured · Behavioral analysis active
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <input type="checkbox" id="pqc" checked={usePqc} onChange={e => setUsePqc(e.target.checked)} />
            <label htmlFor="pqc" style={{ fontSize: 12, color: '#64748b', cursor: 'pointer' }}>
              Enable PQC session (CRYSTALS-Kyber-512)
            </label>
          </div>

          <button
            onClick={handleLogin}
            disabled={loading}
            style={{
              width: '100%', padding: '12px 0', borderRadius: 10,
              background: loading ? '#1a4a7a' : 'linear-gradient(135deg, #00d4ff, #7c3aed)',
              border: 'none', color: '#fff', fontSize: 13, fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer', letterSpacing: 0.5
            }}
          >
            {loading ? '◈ Analyzing Behavior...' : '⊕ Authenticate with QuantumShield'}
          </button>
        </div>

        {/* Result Panel */}
        <div style={{
          background: '#0a1628',
          border: '1px solid #1a4a7a',
          borderRadius: 16, padding: 24
        }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0', marginBottom: 16 }}>
            Authentication Result
          </h2>

          {!result && (
            <div style={{ color: '#475569', fontSize: 13, textAlign: 'center', paddingTop: 40 }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>⊕</div>
              <div>Login to see real-time behavioral analysis</div>
            </div>
          )}

          {result && !result.error && (
            <div className="space-y-4">
              {/* Trust Score */}
              <div style={{
                textAlign: 'center', padding: '20px 0',
                border: `1px solid ${riskColor(result.risk_level)}30`,
                borderRadius: 12,
                background: `${riskColor(result.risk_level)}08`
              }}>
                <div style={{ fontSize: 11, color: '#64748b', letterSpacing: 1, textTransform: 'uppercase' }}>
                  Behavioral Trust Score
                </div>
                <div style={{ fontSize: 56, fontWeight: 800, color: riskColor(result.risk_level) }}>
                  {result.trust_score}
                </div>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '4px 14px', borderRadius: 20,
                  background: `${riskColor(result.risk_level)}15`,
                  border: `1px solid ${riskColor(result.risk_level)}40`,
                  color: riskColor(result.risk_level),
                  fontSize: 11, fontWeight: 700, letterSpacing: 1
                }}>
                  ● {result.risk_level} RISK
                </div>
              </div>

              {/* Action */}
              <ActionBadge action={result.action} />

              {/* Components */}
              {result.behavioral_components && (
                <div>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 8, letterSpacing: 0.5 }}>
                    BEHAVIORAL COMPONENTS
                  </div>
                  {Object.entries(result.behavioral_components).map(([k, v]: [string, any]) => (
                    <div key={k} style={{ marginBottom: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                        <span style={{ fontSize: 11, color: '#94a3b8', textTransform: 'capitalize' }}>
                          {k.replace(/_/g, ' ')}
                        </span>
                        <span style={{ fontSize: 11, color: scoreColor(v) }}>{v}</span>
                      </div>
                      <div style={{ height: 4, background: '#1a4a7a', borderRadius: 2 }}>
                        <div style={{
                          height: '100%', width: `${v}%`,
                          background: scoreColor(v), borderRadius: 2
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* PQC Session */}
              {result.pqc_session_id && (
                <div style={{
                  padding: '10px 12px', borderRadius: 8,
                  background: 'rgba(0,212,255,0.05)',
                  border: '1px solid rgba(0,212,255,0.2)',
                  fontSize: 11, color: '#00d4ff', fontFamily: 'monospace'
                }}>
                  ⬡ PQC Session: {result.pqc_session_id}
                </div>
              )}
            </div>
          )}

          {result?.error && (
            <div style={{
              padding: 16, borderRadius: 10,
              background: 'rgba(255,51,102,0.08)',
              border: '1px solid rgba(255,51,102,0.2)',
              color: '#ff3366', fontSize: 13
            }}>
              ✗ {result.message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ActionBadge({ action }: { action: string }) {
  const config: Record<string, { color: string; icon: string; desc: string }> = {
    APPROVE:           { color: '#00ff88', icon: '✓', desc: 'Seamless approval — no friction' },
    CHALLENGE:         { color: '#fbbf24', icon: '◉', desc: 'Biometric + OTP verification required' },
    QUANTUM_CHALLENGE: { color: '#f97316', icon: '⚡', desc: 'Quantum-grade PQC challenge required' },
    BLOCK_TRAP:        { color: '#ff3366', icon: '✗', desc: 'Access blocked — HoneyVault activated' },
  };
  const cfg = config[action] || { color: '#94a3b8', icon: '?', desc: action };
  return (
    <div style={{
      padding: '12px 16px', borderRadius: 10,
      background: `${cfg.color}10`,
      border: `1px solid ${cfg.color}40`,
      display: 'flex', alignItems: 'center', gap: 12
    }}>
      <div style={{ fontSize: 20, color: cfg.color }}>{cfg.icon}</div>
      <div>
        <div style={{ fontSize: 12, fontWeight: 700, color: cfg.color, letterSpacing: 0.5 }}>{action}</div>
        <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{cfg.desc}</div>
      </div>
    </div>
  );
}

function scoreColor(v: number) {
  if (v >= 75) return '#00ff88';
  if (v >= 45) return '#fbbf24';
  return '#ff3366';
}
