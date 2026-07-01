"""
QuantumShield Vault - Quantum Risk Simulator
Simulates how quantum computers (Shor's / Grover's algorithms)
could break RSA, ECC, AES-128 and shows PQC resilience.
"""
import math
import time
from typing import Dict, List
from dataclasses import dataclass


@dataclass
class AttackVector:
    name: str
    target_algorithm: str
    quantum_algorithm: str
    classical_years: float       # years to break classically
    quantum_hours: float         # estimated hours with CRQC
    qubit_requirement: int
    is_pqc_safe: bool
    cvss_score: float


# ── Known attack vectors ──────────────────────────────────────
ATTACK_VECTORS: List[AttackVector] = [
    AttackVector(
        name="Harvest Now, Decrypt Later",
        target_algorithm="RSA-2048",
        quantum_algorithm="Shor's Algorithm",
        classical_years=300000.0,
        quantum_hours=8.0,
        qubit_requirement=4096,
        is_pqc_safe=False,
        cvss_score=9.8,
    ),
    AttackVector(
        name="ECC Private Key Extraction",
        target_algorithm="ECDSA P-256",
        quantum_algorithm="Shor's Algorithm",
        classical_years=340000.0,
        quantum_hours=1.0,
        qubit_requirement=2048,
        is_pqc_safe=False,
        cvss_score=9.5,
    ),
    AttackVector(
        name="TLS Session Key Recovery",
        target_algorithm="ECDH Key Exchange",
        quantum_algorithm="Shor's Algorithm",
        classical_years=1000000.0,
        quantum_hours=2.0,
        qubit_requirement=2330,
        is_pqc_safe=False,
        cvss_score=9.1,
    ),
    AttackVector(
        name="Symmetric Key Halving",
        target_algorithm="AES-128",
        quantum_algorithm="Grover's Algorithm",
        classical_years=10000000000.0,
        quantum_hours=876000.0,
        qubit_requirement=2953,
        is_pqc_safe=False,
        cvss_score=7.5,
    ),
    AttackVector(
        name="Hash Collision Speedup",
        target_algorithm="SHA-256",
        quantum_algorithm="Grover's Algorithm",
        classical_years=5000000000.0,
        quantum_hours=52000.0,
        qubit_requirement=1500,
        is_pqc_safe=False,
        cvss_score=6.8,
    ),
    AttackVector(
        name="Kyber KEM Attack Attempt",
        target_algorithm="CRYSTALS-Kyber-512",
        quantum_algorithm="Quantum BKZ (Best Known)",
        classical_years=999999999.0,
        quantum_hours=999999999.0,
        qubit_requirement=99999999,
        is_pqc_safe=True,
        cvss_score=0.0,
    ),
    AttackVector(
        name="Dilithium Signature Forgery",
        target_algorithm="CRYSTALS-Dilithium-2",
        quantum_algorithm="Quantum Lattice Attack",
        classical_years=999999999.0,
        quantum_hours=999999999.0,
        qubit_requirement=99999999,
        is_pqc_safe=True,
        cvss_score=0.0,
    ),
]


class QuantumRiskSimulator:
    """
    Simulates a step-by-step quantum attack and shows how
    QuantumShield blocks it using PQC algorithms.
    """

    def __init__(self):
        self.attack_log: List[Dict] = []

    def get_risk_assessment(self, infrastructure: str = "legacy") -> Dict:
        """
        Return a full risk assessment for a given banking infrastructure.
        infrastructure: 'legacy' | 'transitional' | 'pqc_ready'
        """
        if infrastructure == "legacy":
            exposed = [v for v in ATTACK_VECTORS if not v.is_pqc_safe]
        elif infrastructure == "transitional":
            exposed = [ATTACK_VECTORS[0], ATTACK_VECTORS[3]]  # RSA + AES-128
        else:
            exposed = []  # PQC-ready: nothing exposed

        safe = [v for v in ATTACK_VECTORS if v.is_pqc_safe]
        overall_score = round(sum(v.cvss_score for v in exposed) / max(len(ATTACK_VECTORS), 1), 1)

        return {
            "infrastructure": infrastructure,
            "risk_score": overall_score,
            "risk_level": self._classify_overall(overall_score),
            "exposed_algorithms": [self._vector_to_dict(v) for v in exposed],
            "protected_algorithms": [self._vector_to_dict(v) for v in safe],
            "attack_timeline": self._build_timeline(exposed),
            "recommendation": self._get_recommendation(infrastructure),
            "quantum_threat_horizon": "2028–2033 (IBM Quantum Roadmap)"
        }

    def simulate_attack_demo(self, target: str = "RSA-2048") -> List[Dict]:
        """
        Step-by-step demo of a quantum attack simulation.
        Returns a list of timeline events to animate in the UI.
        """
        self.attack_log.clear()

        vector = next((v for v in ATTACK_VECTORS if v.target_algorithm == target), None)
        if not vector:
            return [{"step": 1, "status": "error", "message": "Unknown target"}]

        steps = [
            {
                "step": 1,
                "timestamp_ms": 0,
                "phase": "RECONNAISSANCE",
                "status": "attack",
                "message": f"Quantum attacker targets {target} encrypted banking session",
                "detail": f"Intercepted TLS handshake using {target} key exchange",
                "threat_level": "MEDIUM"
            },
            {
                "step": 2,
                "timestamp_ms": 800,
                "phase": "QUANTUM_INIT",
                "status": "attack",
                "message": f"Initializing {vector.qubit_requirement:,} qubit CRQC",
                "detail": f"Running {vector.quantum_algorithm} against intercepted ciphertext",
                "threat_level": "HIGH"
            },
            {
                "step": 3,
                "timestamp_ms": 1600,
                "phase": "CLASSICAL_BROKEN",
                "status": "breach" if not vector.is_pqc_safe else "blocked",
                "message": f"Classical {target}: BROKEN in {vector.quantum_hours:.1f}h quantum time",
                "detail": f"Private key recovered. Transaction data exposed.",
                "threat_level": "CRITICAL"
            },
            {
                "step": 4,
                "timestamp_ms": 2400,
                "phase": "QUANTUMSHIELD_ENGAGE",
                "status": "shield",
                "message": "QuantumShield detects anomalous decryption pattern",
                "detail": "Behavioral engine flags impossible decryption velocity",
                "threat_level": "HIGH"
            },
            {
                "step": 5,
                "timestamp_ms": 3200,
                "phase": "PQC_SWITCH",
                "status": "protected",
                "message": "Switching session to CRYSTALS-Kyber-512 + Dilithium-2",
                "detail": "Hybrid PQC+Classical handshake initiated (NIST FIPS 203/204)",
                "threat_level": "LOW"
            },
            {
                "step": 6,
                "timestamp_ms": 4000,
                "phase": "HONEYVAULT",
                "status": "trap",
                "message": "Attacker redirected to HoneyVault decoy assets",
                "detail": "Fake high-value accounts activated. Attack path mapped.",
                "threat_level": "NONE"
            },
            {
                "step": 7,
                "timestamp_ms": 4800,
                "phase": "INTELLIGENCE",
                "status": "complete",
                "message": "Threat intelligence generated. Security rules auto-updated.",
                "detail": f"Attacker IP/signature logged. Quantum attack signature: {self._gen_sig()}",
                "threat_level": "NONE"
            }
        ]
        self.attack_log = steps
        return steps

    def get_crypto_comparison(self) -> List[Dict]:
        """Compare classical vs PQC algorithms side-by-side."""
        return [
            {
                "classical": "RSA-2048",
                "pqc_equivalent": "CRYSTALS-Kyber-512",
                "classical_quantum_safe": False,
                "pqc_quantum_safe": True,
                "key_size_classical_bytes": 256,
                "key_size_pqc_bytes": 800,
                "nist_standard": "FIPS 203",
                "use_case": "Key Exchange / KEM"
            },
            {
                "classical": "ECDSA P-256",
                "pqc_equivalent": "CRYSTALS-Dilithium-2",
                "classical_quantum_safe": False,
                "pqc_quantum_safe": True,
                "key_size_classical_bytes": 64,
                "key_size_pqc_bytes": 1312,
                "nist_standard": "FIPS 204",
                "use_case": "Digital Signatures"
            },
            {
                "classical": "AES-128",
                "pqc_equivalent": "AES-256",
                "classical_quantum_safe": False,
                "pqc_quantum_safe": True,
                "key_size_classical_bytes": 16,
                "key_size_pqc_bytes": 32,
                "nist_standard": "NIST SP 800-131A",
                "use_case": "Symmetric Encryption"
            },
            {
                "classical": "SHA-256",
                "pqc_equivalent": "SHA3-512",
                "classical_quantum_safe": False,
                "pqc_quantum_safe": True,
                "key_size_classical_bytes": 32,
                "key_size_pqc_bytes": 64,
                "nist_standard": "FIPS 202",
                "use_case": "Hashing"
            }
        ]

    # ── Helpers ──────────────────────────────────────────────

    @staticmethod
    def _vector_to_dict(v: AttackVector) -> Dict:
        return {
            "name": v.name,
            "target": v.target_algorithm,
            "quantum_algorithm": v.quantum_algorithm,
            "classical_years": v.classical_years,
            "quantum_hours": v.quantum_hours,
            "qubit_requirement": v.qubit_requirement,
            "pqc_safe": v.is_pqc_safe,
            "cvss_score": v.cvss_score
        }

    @staticmethod
    def _classify_overall(score: float) -> str:
        if score >= 8.0:
            return "CRITICAL"
        elif score >= 6.0:
            return "HIGH"
        elif score >= 3.0:
            return "MEDIUM"
        return "LOW"

    @staticmethod
    def _build_timeline(vectors: List[AttackVector]) -> List[Dict]:
        years = [2025, 2026, 2027, 2028, 2029, 2030]
        qubit_roadmap = [1000, 4000, 10000, 50000, 100000, 1000000]
        result = []
        for yr, qb in zip(years, qubit_roadmap):
            at_risk = [v.target_algorithm for v in vectors if v.qubit_requirement <= qb]
            result.append({"year": yr, "qubits": qb, "algorithms_at_risk": at_risk})
        return result

    @staticmethod
    def _get_recommendation(infra: str) -> str:
        recs = {
            "legacy": "URGENT: Migrate to CRYSTALS-Kyber + Dilithium immediately. All RSA/ECC at risk.",
            "transitional": "HIGH: Complete hybrid PQC migration. AES-128 needs upgrading.",
            "pqc_ready": "SECURE: Your infrastructure is quantum-ready. Continue monitoring."
        }
        return recs.get(infra, "Assess current cryptographic posture.")

    @staticmethod
    def _gen_sig() -> str:
        import secrets
        return "QS-" + secrets.token_hex(8).upper()


# ── Singleton ────────────────────────────────────────────────
risk_simulator = QuantumRiskSimulator()
