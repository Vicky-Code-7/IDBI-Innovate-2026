import React from 'react';

interface Props {
  score: number;
  components?: Record<string, number>;
}

function riskColor(score: number) {
  if (score >= 75) return '#00ff88';
  if (score >= 45) return '#fbbf24';
  if (score >= 10) return '#f97316';
  return '#ff3366';
}

function riskLabel(score: number) {
  if (score >= 75) return 'LOW RISK';
  if (score >= 45) return 'MEDIUM RISK';
  if (score >= 10) return 'HIGH RISK';
  return 'CRITICAL';
}

export default function TrustScoreMeter({ score, components }: Props) {
  const color = riskColor(score);
  const label = riskLabel(score);
  const circumference = 2 * Math.PI * 54;
  const dash = (score / 100) * circumference;

  return (
    <div className="rounded-xl p-6" style={{ background: '#0d2137', border: '1px solid #1a4a7a' }}>
      <div className="text-xs uppercase tracking-widest mb-4" style={{ color: '#64748b' }}>Behavioral Trust Score</div>

      {/* Ring */}
      <div className="flex items-center justify-center mb-6">
        <div className="relative">
          <svg width="130" height="130" viewBox="0 0 130 130">
            <circle cx="65" cy="65" r="54" fill="none" stroke="#1a4a7a" strokeWidth="10" />
            <circle
              cx="65" cy="65" r="54" fill="none"
              stroke={color} strokeWidth="10"
              strokeDasharray={`${dash} ${circumference}`}
              strokeLinecap="round"
              transform="rotate(-90 65 65)"
              style={{ transition: 'stroke-dasharray 1s ease' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold font-mono" style={{ color }}>{score.toFixed(1)}</span>
            <span className="text-xs font-mono" style={{ color }}>{label}</span>
          </div>
        </div>
      </div>

      {/* Components */}
      {components && (
        <div className="space-y-2">
          {Object.entries(components).map(([key, val]) => (
            <div key={key} className="flex items-center gap-3">
              <span className="text-xs w-36 capitalize" style={{ color: '#94a3b8' }}>
                {key.replace(/_/g, ' ')}
              </span>
              <div className="flex-1 h-1.5 rounded-full" style={{ background: '#1a4a7a' }}>
                <div
                  className="h-1.5 rounded-full transition-all"
                  style={{ width: `${val}%`, background: riskColor(val) }}
                />
              </div>
              <span className="text-xs font-mono w-10 text-right" style={{ color: riskColor(val) }}>
                {val.toFixed(0)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
