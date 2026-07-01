"""
QuantumShield Vault - Pydantic Request/Response Models
"""
from pydantic import BaseModel, Field
from typing import List, Optional, Dict


# ── Auth ────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    user_id: str
    password: str
    device_id: str
    keystroke_events: Optional[List[Dict]] = Field(default_factory=list)
    current_hour: Optional[float] = None
    use_pqc: bool = True


class LoginResponse(BaseModel):
    success: bool
    trust_score: float
    risk_level: str
    action: str
    session_token: Optional[str] = None
    pqc_session_id: Optional[str] = None
    challenge_type: Optional[str] = None
    decision_id: str
    behavioral_components: Optional[Dict] = None
    message: str


# ── Transactions ─────────────────────────────────────────────

class TransactionRequest(BaseModel):
    user_id: str
    amount: float
    recipient: str
    transaction_type: str = "TRANSFER"
    device_id: str
    session_token: str
    recent_transaction_count: int = 1


class TransactionResponse(BaseModel):
    transaction_id: str
    status: str
    trust_score: float
    risk_level: str
    action: str
    signed_receipt: Optional[Dict] = None
    message: str


# ── PQC ─────────────────────────────────────────────────────

class PQCKeyGenRequest(BaseModel):
    user_id: str
    algorithm: str = "kyber"   # kyber | dilithium | both


class PQCKeyGenResponse(BaseModel):
    user_id: str
    algorithm: str
    public_key_id: str
    nist_standard: str
    key_size_bytes: int
    message: str


class PQCSignRequest(BaseModel):
    user_id: str
    message: str
    private_key_id: str


class PQCVerifyRequest(BaseModel):
    user_id: str
    message: str
    signature: Dict
    public_key_id: str


# ── Risk ────────────────────────────────────────────────────

class RiskAssessmentRequest(BaseModel):
    infrastructure: str = "legacy"   # legacy | transitional | pqc_ready


class AttackSimRequest(BaseModel):
    target_algorithm: str = "RSA-2048"


# ── Dashboard ───────────────────────────────────────────────

class ThreatIntelEntry(BaseModel):
    id: str
    timestamp: float
    threat_type: str
    severity: str
    description: str
    mitigated: bool
    pqc_protected: bool
