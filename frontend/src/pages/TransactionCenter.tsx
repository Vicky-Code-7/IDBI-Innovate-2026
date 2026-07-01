import React, { useState, useEffect } from 'react';
import { txnAPI } from '../utils/api';

export default function TransactionCenter() {
  const [amount, setAmount]         = useState('');
  const [recipient, setRecipient]   = useState('');
  const [loading, setLoading]       = useState(false);
  const [result, setResult]         = useState<any>(null);
  const [history, setHistory]       = useState<any[]>([]);
  const [fraudStats, setFraudStats] = useState<any>(null);

  useEffect(() => {
    txnAPI.history('alice').then(r => setHistory(r.data.transactions || []));
    txnAPI.fraudStats().then(r => setFraudStats(r.data));
  }, []);

  const handleTxn = async () => {
    if (!amount || !recipient) return;
    setLoading(true);
    try {
      const res = await txnAPI.initiate({
        user_id: 'alice',
        amount: parseFloat(amount),
        recipient,
        transaction_type: 'TRANSFER',
        device_id: 'dev_a1b2c3',
        session_token: 'demo_token',
        recent_transaction_count: 1,
      });
      setResult(res.data);
      // Refresh history
      const h = await txnAPI.history('alice');
      setHistory(h.data.transactions || []);
    } finally { setLoading(false); }
  };

  const statusColor = (s: string) => ({
    COMPLETED:              '#00ff88',
    PENDING_VERIFICATION:   '#fbbf24',
    BLOCKED:                '#ff3366',
  }[s] || '#94a3b8');

  const riskColor = (r: string) => ({
    LOW: '#00ff88', MEDIUM: '#fbbf24', HIGH: '#f97316', CRITICAL: '#ff3366'
  }[r] || '#94a3b8');

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#e2e8f0', marginBottom: 4 }}>⬢ Transaction Center</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Every transaction is evaluated by the behavioral AI engine and signed with CRYSTALS-Dilithium-2.
      </p>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatsCard label="Transactions Today"  value={fraudStats?.total_transactions_today ?? 1247} color="#00d4ff" />
        <StatsCard label="Blocked"             value={fraudStats?.blocked_transactions ?? 8}        color="#ff3366" />
        <StatsCard label="PQC Signed"          value={fraudStats?.quantum_protected ?? 1239}        color="#00ff88" />
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* New transaction */}
        <div style={{ background: '#0a1628', border: '1px solid #1a4a7a', borderRadius: 16, padding: 24 }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: '#00d4ff', marginBottom: 20 }}>New Transaction</h2>

          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 6 }}>Amount (₹)</label>
            <input
              type="number"
              placeholder="10000"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              style={{
                width: '100%', padding: '10px 12px', borderRadius: 8,
                background: '#0d2137', border: '1px solid #1a4a7a',
                color: '#e2e8f0', fontSize: 13, outline: 'none'
              }}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 6 }}>Recipient</label>
            <input
              type="text"
              placeholder="HDFC Mutual Fund"
              value={recipient}
              onChange={e => setRecipient(e.target.value)}
              style={{
                width: '100%', padding: '10px 12px', borderRadius: 8,
                background: '#0d2137', border: '1px solid #1a4a7a',
                color: '#e2e8f0', fontSize: 13, outline: 'none'
              }}
            />
          </div>

          {/* Risk preview */}
          {amount && (
            <div style={{
              marginBottom: 16, padding: '10px 14px', borderRadius: 8,
              background: parseFloat(amount) > 100000 ? 'rgba(249,115,22,0.08)' : 'rgba(0,255,136,0.05)',
              border: `1px solid ${parseFloat(amount) > 100000 ? '#f9731630' : '#00ff8830'}`,
              fontSize: 11, color: parseFloat(amount) > 100000 ? '#f97316' : '#00ff88'
            }}>
              {parseFloat(amount) > 100000
                ? '⚠ Large transaction — biometric verification may be required'
                : '✓ Normal transaction range — likely seamless approval'}
            </div>
          )}

          <button
            onClick={handleTxn}
            disabled={loading || !amount || !recipient}
            style={{
              width: '100%', padding: '12px 0', borderRadius: 10,
              background: loading ? '#1a4a7a' : 'linear-gradient(135deg, #0f3460, #2563eb)',
              border: '1px solid #00d4ff', color: '#00d4ff',
              fontSize: 13, fontWeight: 700, cursor: 'pointer', letterSpacing: 0.5
            }}
          >
            {loading ? '◈ Processing...' : '⬢ Initiate Quantum-Safe Transfer'}
          </button>

          {/* Result */}
          {result && (
            <div style={{
              marginTop: 16, padding: 14, borderRadius: 10,
              background: `${statusColor(result.status)}08`,
              border: `1px solid ${statusColor(result.status)}30`
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: statusColor(result.status) }}>
                  {result.status}
                </span>
                <span style={{ fontSize: 10, color: '#64748b' }}>{result.transaction_id}</span>
              </div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>{result.message}</div>
              {result.signed_receipt && (
                <div style={{ marginTop: 10, padding: '8px 10px', borderRadius: 8, background: '#0d2137', fontSize: 10, fontFamily: 'monospace' }}>
                  <div style={{ color: '#00d4ff' }}>Dilithium-2 Signed Receipt</div>
                  <div style={{ color: '#64748b', marginTop: 4 }}>
                    Key: {result.signed_receipt.key_id} · Sig: {result.signed_receipt.signature_hash}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* History */}
        <div style={{ background: '#0a1628', border: '1px solid #1a4a7a', borderRadius: 16, padding: 24 }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0', marginBottom: 16 }}>Transaction History</h2>
          <div style={{ overflowY: 'auto', maxHeight: 420 }} className="space-y-2">
            {history.map((txn: any, i: number) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 12px', borderRadius: 8,
                background: '#0d2137', border: '1px solid #1a4a7a'
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                  background: `${statusColor(txn.status)}15`,
                  border: `1px solid ${statusColor(txn.status)}40`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, color: statusColor(txn.status)
                }}>₹</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#e2e8f0' }}>
                      ₹{txn.amount.toLocaleString()}
                    </span>
                    <span style={{ fontSize: 10, color: statusColor(txn.status), fontWeight: 600 }}>
                      {txn.status}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {txn.recipient}
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 10, color: riskColor(txn.risk_level) }}>
                    T: {txn.trust_score}
                  </div>
                  {txn.quantum_signed && (
                    <div style={{ fontSize: 9, color: '#00d4ff', marginTop: 2 }}>⬡ PQC</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatsCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{
      background: '#0a1628', border: '1px solid #1a4a7a', borderRadius: 12, padding: '16px 20px'
    }}>
      <div style={{ fontSize: 11, color: '#64748b', letterSpacing: 0.5, textTransform: 'uppercase' }}>{label}</div>
      <div style={{ fontSize: 32, fontWeight: 800, color, marginTop: 4 }}>{value.toLocaleString()}</div>
    </div>
  );
}
