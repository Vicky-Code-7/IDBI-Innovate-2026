import React, { useEffect, useState } from 'react';
import { riskAPI, txnAPI } from '../utils/api';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';

const RISK_COLORS: Record<string, string> = {
  'Excellent': '#00ff88',
  'Good':      '#00d4ff',
  'Moderate':  '#fbbf24',
  'High Risk': '#f97316',
  'Critical':  '#ff3366',
};

const THREAT_TIMELINE = [
  { year: '2025', qubits: 1000,    risk: 15 },
  { year: '2026', qubits: 4000,    risk: 30 },
  { year: '2027', qubits: 10000,   risk: 55 },
  { year: '2028', qubits: 50000,   risk: 78 },
  { year: '2029', qubits: 100000,  risk: 90 },
  { year: '2030', qubits: 1000000, risk: 98 },
];

export default function Dashboard() {
  const [stats, setStats]       = useState<any>(null);
  const [fraudStats, setFraud]  = useState<any>(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([riskAPI.dashboardStats(), txnAPI.fraudStats()])
      .then(([r, f]) => { setStats(r.data); setFraud(f.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSkeleton />;

  const trustDist = stats?.trust_score_distribution || [];
  const pqcUsage  = stats?.pqc_algorithm_usage || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#e2e8f0' }}>
          Security Operations Center
        </h1>
        <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
          QuantumShield Vault · Real-time post-quantum threat monitoring
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-4 gap-4">
        <KpiCard title="Quantum Threats Blocked" value={stats?.quantum_threats_blocked_today ?? 47}    color="#ff3366" icon="⚡" />
        <KpiCard title="PQC Sessions Active"      value={stats?.pqc_sessions_active ?? 1283}            color="#00d4ff" icon="⬡" />
        <KpiCard title="Behavioral Anomalies"     value={stats?.behavioral_anomalies_detected ?? 31}    color="#fbbf24" icon="◉" />
        <KpiCard title="HoneyVault Traps"         value={stats?.honeyvault_activations ?? 3}            color="#00ff88" icon="⚗" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-2 gap-4">
        {/* Quantum Threat Timeline */}
        <Card title="Quantum Threat Horizon (IBM Roadmap)" accent="#ff3366">
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={THREAT_TIMELINE}>
              <defs>
                <linearGradient id="threatGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ff3366" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#ff3366" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1a4a7a" strokeDasharray="3 3" />
              <XAxis dataKey="year" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} unit="%" />
              <Tooltip
                contentStyle={{ background: '#0a1628', border: '1px solid #1a4a7a', borderRadius: 8 }}
                labelStyle={{ color: '#e2e8f0' }}
              />
              <Area type="monotone" dataKey="risk" stroke="#ff3366" fill="url(#threatGrad)" name="RSA Vulnerability %" />
            </AreaChart>
          </ResponsiveContainer>
          <p style={{ fontSize: 11, color: '#475569', marginTop: 8 }}>
            ⚠ RSA-2048 becomes breakable when CRQC reaches ~4,096 qubits (est. 2026–2028)
          </p>
        </Card>

        {/* Trust Score Distribution */}
        <Card title="User Trust Score Distribution" accent="#00d4ff">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={trustDist}>
              <CartesianGrid stroke="#1a4a7a" strokeDasharray="3 3" />
              <XAxis dataKey="range" tick={{ fill: '#64748b', fontSize: 10 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#0a1628', border: '1px solid #1a4a7a', borderRadius: 8 }}
                labelStyle={{ color: '#e2e8f0' }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {trustDist.map((entry: any) => (
                  <Cell key={entry.label} fill={RISK_COLORS[entry.label] || '#00d4ff'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-3 gap-4">
        {/* PQC Algorithm Usage */}
        <Card title="PQC Algorithm Usage" accent="#7c3aed">
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pqcUsage} dataKey="sessions" nameKey="algorithm" cx="50%" cy="50%" outerRadius={70}>
                {pqcUsage.map((_: any, i: number) => (
                  <Cell key={i} fill={['#00d4ff', '#7c3aed', '#00ff88', '#fbbf24'][i % 4]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#0a1628', border: '1px solid #1a4a7a', borderRadius: 8 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 mt-2">
            {pqcUsage.map((a: any, i: number) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#94a3b8' }}>
                <span style={{ color: ['#00d4ff', '#7c3aed', '#00ff88', '#fbbf24'][i % 4] }}>● {a.algorithm}</span>
                <span>{a.sessions.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Fraud Stats */}
        <Card title="Fraud Detection Today" accent="#00ff88">
          <div className="space-y-3 mt-2">
            <StatRow label="Total Transactions" value={fraudStats?.total_transactions_today ?? 1247} color="#e2e8f0" />
            <StatRow label="Flagged"             value={fraudStats?.flagged_transactions ?? 23}      color="#fbbf24" />
            <StatRow label="Blocked"             value={fraudStats?.blocked_transactions ?? 8}       color="#ff3366" />
            <StatRow label="PQC Protected"       value={fraudStats?.quantum_protected ?? 1239}       color="#00d4ff" />
            <StatRow label="Avg Trust Score"     value={`${fraudStats?.avg_trust_score ?? 78.4}`}   color="#00ff88" />
          </div>
        </Card>

        {/* Crypto Migration */}
        <Card title="PQC Migration Status" accent="#fbbf24">
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: '#00d4ff' }}>
              {stats?.crypto_migrations_complete ?? 78}%
            </div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>Sessions using PQC</div>
            <div style={{
              marginTop: 16,
              height: 8,
              borderRadius: 4,
              background: '#1a4a7a',
              overflow: 'hidden'
            }}>
              <div style={{
                height: '100%',
                width: `${stats?.crypto_migrations_complete ?? 78}%`,
                background: 'linear-gradient(90deg, #00d4ff, #7c3aed)',
                borderRadius: 4,
                transition: 'width 1s ease'
              }} />
            </div>
            <div style={{ marginTop: 12, fontSize: 11, color: '#475569' }}>
              Target: 100% PQC by Q4 2026
            </div>
          </div>
        </Card>
      </div>

      {/* Threat table */}
      <Card title="Active Threat Landscape" accent="#ff3366">
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #1a4a7a' }}>
              {['Threat Type', 'Count', 'Blocked', 'Status'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '8px 12px', color: '#64748b', fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(fraudStats?.threats_by_type || []).map((t: any, i: number) => (
              <tr key={i} style={{ borderBottom: '1px solid #0d2137' }}>
                <td style={{ padding: '8px 12px', color: '#e2e8f0' }}>{t.type}</td>
                <td style={{ padding: '8px 12px', color: '#fbbf24' }}>{t.count}</td>
                <td style={{ padding: '8px 12px', color: '#00ff88' }}>{t.blocked}</td>
                <td style={{ padding: '8px 12px' }}>
                  <span style={{
                    padding: '2px 8px', borderRadius: 12, fontSize: 10, fontWeight: 600,
                    background: t.blocked === t.count ? '#00ff8820' : '#ff336620',
                    color: t.blocked === t.count ? '#00ff88' : '#ff3366',
                    border: `1px solid ${t.blocked === t.count ? '#00ff8840' : '#ff336640'}`
                  }}>
                    {t.blocked === t.count ? '✓ MITIGATED' : '⚠ PARTIAL'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function KpiCard({ title, value, color, icon }: { title: string; value: any; color: string; icon: string }) {
  return (
    <div style={{
      background: '#0a1628',
      border: `1px solid ${color}30`,
      borderRadius: 12,
      padding: '16px 20px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase' }}>
            {title}
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color, marginTop: 4 }}>
            {typeof value === 'number' ? value.toLocaleString() : value}
          </div>
        </div>
        <div style={{
          fontSize: 24,
          color: `${color}80`,
          background: `${color}10`,
          padding: 10, borderRadius: 10
        }}>{icon}</div>
      </div>
    </div>
  );
}

function Card({ title, accent, children }: { title: string; accent: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: '#0a1628',
      border: '1px solid #1a4a7a',
      borderRadius: 12,
      padding: '16px 20px',
    }}>
      <h3 style={{
        fontSize: 13, fontWeight: 600, color: '#e2e8f0',
        marginBottom: 12,
        paddingBottom: 10,
        borderBottom: `1px solid ${accent}30`,
      }}>{title}</h3>
      {children}
    </div>
  );
}

function StatRow({ label, value, color }: { label: string; value: any; color: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: 12, color: '#64748b' }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 600, color }}>{value}</span>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div style={{ color: '#00d4ff', fontFamily: 'monospace', padding: 40 }}>
      <div>◈ Initializing QuantumShield Dashboard...</div>
      <div style={{ marginTop: 8, color: '#475569' }}>Loading threat intelligence feeds...</div>
    </div>
  );
}
