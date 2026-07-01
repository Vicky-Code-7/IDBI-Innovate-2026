import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import LoginDemo from './pages/LoginDemo';
import QuantumAttackDemo from './pages/QuantumAttackDemo';
import RiskSimulator from './pages/RiskSimulator';
import PQCExplorer from './pages/PQCExplorer';
import TransactionCenter from './pages/TransactionCenter';
import HoneyVault from './pages/HoneyVault';
import './index.css';

const NAV_ITEMS = [
  { path: '/',           label: 'Dashboard',     icon: '◈' },
  { path: '/login-demo', label: 'Auth Demo',      icon: '⊕' },
  { path: '/attack-demo',label: 'Attack Demo',    icon: '⚡' },
  { path: '/risk',       label: 'Risk Simulator', icon: '◉' },
  { path: '/pqc',        label: 'PQC Explorer',   icon: '⬡' },
  { path: '/transactions',label: 'Transactions',  icon: '⬢' },
  { path: '/honeyvault', label: 'HoneyVault',     icon: '⚗' },
];

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden" style={{ background: '#020817' }}>
        {/* Sidebar */}
        <aside
          className="flex flex-col transition-all duration-300"
          style={{
            width: sidebarOpen ? 220 : 64,
            background: '#0a1628',
            borderRight: '1px solid #1a4a7a',
            minHeight: '100vh',
          }}
        >
          {/* Logo */}
          <div className="flex items-center gap-2 px-4 py-5" style={{ borderBottom: '1px solid #1a4a7a' }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: 'linear-gradient(135deg, #00d4ff, #7c3aed)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16, fontWeight: 700, color: '#fff', flexShrink: 0
            }}>Q</div>
            {sidebarOpen && (
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', letterSpacing: 0.5 }}>QuantumShield</div>
                <div style={{ fontSize: 10, color: '#00d4ff', letterSpacing: 1 }}>VAULT</div>
              </div>
            )}
          </div>

          {/* Nav */}
          <nav className="flex-1 py-4">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 16px',
                  margin: '2px 8px',
                  borderRadius: 8,
                  textDecoration: 'none',
                  fontSize: 13,
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? '#00d4ff' : '#94a3b8',
                  background: isActive ? 'rgba(0, 212, 255, 0.08)' : 'transparent',
                  border: isActive ? '1px solid rgba(0, 212, 255, 0.2)' : '1px solid transparent',
                  transition: 'all 0.2s',
                })}
              >
                <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
                {sidebarOpen && <span>{item.label}</span>}
              </NavLink>
            ))}
          </nav>

          {/* IDBI Badge */}
          {sidebarOpen && (
            <div className="px-4 py-4" style={{ borderTop: '1px solid #1a4a7a' }}>
              <div style={{ fontSize: 10, color: '#475569', textAlign: 'center' }}>
                IDBI Innovate 2026
              </div>
              <div style={{ fontSize: 9, color: '#334155', textAlign: 'center', marginTop: 2 }}>
                NIST FIPS 203 · 204 · 197 · 202
              </div>
            </div>
          )}
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-auto" style={{ background: '#020817' }}>
          {/* Top bar */}
          <div style={{
            height: 56,
            borderBottom: '1px solid #1a4a7a',
            display: 'flex',
            alignItems: 'center',
            padding: '0 24px',
            gap: 16,
            background: '#0a1628',
            position: 'sticky',
            top: 0,
            zIndex: 10,
          }}>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 18 }}
            >☰</button>
            <div style={{ flex: 1 }} />
            <StatusPill label="PQC ACTIVE" color="#00ff88" />
            <StatusPill label="FIPS 203/204" color="#00d4ff" />
            <StatusPill label="AI SHIELD ON" color="#7c3aed" />
          </div>

          <div className="p-6">
            <Routes>
              <Route path="/"             element={<Dashboard />} />
              <Route path="/login-demo"   element={<LoginDemo />} />
              <Route path="/attack-demo"  element={<QuantumAttackDemo />} />
              <Route path="/risk"         element={<RiskSimulator />} />
              <Route path="/pqc"          element={<PQCExplorer />} />
              <Route path="/transactions" element={<TransactionCenter />} />
              <Route path="/honeyvault"   element={<HoneyVault />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
}

function StatusPill({ label, color }: { label: string; color: string }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '3px 10px', borderRadius: 20,
      border: `1px solid ${color}40`,
      background: `${color}10`,
      fontSize: 10, fontWeight: 600, color,
      letterSpacing: 1
    }}>
      <div style={{ width: 6, height: 6, borderRadius: '50%', background: color }} />
      {label}
    </div>
  );
}
