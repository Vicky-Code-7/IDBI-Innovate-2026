"""
QuantumShield Vault - Transaction API Router
"""
import time
import secrets
import hashlib
from fastapi import APIRouter, HTTPException, Header
from typing import Optional
from app.models.schemas import TransactionRequest, TransactionResponse
from app.core.behavioral_auth import behavioral_engine, KeystrokeEvent
from app.core.adaptive_security import adaptive_engine
from app.core.pqc_engine import dilithium_keygen, dilithium_sign, dilithium_verify

router = APIRouter(prefix="/transactions", tags=["Transactions"])


@router.post("/initiate", response_model=TransactionResponse)
async def initiate_transaction(req: TransactionRequest):
    """
    Initiate a banking transaction with adaptive security checks.
    Every transaction is evaluated by the behavioral engine + adaptive engine.
    """
    # Behavioral analysis
    trust_result = behavioral_engine.compute_trust_score(
        user_id=req.user_id,
        keystroke_events=[],
        current_hour=(time.time() % 86400) / 3600,
        transaction_amount=req.amount,
        device_id=req.device_id,
        recent_transaction_count=req.recent_transaction_count,
    )

    decision = adaptive_engine.evaluate(
        user_id=req.user_id,
        trust_score=trust_result["trust_score"],
        transaction_amount=req.amount,
        metadata={
            "recipient": req.recipient,
            "transaction_type": req.transaction_type,
            "amount": req.amount
        }
    )

    transaction_id = f"TXN-{secrets.token_hex(8).upper()}"
    signed_receipt = None

    if decision.action == "APPROVE":
        # Sign the transaction with Dilithium
        pub, priv = dilithium_keygen()
        tx_data = f"{transaction_id}:{req.user_id}:{req.recipient}:{req.amount}:{time.time()}".encode()
        sig = dilithium_sign(priv, tx_data)
        signed_receipt = {
            "transaction_id": transaction_id,
            "algorithm": "CRYSTALS-Dilithium-2",
            "nist_standard": "FIPS 204",
            "signature_hash": sig["signature"][:32] + "...",
            "key_id": pub["key_id"],
            "timestamp": int(time.time()),
            "quantum_safe": True
        }
        status = "COMPLETED"
    elif decision.action in ("CHALLENGE", "QUANTUM_CHALLENGE"):
        status = "PENDING_VERIFICATION"
    else:
        status = "BLOCKED"

    return TransactionResponse(
        transaction_id=transaction_id,
        status=status,
        trust_score=trust_result["trust_score"],
        risk_level=trust_result["risk_level"],
        action=decision.action,
        signed_receipt=signed_receipt,
        message=_status_message(status, req.amount)
    )


@router.get("/history/{user_id}")
async def get_transaction_history(user_id: str):
    """Return simulated transaction history for demo purposes."""
    return {
        "user_id": user_id,
        "transactions": _generate_demo_transactions(user_id),
        "total_count": 15
    }


@router.get("/fraud-stats")
async def get_fraud_stats():
    """Return fraud detection statistics for the dashboard."""
    return {
        "total_transactions_today": 1247,
        "flagged_transactions": 23,
        "blocked_transactions": 8,
        "quantum_protected": 1239,
        "behavioral_anomalies": 31,
        "honeyvault_traps_activated": 3,
        "threats_by_type": [
            {"type": "Replay Attack",         "count": 9,  "blocked": 9},
            {"type": "Credential Stuffing",    "count": 7,  "blocked": 7},
            {"type": "Man-in-the-Middle",      "count": 5,  "blocked": 5},
            {"type": "Quantum Harvest Attack", "count": 2,  "blocked": 2},
            {"type": "Bot Transaction",        "count": 12, "blocked": 11},
        ],
        "pqc_sessions_active": 847,
        "avg_trust_score": 78.4
    }


def _generate_demo_transactions(user_id: str):
    """Generate realistic demo transaction data."""
    import random
    random.seed(hash(user_id) % 1000)
    transactions = []
    recipients = ["Reliance Industries", "HDFC Mutual Fund", "Amazon Pay", "NEFT-Transfer", "SIP Investment"]
    statuses = ["COMPLETED", "COMPLETED", "COMPLETED", "PENDING_VERIFICATION", "COMPLETED"]
    
    for i in range(15):
        amount = round(random.uniform(500, 150000), 2)
        ts = time.time() - (i * 86400 * random.uniform(0.1, 2))
        transactions.append({
            "id": f"TXN-{secrets.token_hex(4).upper()}",
            "timestamp": ts,
            "amount": amount,
            "recipient": random.choice(recipients),
            "status": random.choice(statuses),
            "trust_score": round(random.uniform(55, 98), 1),
            "quantum_signed": True,
            "risk_level": "LOW" if amount < 50000 else "MEDIUM"
        })
    return sorted(transactions, key=lambda x: x["timestamp"], reverse=True)


def _status_message(status: str, amount: float) -> str:
    if status == "COMPLETED":
        return f"Transaction of ₹{amount:,.2f} completed. Signed with CRYSTALS-Dilithium-2."
    elif status == "PENDING_VERIFICATION":
        return "Additional verification required for this transaction."
    else:
        return "Transaction blocked due to security risk."
