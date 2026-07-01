import React, { useState, useEffect } from 'react';
import { pqcAPI } from '../utils/api';

export default function PQCExplorer() {
  const [algorithms, setAlgorithms]   = useState<any[]>([]);
  const [comparison, setComparison]   = useState<any[]>([]);
  const [demoResult, setDemoResult]   = useState<any>(null);
  const [keygenResult, setKeygen]     = useState<any>(null);
  const [algo, setAlgo]               = useState('both');
  const [loading, setLoading]         = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  useEffect(() => {
    Promise.all([pqcAPI.algorithms(), pqcAPI.comparison()]).then(([a, c]) => {
      setAlgorithms(a.data.supported_algorithms || []);
      setComparison(c.data.comparison || []);
    });
  }, []);

  const runKeygen = async () => {
    setLoading(true);
    try {
      const res = await pqcAPI.keygen({ user_id: 'demo_user', algorithm: algo });
      setKeygen(res.data);
    } finally { setLoading(false); }
  };

  const runEncrypt = async () => {
    setDemoLoading(true);
    try {
      const res = await pqcAPI.demoEncrypt();
      setDemoResult(res.data);
    } finally { setDemoLoading(false); }
  };

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#e2e8f0', marginBottom: 4 }}>⬡ PQC Explorer</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Explore NIST-standardized post-quantum algorithms. Generate keys, encrypt data, verify signatures.
      </p>

      {/* Algorithm Cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {algorithms.map((a, i) => (
          <AlgoCard key={i} algo={a} />
        ))}
      </div>

      {/* Keygen Demo */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div style={{ background: '#0a1628', border: '1px solid #1a4a7a', borderRadius: 12, padding: 20 }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, color: '#00d4ff', marginBottom: 16 }}>
            Generate PQC Keypair
          </h3>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>Algorithm Suite</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {['kyber', 'dilithium', 'both'].map(a => (
                <button key={a} onClick={() => setAlgo(a)} style={{
                  padding: '6px 14px', borderRadius: 8, border: '1px solid',
                  borderColor: algo === a ? '#00d4ff' : '#1a4a7a',
                  background: algo === a ? 'rgba(0,212,255,0.1)' : 'transparent',
                  color: algo === a ? '#00d4ff' : '#64748b',
                  fontSize: 12, cursor: 'pointer', textTransform: 'capitalize'
                }}>{a}</button>
              ))}
            </div>
          </div>
          <button onClick={runKeygen} disabled={loading} style={{
            width: '100%', padding: '10px 0', borderRadius: 8,
            background: 'linear-gradient(135deg, #0f3460, #2563eb)',
            border: '1px solid #00d4ff', color: '#00d4ff',
            fontSize: 12, fontWeight: 700, cursor: 'pointer', letterSpacing: 0.5
          }}>
            {loading ? '◈ Generating...' : '⬡ Generate Keys'}
          </button>

          {keygenResult && (
            <div style={{ marginTop: 16, padding: 12, borderRadius: 8, background: '#0d2137', border: '1px solid #1a4a7a' }}>
              <div style={{ fontSize: 11, fontFamily: 'monospace', lineHeight: 1.8, color: '#e2e8f0' }}>
                <div><span style={{ color: '#00d4ff' }}>Algorithm: </span>{keygenResult.algorithm}</div>
                <div><span style={{ color: '#00d4ff' }}>NIST Standard: </span>{keygenResult.nist_standard}</div>
                <div><span style={{ color: '#00d4ff' }}>Key ID: </span><span style={{ color: '#00ff88' }}>{keygenResult.public_key_id}</span></div>
                <div><span style={{ color: '#00d4ff' }}>Key Size: </span>{keygenResult.key_size_bytes} bytes</div>
                <div style={{ color: '#00ff88', marginTop: 4 }}>✓ {keygenResult.message}</div>
              </div>
            </div>
          )}
        </div>

        {/* Encryption Demo */}
        <div style={{ background: '#0a1628', border: '1px solid #1a4a7a', borderRadius: 12, padding: 20 }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, color: '#7c3aed', marginBottom: 16 }}>
            Hybrid Encryption Demo
          </h3>
          <div style={{
            padding: '12px 14px', borderRadius: 8, marginBottom: 16,
            background: 'rgba(124,58,237,0.05)', border: '1px solid rgba(124,58,237,0.2)',
            fontFamily: 'monospace', fontSize: 11, color: '#94a3b8'
          }}>
            Plaintext: "IDBI Bank Transaction: ₹1,00,000 NEFT to Account XXXX8732"
          </div>
          <button onClick={runEncrypt} disabled={demoLoading} style={{
            width: '100%', padding: '10px 0', borderRadius: 8,
            background: 'linear-gradient(135deg, #3b0764, #7c3aed)',
            border: '1px solid rgba(124,58,237,0.5)', color: '#c4b5fd',
            fontSize: 12, fontWeight: 700, cursor: 'pointer', letterSpacing: 0.5
          }}>
            {demoLoading ? '◈ Encrypting...' : '⬡ Encrypt with Kyber + AES-256-GCM'}
          </button>

          {demoResult && (
            <div style={{ marginTop: 16, padding: 12, borderRadius: 8, background: '#0d2137', border: '1px solid #1a4a7a' }}>
              <div style={{ fontSize: 11, fontFamily: 'monospace', lineHeight: 1.8, color: '#e2e8f0' }}>
                <div><span style={{ color: '#7c3aed' }}>Algorithm: </span>{demoResult.algorithm}</div>
                <div><span style={{ color: '#7c3aed' }}>Kyber Key ID: </span><span style={{ color: '#00ff88' }}>{demoResult.kyber_key_id}</span></div>
                <div><span style={{ color: '#7c3aed' }}>Shared Secret: </span>{demoResult.shared_secret_preview}</div>
                <div><span style={{ color: '#7c3aed' }}>Ciphertext: </span>{demoResult.encrypted_preview}</div>
                <div><span style={{ color: '#7c3aed' }}>Auth Tag: </span>{demoResult.auth_tag}</div>
                <div style={{ color: '#00ff88', marginTop: 4 }}>✓ Quantum-safe encryption complete</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Comparison Table */}
      <div style={{ background: '#0a1628', border: '1px solid #1a4a7a', borderRadius: 12, padding: 20 }}>
        <h3 style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0', marginBottom: 16 }}>
          Classical vs Post-Quantum Algorithms
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #1a4a7a' }}>
                {['Classical', 'PQC Equivalent', 'NIST Standard', 'Use Case', 'Classical Safe', 'PQC Safe'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '8px 12px', color: '#64748b', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparison.map((row, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #0d2137' }}>
                  <td style={{ padding: '10px 12px', color: '#ff3366', fontWeight: 600 }}>{row.classical}</td>
                  <td style={{ padding: '10px 12px', color: '#00d4ff', fontWeight: 600 }}>{row.pqc_equivalent}</td>
                  <td style={{ padding: '10px 12px', color: '#7c3aed' }}>{row.nist_standard}</td>
                  <td style={{ padding: '10px 12px', color: '#94a3b8' }}>{row.use_case}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <SafeBadge safe={row.classical_quantum_safe} />
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <SafeBadge safe={row.pqc_quantum_safe} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lattice visual explanation */}
      <div style={{ background: '#0a1628', border: '1px solid #1a4a7a', borderRadius: 12, padding: 20, marginTop: 16 }}>
        <h3 style={{ fontSize: 13, fontWeight: 600, color: '#00d4ff', marginBottom: 12 }}>
          Why Lattice Cryptography is Quantum-Safe
        </h3>
        <div className="grid grid-cols-3 gap-4">
          {[
            { title: 'RSA Security',       color: '#ff3366', desc: 'Based on factoring large integers. Shor\'s algorithm solves this in polynomial time on a quantum computer.' },
            { title: 'ECC Security',       color: '#f97316', desc: 'Based on elliptic curve discrete log. Also solved efficiently by Shor\'s algorithm.' },
            { title: 'Kyber/Dilithium',    color: '#00ff88', desc: 'Based on the hardness of Learning With Errors (LWE) over lattices. No known quantum algorithm can solve this efficiently.' },
          ].map((item, i) => (
            <div key={i} style={{
              padding: '14px 16px', borderRadius: 10,
              background: `${item.color}08`, border: `1px solid ${item.color}20`
            }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: item.color, marginBottom: 8 }}>{item.title}</div>
              <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.6 }}>{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AlgoCard({ algo }: { algo: any }) {
  const typeColors: Record<string, string> = {
    'Key Encapsulation Mechanism (KEM)': '#00d4ff',
    'Digital Signature Algorithm':        '#7c3aed',
    'Symmetric Encryption':               '#00ff88',
    'Cryptographic Hash':                 '#fbbf24',
  };
  const color = typeColors[algo.type] || '#94a3b8';

  return (
    <div style={{
      background: '#0a1628',
      border: `1px solid ${color}30`,
      borderRadius: 12, padding: 20
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color }}>{algo.name}</div>
          <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{algo.type}</div>
        </div>
        <div style={{
          padding: '3px 10px', borderRadius: 12, fontSize: 10, fontWeight: 700,
          background: '#00ff8815', border: '1px solid #00ff8840', color: '#00ff88'
        }}>✓ QUANTUM SAFE</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <InfoRow label="NIST Standard" value={algo.nist_standard} color={color} />
        <InfoRow label="Security Level" value={String(algo.security_level)} color={color} />
        {algo.public_key_size && <InfoRow label="Public Key" value={`${algo.public_key_size}B`} color={color} />}
        {algo.key_size && <InfoRow label="Key Size" value={`${algo.key_size * 8}-bit`} color={color} />}
        <InfoRow label="Replaces" value={algo.replaces} color="#ff3366" />
      </div>
    </div>
  );
}

function InfoRow({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div>
      <div style={{ fontSize: 10, color: '#475569' }}>{label}</div>
      <div style={{ fontSize: 11, fontWeight: 600, color }}>{value}</div>
    </div>
  );
}

function SafeBadge({ safe }: { safe: boolean }) {
  return (
    <span style={{
      padding: '2px 8px', borderRadius: 12, fontSize: 10, fontWeight: 700,
      background: safe ? '#00ff8815' : '#ff336615',
      border: `1px solid ${safe ? '#00ff8840' : '#ff336640'}`,
      color: safe ? '#00ff88' : '#ff3366'
    }}>
      {safe ? '✓ SAFE' : '✗ VULNERABLE'}
    </span>
  );
}
