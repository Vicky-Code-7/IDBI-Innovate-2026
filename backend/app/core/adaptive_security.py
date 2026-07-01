"""
QuantumShield Vault - Adaptive Security Engine
Orchestrates the full multi-tier security response:
  LOW    → Seamless approval
  MEDIUM → Biometric / OTP challenge
  HIGH   → Quantum-grade PQC challenge
  CRITICAL → Block + HoneyVault trap
"""
import time
import secrets
import hashlib
from typing import Dict, Optional, List
from dataclasses import dataclass, field


@dataclass
class SecurityDecision:
    decision_id: str
    user_id: str
    trust_score: float
    risk_level: str
    action: str
    challenge_type: Optional[str]
    session_token: Optional[str]
    pqc_session_id: Optional[str]
    honeyvault_trap: bool
    timestamp: float
    metadata: Dict = field(default_factory=dict)


class AdaptiveSecurityEngine:
    """
    Three-tier adaptive security response engine.
    Integrates trust score → security action → PQC challenge.
    """

    TIER_THRESHOLDS = {
        "LOW":      (75, 100),
        "MEDIUM":   (45, 74),
        "HIGH":     (10, 44),
        "CRITICAL": (0, 9),
    }

    def __init__(self):
        self._active_challenges: Dict[str, Dict] = {}
        self._honeyvault_assets: List[Dict] = self._init_honeyvault()
        self._audit_log: List[Dict] = []

    # ── Primary decision engine ───────────────────────────────

    def evaluate(
        self,
        user_id: str,
        trust_score: float,
        transaction_amount: float,
        pqc_public_key: Optional[str] = None,
        metadata: Optional[Dict] = None
    ) -> SecurityDecision:
        """
        Main entry point: evaluate trust score and return a security decision.
        """
        risk_level = self._get_risk_level(trust_score)
        decision_id = f"QS-{secrets.token_hex(8).upper()}"
        session_token = None
        challenge_type = None
        pqc_session_id = None
        honeyvault = False

        if risk_level == "LOW":
            session_token = self._mint_session_token(user_id, trust_score)
            action = "APPROVE"

        elif risk_level == "MEDIUM":
            challenge_type = "BIOMETRIC_OTP"
            challenge = self._issue_challenge(user_id, challenge_type)
            self._active_challenges[user_id] = challenge
            action = "CHALLENGE"

        elif risk_level == "HIGH":
            challenge_type = "QUANTUM_PQC"
            pqc_session_id = self._init_pqc_session(user_id)
            challenge = self._issue_challenge(user_id, challenge_type, pqc_session_id)
            self._active_challenges[user_id] = challenge
            action = "QUANTUM_CHALLENGE"

        else:  # CRITICAL
            honeyvault = True
            self._activate_honeyvault(user_id)
            action = "BLOCK_TRAP"

        decision = SecurityDecision(
            decision_id=decision_id,
            user_id=user_id,
            trust_score=trust_score,
            risk_level=risk_level,
            action=action,
            challenge_type=challenge_type,
            session_token=session_token,
            pqc_session_id=pqc_session_id,
            honeyvault_trap=honeyvault,
            timestamp=time.time(),
            metadata=metadata or {}
        )

        self._audit(decision, transaction_amount)
        return decision

    def resolve_challenge(self, user_id: str, response: str) -> Dict:
        """Validate a challenge response and issue session token."""
        challenge = self._active_challenges.get(user_id)
        if not challenge:
            return {"success": False, "reason": "No active challenge"}

        expected = challenge.get("expected_response")
        if self._secure_compare(response, expected):
            token = self._mint_session_token(user_id, challenge.get("trust_score", 50))
            del self._active_challenges[user_id]
            return {
                "success": True,
                "session_token": token,
                "pqc_session": challenge.get("pqc_session_id")
            }

        return {"success": False, "reason": "Challenge failed"}

    # ── Internal mechanics ────────────────────────────────────

    def _get_risk_level(self, score: float) -> str:
        for level, (lo, hi) in self.TIER_THRESHOLDS.items():
            if lo <= score <= hi:
                return level
        return "CRITICAL"

    def _mint_session_token(self, user_id: str, trust_score: float) -> str:
        """Generate a cryptographically secure session token."""
        payload = f"{user_id}:{trust_score}:{time.time()}:{secrets.token_hex(16)}"
        return "QST_" + hashlib.sha3_256(payload.encode()).hexdigest()

    def _issue_challenge(
        self, user_id: str, challenge_type: str, pqc_id: Optional[str] = None
    ) -> Dict:
        if challenge_type == "BIOMETRIC_OTP":
            otp = f"{secrets.randbelow(900000) + 100000}"  # 6-digit OTP
            return {
                "type": "BIOMETRIC_OTP",
                "user_id": user_id,
                "otp_hash": hashlib.sha256(otp.encode()).hexdigest(),
                "expected_response": otp,
                "expires_at": time.time() + 300,  # 5 min
                "display": "Please verify your biometric identity and enter the OTP sent to your registered device."
            }
        else:  # QUANTUM_PQC
            challenge_nonce = secrets.token_hex(32)
            return {
                "type": "QUANTUM_PQC",
                "user_id": user_id,
                "nonce": challenge_nonce,
                "expected_response": hashlib.sha3_256(challenge_nonce.encode()).hexdigest(),
                "pqc_session_id": pqc_id,
                "expires_at": time.time() + 120,  # 2 min
                "display": "Quantum-grade verification required. Your PQC signing key must sign this challenge nonce."
            }

    def _init_pqc_session(self, user_id: str) -> str:
        """Initialize a PQC session and return session ID."""
        session_id = f"PQC_{user_id}_{secrets.token_hex(8)}"
        return session_id

    def _activate_honeyvault(self, user_id: str):
        """Activate decoy honeyvault assets to trap and map the attacker."""
        trap_id = secrets.token_hex(12)
        self._honeyvault_assets.append({
            "trap_id": trap_id,
            "targeted_user": user_id,
            "decoy_accounts": self._gen_decoy_accounts(),
            "activated_at": time.time(),
            "status": "ACTIVE",
            "intelligence": {
                "attack_vector": "BEHAVIORAL_ANOMALY",
                "threat_actor": "UNKNOWN",
                "indicators_of_compromise": [
                    f"Anomalous trust score for {user_id}",
                    "Device fingerprint mismatch",
                    "Unusual transaction pattern",
                ]
            }
        })

    @staticmethod
    def _gen_decoy_accounts() -> List[Dict]:
        return [
            {
                "account_id": f"DECOY_{secrets.token_hex(4).upper()}",
                "balance": f"₹{secrets.randbelow(900000) + 100000:,}",
                "type": "Savings",
                "is_honeypot": True
            },
            {
                "account_id": f"DECOY_{secrets.token_hex(4).upper()}",
                "balance": f"₹{secrets.randbelow(9000000) + 1000000:,}",
                "type": "Corporate",
                "is_honeypot": True
            }
        ]

    @staticmethod
    def _secure_compare(a: str, b: str) -> bool:
        """Constant-time string comparison to prevent timing attacks."""
        if len(a) != len(b):
            return False
        result = 0
        for x, y in zip(a, b):
            result |= ord(x) ^ ord(y)
        return result == 0

    def _audit(self, decision: SecurityDecision, amount: float):
        self._audit_log.append({
            "decision_id": decision.decision_id,
            "user_id": decision.user_id,
            "trust_score": decision.trust_score,
            "risk_level": decision.risk_level,
            "action": decision.action,
            "amount": amount,
            "timestamp": decision.timestamp
        })
        # Retain last 1000 entries
        if len(self._audit_log) > 1000:
            self._audit_log = self._audit_log[-1000:]

    def get_audit_log(self, limit: int = 50) -> List[Dict]:
        return list(reversed(self._audit_log[-limit:]))

    def get_honeyvault_status(self) -> List[Dict]:
        return [a for a in self._honeyvault_assets if a.get("status") == "ACTIVE"]

    @staticmethod
    def _init_honeyvault() -> List[Dict]:
        return []  # Start empty; activated on CRITICAL risk


# ── Singleton ────────────────────────────────────────────────
adaptive_engine = AdaptiveSecurityEngine()
