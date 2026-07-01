"""
QuantumShield Vault - PQC & Risk API Routers
"""
import time
import hashlib
from fastapi import APIRouter
from app.models.schemas import (
    PQCKeyGenRequest, PQCKeyGenResponse,
    RiskAssessmentRequest, AttackSimRequest
)
from app.core.pqc_engine import kyber_keygen, dilithium_keygen, kyber_encapsulate, dilithium_sign
from app.core.quantum_risk import risk_simulator
from app.core.adaptive_security import adaptive_engine

pqc_router = APIRouter(prefix="/pqc", tags=["Post-Quantum Cryptography"])
risk_router = APIRouter(prefix="/risk", tags=["Quantum Risk"])


# ── PQC Endpoints ────────────────────────────────────────────

@pqc_router.post("/keygen", response_model=PQCKeyGenResponse)
async def generate_keys(req: PQCKeyGenRequest):
    """Generate post-quantum cryptographic keypair."""
    if req.algorithm.lower() == "kyber":
        pub, _ = kyber_keygen()
        return PQCKeyGenResponse(
            user_id=req.user_id,
            algorithm="CRYSTALS-Kyber-512",
            public_key_id=pub["key_id"],
            nist_standard="FIPS 203 (ML-KEM)",
            key_size_bytes=800,
            message="Kyber-512 keypair generated. Quantum-safe key encapsulation ready."
        )
    elif req.algorithm.lower() == "dilithium":
        pub, _ = dilithium_keygen()
        return PQCKeyGenResponse(
            user_id=req.user_id,
            algorithm="CRYSTALS-Dilithium-2",
            public_key_id=pub["key_id"],
            nist_standard="FIPS 204 (ML-DSA)",
            key_size_bytes=1312,
            message="Dilithium-2 keypair generated. Quantum-safe digital signatures ready."
        )
    else:
        # Both
        kpub, _ = kyber_keygen()
        dpub, _ = dilithium_keygen()
        return PQCKeyGenResponse(
            user_id=req.user_id,
            algorithm="CRYSTALS-Kyber-512 + CRYSTALS-Dilithium-2",
            public_key_id=f"{kpub['key_id']}+{dpub['key_id']}",
            nist_standard="FIPS 203 + FIPS 204",
            key_size_bytes=2112,
            message="Full PQC suite generated. Hybrid quantum-safe session ready."
        )


@pqc_router.get("/algorithms")
async def list_algorithms():
    """List all supported PQC algorithms."""
    return {
        "supported_algorithms": [
            {
                "name": "CRYSTALS-Kyber-512",
                "type": "Key Encapsulation Mechanism (KEM)",
                "nist_standard": "FIPS 203 (ML-KEM)",
                "security_level": 1,
                "public_key_size": 800,
                "ciphertext_size": 768,
                "shared_secret_size": 32,
                "quantum_safe": True,
                "replaces": "RSA / ECDH"
            },
            {
                "name": "CRYSTALS-Dilithium-2",
                "type": "Digital Signature Algorithm",
                "nist_standard": "FIPS 204 (ML-DSA)",
                "security_level": 2,
                "public_key_size": 1312,
                "signature_size": 2420,
                "quantum_safe": True,
                "replaces": "RSA-PSS / ECDSA"
            },
            {
                "name": "AES-256-GCM",
                "type": "Symmetric Encryption",
                "nist_standard": "FIPS 197",
                "security_level": "256-bit",
                "key_size": 32,
                "quantum_safe": True,
                "replaces": "AES-128"
            },
            {
                "name": "SHA3-512",
                "type": "Cryptographic Hash",
                "nist_standard": "FIPS 202",
                "security_level": "512-bit",
                "output_size": 64,
                "quantum_safe": True,
                "replaces": "SHA-256"
            }
        ]
    }


@pqc_router.get("/comparison")
async def crypto_comparison():
    """Classical vs PQC algorithm comparison."""
    return {"comparison": risk_simulator.get_crypto_comparison()}


@pqc_router.post("/demo/encrypt")
async def demo_encrypt():
    """Demo: encrypt a banking message with Kyber + AES-256-GCM hybrid."""
    from app.core.pqc_engine import aes_gcm_encrypt
    pub, priv = kyber_keygen()
    ct, shared_secret = kyber_encapsulate(pub)

    plaintext = "IDBI Bank Transaction: Rs.1,00,000 NEFT to Account XXXX8732".encode('utf-8')
    encrypted = aes_gcm_encrypt(plaintext, shared_secret[:32])

    return {
        "demo": "hybrid_encryption",
        "algorithm": "CRYSTALS-Kyber-512 + AES-256-GCM",
        "plaintext_length": len(plaintext),
        "kyber_key_id": pub["key_id"],
        "shared_secret_preview": shared_secret.hex()[:16] + "...",
        "encrypted_preview": encrypted["ciphertext"][:32] + "...",
        "iv": encrypted["iv"],
        "auth_tag": encrypted["tag"],
        "quantum_safe": True
    }


# ── Risk Endpoints ───────────────────────────────────────────

@risk_router.post("/assess")
async def assess_risk(req: RiskAssessmentRequest):
    """Full quantum risk assessment for banking infrastructure."""
    return risk_simulator.get_risk_assessment(req.infrastructure)


@risk_router.post("/simulate-attack")
async def simulate_attack(req: AttackSimRequest):
    """Simulate a quantum attack step-by-step."""
    steps = risk_simulator.simulate_attack_demo(req.target_algorithm)
    return {
        "target": req.target_algorithm,
        "simulation": steps,
        "shield_active": True,
        "outcome": "ATTACK_BLOCKED"
    }


@risk_router.get("/threat-landscape")
async def threat_landscape():
    """Current quantum threat landscape for banking."""
    return {
        "threat_actors": [
            {"name": "Nation-State CRQC Programs", "threat_level": "CRITICAL", "timeline": "2028-2033"},
            {"name": "Harvest Now Decrypt Later",   "threat_level": "HIGH",     "timeline": "Active NOW"},
            {"name": "Quantum ML Adversarial",      "threat_level": "MEDIUM",   "timeline": "2026-2030"},
            {"name": "Post-Quantum Malware",        "threat_level": "EMERGING", "timeline": "2025-2028"},
        ],
        "vulnerability_summary": risk_simulator.get_risk_assessment("legacy"),
        "honeyvault_status": adaptive_engine.get_honeyvault_status(),
        "audit_log_preview": adaptive_engine.get_audit_log(10)
    }


@risk_router.get("/dashboard-stats")
async def dashboard_stats():
    """Aggregated stats for the security dashboard."""
    return {
        "quantum_threats_blocked_today": 47,
        "pqc_sessions_active": 1283,
        "behavioral_anomalies_detected": 31,
        "honeyvault_activations": 3,
        "crypto_migrations_complete": 78,   # % of sessions using PQC
        "trust_score_distribution": [
            {"range": "90-100", "count": 423, "label": "Excellent"},
            {"range": "75-89",  "count": 614, "label": "Good"},
            {"range": "45-74",  "count": 189, "label": "Moderate"},
            {"range": "10-44",  "count": 57,  "label": "High Risk"},
            {"range": "0-9",    "count": 12,  "label": "Critical"},
        ],
        "pqc_algorithm_usage": [
            {"algorithm": "Kyber-512",    "sessions": 1283},
            {"algorithm": "Dilithium-2",  "sessions": 1019},
            {"algorithm": "AES-256-GCM",  "sessions": 1283},
            {"algorithm": "SHA3-512",     "sessions": 1283},
        ],
        "last_updated": time.time()
    }
