"""
QuantumShield Vault - Authentication API Router
"""
import time
import secrets
import hashlib
from fastapi import APIRouter, HTTPException
from app.models.schemas import LoginRequest, LoginResponse
from app.core.behavioral_auth import behavioral_engine, KeystrokeEvent
from app.core.adaptive_security import adaptive_engine
from app.core.pqc_engine import kyber_keygen, kyber_encapsulate, dilithium_keygen, dilithium_sign

router = APIRouter(prefix="/auth", tags=["Authentication"])

# In-memory user store (demo)
DEMO_USERS = {
    "alice": {"password_hash": hashlib.sha256("SecurePass@123".encode()).hexdigest(), "device_id": "dev_a1b2c3"},
    "bob":   {"password_hash": hashlib.sha256("BankUser@456".encode()).hexdigest(),  "device_id": "dev_d4e5f6"},
}


@router.post("/login", response_model=LoginResponse)
async def login(req: LoginRequest):
    """
    Main login endpoint.
    1. Validates credentials
    2. Computes behavioral trust score
    3. Adaptive security decision
    4. Returns appropriate action (approve / biometric / quantum challenge)
    """
    # 1. Basic credential check
    user = DEMO_USERS.get(req.user_id)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    pwd_hash = hashlib.sha256(req.password.encode()).hexdigest()
    if pwd_hash != user["password_hash"]:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    # 2. Build keystroke events
    keystroke_events = []
    for ev in req.keystroke_events or []:
        keystroke_events.append(KeystrokeEvent(
            key=ev.get("key", ""),
            press_time=float(ev.get("press_time", 0)),
            release_time=float(ev.get("release_time", 0))
        ))

    # 3. Compute behavioral trust score
    current_hour = req.current_hour or (time.time() % 86400) / 3600
    trust_result = behavioral_engine.compute_trust_score(
        user_id=req.user_id,
        keystroke_events=keystroke_events,
        current_hour=current_hour,
        transaction_amount=0,
        device_id=req.device_id,
        recent_transaction_count=1,
    )

    # 4. Adaptive security decision
    decision = adaptive_engine.evaluate(
        user_id=req.user_id,
        trust_score=trust_result["trust_score"],
        transaction_amount=0,
        metadata={"device_id": req.device_id, "login": True}
    )

    # 5. PQC session handshake if enabled
    pqc_session_id = decision.pqc_session_id
    if req.use_pqc and decision.action in ("APPROVE",):
        pub, priv = kyber_keygen()
        pqc_session_id = f"KYBER_{pub['key_id']}"

    return LoginResponse(
        success=decision.action in ("APPROVE",),
        trust_score=trust_result["trust_score"],
        risk_level=trust_result["risk_level"],
        action=decision.action,
        session_token=decision.session_token,
        pqc_session_id=pqc_session_id,
        challenge_type=decision.challenge_type,
        decision_id=decision.decision_id,
        behavioral_components=trust_result.get("components"),
        message=_action_message(decision.action)
    )


@router.post("/demo/quantum-attack")
async def demo_quantum_attack():
    """
    Demo: show how a quantum attack breaks RSA login,
    then QuantumShield blocks it using PQC.
    """
    # Step 1: Traditional RSA-based login (vulnerable)
    traditional_session = {
        "algorithm": "RSA-2048",
        "key_exchange": "ECDH P-256",
        "status": "VULNERABLE",
        "quantum_break_time_hours": 8.0,
    }

    # Step 2: Quantum attack simulation
    from app.core.quantum_risk import risk_simulator
    attack_steps = risk_simulator.simulate_attack_demo("RSA-2048")

    # Step 3: PQC-protected session
    pub_k, _ = kyber_keygen()
    pub_d, priv_d = dilithium_keygen()
    ct, ss = kyber_encapsulate(pub_k)
    sig = dilithium_sign(priv_d, b"QuantumShield-Demo-Session")

    pqc_session = {
        "kyber_key_id": pub_k["key_id"],
        "dilithium_key_id": pub_d["key_id"],
        "shared_secret_hash": hashlib.sha256(ss).hexdigest(),
        "session_signature": sig["signature"][:32] + "...",
        "status": "QUANTUM_SAFE",
        "nist_standards": ["FIPS 203", "FIPS 204"],
    }

    return {
        "demo": "quantum_attack_simulation",
        "phase_1_traditional": traditional_session,
        "phase_2_attack_timeline": attack_steps,
        "phase_3_pqc_protected": pqc_session,
        "conclusion": "QuantumShield successfully blocked the quantum attack using post-quantum cryptography."
    }


def _action_message(action: str) -> str:
    messages = {
        "APPROVE":           "Authentication successful. PQC session established.",
        "CHALLENGE":         "Behavioral anomaly detected. Biometric verification required.",
        "QUANTUM_CHALLENGE": "High-risk activity detected. Quantum-grade challenge required.",
        "BLOCK_TRAP":        "Access denied. Security protocols engaged.",
    }
    return messages.get(action, "Processing...")
