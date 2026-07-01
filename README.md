# QuantumShield Vault

> **Post-Quantum Adaptive Banking Security Platform**  
> Built for **IDBI Innovate 2026** Hackathon

---

## 🛡️ What is QuantumShield Vault?

QuantumShield Vault is a **quantum-ready banking security platform** that protects IDBI Bank against both current and future quantum-computer-based cyberattacks. It combines:

| Layer | Technology | NIST Standard |
|-------|-----------|---------------|
| Key Exchange | CRYSTALS-Kyber-512 | FIPS 203 (ML-KEM) |
| Digital Signatures | CRYSTALS-Dilithium-2 | FIPS 204 (ML-DSA) |
| Symmetric Encryption | AES-256-GCM | FIPS 197 |
| Hashing | SHA3-512 | FIPS 202 |
| AI Auth | Behavioral Biometrics | Proprietary |
| Deception | HoneyVault | Proprietary |

---

## 🚀 Live Features

### 1. 🔐 Behavioral Authentication (Trust Score Engine)
- Captures **keystroke dynamics** (dwell time, flight time, rhythm)
- Analyzes **device fingerprints**, **session timing**, **transaction patterns**
- Generates a real-time **trust score (0–100)**
- Adapts security response: seamless → biometric → quantum challenge → block

### 2. ⚡ Quantum Attack Demo
- Simulates how **Shor's Algorithm** breaks RSA-2048 in ~8 hours
- Shows step-by-step how QuantumShield **intercepts and blocks** the attack
- Demonstrates **session migration** to PQC algorithms
- Activates **HoneyVault** to trap the attacker

### 3. ◉ Quantum Risk Simulator
- Assesses cryptographic risk for Legacy / Transitional / PQC-Ready infrastructures
- Shows CVSS scores for RSA, ECDSA, AES-128 under quantum attack
- Plots **quantum threat timeline** vs IBM qubit roadmap (2025–2030)

### 4. ⬡ PQC Explorer
- Generate real **Kyber-512** and **Dilithium-2** keypairs
- Demo **hybrid encryption**: Kyber KEM + AES-256-GCM
- Side-by-side comparison: Classical vs PQC algorithms
- Lattice cryptography explainer

### 5. ⬢ Transaction Center
- Every transaction evaluated by the **behavioral AI engine**
- Transactions **digitally signed** with CRYSTALS-Dilithium-2
- Three-tier adaptive response: Approve / Verify / Block
- Full transaction history with trust scores

### 6. ⚗ HoneyVault
- Deploys **fake high-value decoy accounts** when CRITICAL risk detected
- Maps attacker's **kill chain** and **techniques**
- Captures **12+ Indicators of Compromise (IOCs)**
- Auto-updates security rules — real accounts never exposed

### 7. ◈ Security Dashboard
- Real-time threat monitoring
- Trust score distribution charts
- Quantum threat timeline visualization
- PQC algorithm usage stats

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│           React Frontend (TypeScript)            │
│  Dashboard · Auth Demo · Attack Demo · PQC       │
│  Risk Simulator · Transactions · HoneyVault      │
└───────────────┬─────────────────────────────────┘
                │ HTTP (proxied)
┌───────────────▼─────────────────────────────────┐
│           FastAPI Backend (Python)               │
├─────────────┬───────────────┬───────────────────┤
│  PQC Engine │ Behavioral AI │ Adaptive Security  │
│  Kyber-512  │ Trust Score   │ 3-Tier Response    │
│  Dilithium  │ Keystroke     │ HoneyVault         │
│  AES-256-GCM│ Analytics     │ Audit Log          │
└─────────────┴───────────────┴───────────────────┘
```

---

## 🛠️ Quick Start

### Prerequisites
- Python 3.11+
- Node.js 20+

### Backend
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**

### API Docs
Open **http://localhost:8000/docs** (Swagger UI)

---

## 🔬 Demo Walkthrough

1. **Dashboard** → See live quantum threat monitoring
2. **Auth Demo** → Type as "alice" (normal) vs "attacker" (suspicious) — watch trust score change
3. **Attack Demo** → Click "Run Quantum Attack Demo" — see RSA broken then PQC saves the day
4. **Risk Simulator** → Switch Legacy → Transitional → PQC Ready
5. **PQC Explorer** → Generate real Kyber keypair, encrypt a message
6. **Transactions** → Send ₹50,000 (low risk) vs ₹5,00,000 (triggers verification)
7. **HoneyVault** → Click "Simulate Attack" to watch the deception unfold

---

## 📊 Why This Wins

| Criteria | QuantumShield |
|----------|--------------|
| Uniqueness | Only PQC banking platform in the hackathon |
| Relevance | Aligns with RBI's 2025 quantum-readiness mandate |
| Technical Depth | NIST FIPS 203/204/197/202 compliance |
| Working Demo | Full end-to-end prototype |
| Future-Proof | Protects against threats 10 years out |

> *"Banks don't wait for quantum threats to arrive. QuantumShield makes IDBI Bank secure against the next decade of cyberattacks — today."*

---

## 🔐 Security Standards

- NIST FIPS 203: ML-KEM (Kyber)
- NIST FIPS 204: ML-DSA (Dilithium)
- NIST FIPS 197: AES-256-GCM
- NIST FIPS 202: SHA3-512
- OWASP Top 10 mitigations applied
- No secrets hardcoded
- Non-root container execution
- TLS 1.3 ready

---

## 👥 Team

Built for **IDBI Innovate 2026**  
Powered by Post-Quantum Cryptography + Behavioral AI

---

*© 2025 QuantumShield Vault — IDBI Innovate 2026*
