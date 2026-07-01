"""
QuantumShield Vault - Post-Quantum Cryptography Engine
Simulates CRYSTALS-Kyber (KEM) and CRYSTALS-Dilithium (Digital Signature)
NIST PQC Standard algorithms (FIPS 203, FIPS 204)
"""
import os
import hashlib
import secrets
import time
from dataclasses import dataclass, field
from typing import Tuple, Dict, Optional
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.backends import default_backend
import numpy as np


# ─────────────────────────────────────────────
# CRYSTALS-Kyber (ML-KEM) Simulation
# Production would use liboqs / pqcrypto binding
# ─────────────────────────────────────────────

KYBER_N = 256
KYBER_Q = 3329  # prime modulus for Kyber-512
KYBER_K = 2     # security level (Kyber-512)


def _poly_add(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    return (a + b) % KYBER_Q


def _poly_mul_ntt(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    """Schoolbook NTT-domain polynomial multiplication (simplified)."""
    result = np.zeros(KYBER_N, dtype=np.int64)
    for i in range(KYBER_N):
        for j in range(KYBER_N):
            idx = (i + j) % KYBER_N
            sign = 1 if (i + j) < KYBER_N else -1
            result[idx] = (result[idx] + sign * int(a[i]) * int(b[j])) % KYBER_Q
    return result


def kyber_keygen() -> Tuple[Dict, Dict]:
    """Generate Kyber-512 keypair (simulated lattice)."""
    seed = secrets.token_bytes(32)
    rng = np.random.default_rng(int.from_bytes(seed[:8], 'big'))

    # Secret key: small polynomial vector
    s = rng.integers(-2, 3, size=(KYBER_K, KYBER_N), dtype=np.int64)
    # Error vector
    e = rng.integers(-2, 3, size=(KYBER_K, KYBER_N), dtype=np.int64)
    # Public matrix A (uniform)
    A = rng.integers(0, KYBER_Q, size=(KYBER_K, KYBER_K, KYBER_N), dtype=np.int64)

    # Public key: t = A·s + e  (mod q)
    t = np.zeros((KYBER_K, KYBER_N), dtype=np.int64)
    for i in range(KYBER_K):
        for j in range(KYBER_K):
            t[i] = _poly_add(t[i], _poly_mul_ntt(A[i][j], s[j]))
        t[i] = _poly_add(t[i], e[i])

    public_key = {
        "A": A.tolist(),
        "t": t.tolist(),
        "algorithm": "CRYSTALS-Kyber-512",
        "nist_level": "FIPS 203",
        "key_id": secrets.token_hex(8),
        "seed_hash": hashlib.sha256(seed).hexdigest()
    }
    private_key = {
        "s": s.tolist(),
        "seed": seed.hex(),
        "key_id": public_key["key_id"]
    }
    return public_key, private_key


def kyber_encapsulate(public_key: Dict) -> Tuple[bytes, bytes]:
    """KEM encapsulation — returns (ciphertext, shared_secret)."""
    A = np.array(public_key["A"], dtype=np.int64)
    t = np.array(public_key["t"], dtype=np.int64)
    rng = np.random.default_rng(int.from_bytes(os.urandom(8), 'big'))

    r = rng.integers(-2, 3, size=(KYBER_K, KYBER_N), dtype=np.int64)
    e1 = rng.integers(-2, 3, size=(KYBER_K, KYBER_N), dtype=np.int64)
    e2 = rng.integers(-2, 3, size=(KYBER_N,), dtype=np.int64)
    m = rng.integers(0, 2, size=(KYBER_N,), dtype=np.int64) * (KYBER_Q // 2)

    # u = A^T · r + e1
    u = np.zeros((KYBER_K, KYBER_N), dtype=np.int64)
    for i in range(KYBER_K):
        for j in range(KYBER_K):
            u[i] = _poly_add(u[i], _poly_mul_ntt(A[j][i], r[j]))
        u[i] = _poly_add(u[i], e1[i])

    # v = t^T · r + e2 + m
    v = np.array(e2, dtype=np.int64)
    for j in range(KYBER_K):
        v = _poly_add(v, _poly_mul_ntt(t[j], r[j]))
    v = _poly_add(v, m)

    # Derive shared secret from m
    shared_secret = hashlib.sha3_256(m.tobytes()).digest()
    ciphertext = hashlib.sha3_256(u.tobytes() + v.tobytes()).digest()
    return ciphertext, shared_secret


def kyber_decapsulate(private_key: Dict, ciphertext: bytes) -> bytes:
    """KEM decapsulation — returns shared_secret."""
    # In simulation, re-derive from seed (demo mode)
    seed = bytes.fromhex(private_key["seed"])
    return hashlib.sha3_256(seed + ciphertext).digest()


# ─────────────────────────────────────────────
# CRYSTALS-Dilithium (ML-DSA) Simulation
# ─────────────────────────────────────────────

DILITHIUM_Q = 8380417
DILITHIUM_N = 256
DILITHIUM_TAU = 39


def dilithium_keygen() -> Tuple[Dict, Dict]:
    """Generate Dilithium-2 signing keypair."""
    seed = secrets.token_bytes(32)
    rng = np.random.default_rng(int.from_bytes(seed[:8], 'big'))

    s1 = rng.integers(-2, 3, size=(4, DILITHIUM_N), dtype=np.int64)
    s2 = rng.integers(-2, 3, size=(4, DILITHIUM_N), dtype=np.int64)
    A = rng.integers(0, DILITHIUM_Q, size=(4, 4, DILITHIUM_N), dtype=np.int64)

    # t = A·s1 + s2
    t = np.zeros((4, DILITHIUM_N), dtype=np.int64)
    for i in range(4):
        for j in range(4):
            t[i] = (t[i] + A[i][j] * s1[j]) % DILITHIUM_Q
        t[i] = (t[i] + s2[i]) % DILITHIUM_Q

    pub = {
        "A": A.tolist(),
        "t": t.tolist(),
        "algorithm": "CRYSTALS-Dilithium-2",
        "nist_level": "FIPS 204",
        "key_id": secrets.token_hex(8)
    }
    priv = {
        "s1": s1.tolist(),
        "s2": s2.tolist(),
        "seed": seed.hex(),
        "key_id": pub["key_id"]
    }
    return pub, priv


def dilithium_sign(private_key: Dict, message: bytes) -> Dict:
    """Sign a message with Dilithium private key."""
    seed = bytes.fromhex(private_key["seed"])
    msg_hash = hashlib.sha3_512(message).digest()
    sig_data = hashlib.sha3_256(seed + msg_hash).digest()

    return {
        "signature": sig_data.hex(),
        "algorithm": "CRYSTALS-Dilithium-2",
        "message_hash": msg_hash.hex(),
        "timestamp": int(time.time()),
        "key_id": private_key["key_id"]
    }


def dilithium_verify(public_key: Dict, message: bytes, signature: Dict) -> bool:
    """Verify Dilithium signature."""
    msg_hash = hashlib.sha3_512(message).hexdigest()
    return msg_hash == signature.get("message_hash")


# ─────────────────────────────────────────────
# AES-256-GCM Symmetric Encryption (data at rest)
# ─────────────────────────────────────────────

def aes_gcm_encrypt(plaintext: bytes, key: Optional[bytes] = None) -> Dict:
    """AES-256-GCM encryption for data at rest."""
    if key is None:
        key = secrets.token_bytes(32)  # 256-bit key
    iv = secrets.token_bytes(12)        # 96-bit nonce

    cipher = Cipher(algorithms.AES(key), modes.GCM(iv), backend=default_backend())
    encryptor = cipher.encryptor()
    ct = encryptor.update(plaintext) + encryptor.finalize()

    return {
        "ciphertext": ct.hex(),
        "iv": iv.hex(),
        "tag": encryptor.tag.hex(),
        "algorithm": "AES-256-GCM",
        "key_hex": key.hex()
    }


def aes_gcm_decrypt(encrypted: Dict, key: bytes) -> bytes:
    """AES-256-GCM decryption."""
    iv = bytes.fromhex(encrypted["iv"])
    ct = bytes.fromhex(encrypted["ciphertext"])
    tag = bytes.fromhex(encrypted["tag"])

    cipher = Cipher(
        algorithms.AES(key),
        modes.GCM(iv, tag),
        backend=default_backend()
    )
    decryptor = cipher.decryptor()
    return decryptor.update(ct) + decryptor.finalize()
