"""
QuantumShield Vault - FastAPI Application Entry Point
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.api.auth import router as auth_router
from app.api.transactions import router as txn_router
from app.api.security import pqc_router, risk_router

app = FastAPI(
    title="QuantumShield Vault API",
    description=(
        "Post-Quantum Adaptive Banking Security Platform — "
        "CRYSTALS-Kyber + Dilithium + Behavioral AI + HoneyVault"
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS (dev) ────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ──────────────────────────────────────────────────
app.include_router(auth_router)
app.include_router(txn_router)
app.include_router(pqc_router)
app.include_router(risk_router)


@app.get("/", tags=["Health"])
async def root():
    return {
        "service": "QuantumShield Vault",
        "status": "operational",
        "version": "1.0.0",
        "pqc_algorithms": ["CRYSTALS-Kyber-512", "CRYSTALS-Dilithium-2"],
        "nist_standards": ["FIPS 203", "FIPS 204", "FIPS 197", "FIPS 202"],
        "hackathon": "IDBI Innovate 2026",
    }


@app.get("/health", tags=["Health"])
async def health():
    return {"status": "healthy", "quantum_engine": "active", "behavioral_ai": "active"}
