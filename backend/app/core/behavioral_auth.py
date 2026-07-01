"""
QuantumShield Vault - Behavioral Authentication Engine
Generates a trust score from behavioral biometrics:
- Typing rhythm (keystroke dynamics)
- Device movement patterns
- Transaction habits
- Login time patterns
"""
import math
import time
import hashlib
import secrets
from typing import List, Dict, Optional
import numpy as np
from dataclasses import dataclass


@dataclass
class KeystrokeEvent:
    key: str
    press_time: float
    release_time: float

    @property
    def dwell(self) -> float:
        return self.release_time - self.press_time


@dataclass
class BehaviorProfile:
    user_id: str
    avg_typing_speed: float       # chars per second
    avg_dwell_time: float         # ms
    avg_flight_time: float        # ms between keys
    typing_rhythm_std: float      # consistency
    session_hours: List[float]    # preferred login hours
    avg_transaction_amount: float
    transaction_frequency: float  # per week
    device_fingerprints: List[str]
    created_at: float = 0.0

    def __post_init__(self):
        if self.created_at == 0.0:
            self.created_at = time.time()


class BehavioralAuthEngine:
    """
    Computes a real-time trust score (0–100) by comparing
    live behavioral signals against the user's stored profile.
    """

    WEIGHTS = {
        "typing_rhythm":    0.25,
        "session_timing":   0.20,
        "transaction_norm": 0.20,
        "device_match":     0.20,
        "velocity_check":   0.15,
    }

    def __init__(self):
        self._profiles: Dict[str, BehaviorProfile] = {}
        self._session_cache: Dict[str, List[Dict]] = {}

    # ── Profile management ──────────────────────────────────

    def register_profile(self, profile: BehaviorProfile) -> str:
        """Store a behavioral profile. Returns fingerprint ID."""
        fprint = hashlib.sha256(
            f"{profile.user_id}{profile.avg_typing_speed}{time.time()}".encode()
        ).hexdigest()[:16]
        self._profiles[profile.user_id] = profile
        return fprint

    def get_demo_profiles(self) -> Dict[str, BehaviorProfile]:
        """Return seeded demo profiles for the hackathon demo."""
        profiles = {
            "alice": BehaviorProfile(
                user_id="alice",
                avg_typing_speed=4.2,
                avg_dwell_time=85.0,
                avg_flight_time=120.0,
                typing_rhythm_std=15.0,
                session_hours=[9.0, 10.0, 11.0, 14.0, 15.0],
                avg_transaction_amount=5000.0,
                transaction_frequency=3.0,
                device_fingerprints=["dev_a1b2c3", "dev_d4e5f6"]
            ),
            "attacker": BehaviorProfile(
                user_id="attacker",
                avg_typing_speed=1.1,
                avg_dwell_time=200.0,
                avg_flight_time=400.0,
                typing_rhythm_std=100.0,
                session_hours=[2.0, 3.0, 4.0],
                avg_transaction_amount=500000.0,
                transaction_frequency=50.0,
                device_fingerprints=["dev_unknown_999"]
            )
        }
        for k, v in profiles.items():
            self._profiles[k] = v
        return profiles

    # ── Trust score computation ──────────────────────────────

    def compute_trust_score(
        self,
        user_id: str,
        keystroke_events: List[KeystrokeEvent],
        current_hour: float,
        transaction_amount: float,
        device_id: str,
        recent_transaction_count: int = 1,
    ) -> Dict:
        """
        Compute a trust score 0–100 from live behavioral signals.
        Returns dict with score, component scores, and risk classification.
        """
        profile = self._profiles.get(user_id)
        if not profile:
            return self._unknown_user_response(user_id)

        components = {}

        # 1. Typing rhythm score
        components["typing_rhythm"] = self._score_typing_rhythm(
            keystroke_events, profile
        )

        # 2. Session timing score
        components["session_timing"] = self._score_session_timing(
            current_hour, profile
        )

        # 3. Transaction normality score
        components["transaction_norm"] = self._score_transaction(
            transaction_amount, profile
        )

        # 4. Device match score
        components["device_match"] = self._score_device(device_id, profile)

        # 5. Velocity check (too many transactions = suspicious)
        components["velocity_check"] = self._score_velocity(
            recent_transaction_count, profile
        )

        # Weighted aggregate
        raw_score = sum(
            components[k] * self.WEIGHTS[k] for k in self.WEIGHTS
        )
        trust_score = round(raw_score * 100, 1)

        return {
            "user_id": user_id,
            "trust_score": trust_score,
            "components": {k: round(v * 100, 1) for k, v in components.items()},
            "risk_level": self._classify_risk(trust_score),
            "action_required": self._required_action(trust_score),
            "timestamp": time.time(),
            "behavioral_fingerprint": self._generate_fingerprint(components)
        }

    # ── Component scorers ────────────────────────────────────

    def _score_typing_rhythm(
        self, events: List[KeystrokeEvent], profile: BehaviorProfile
    ) -> float:
        if len(events) < 3:
            return 0.5  # neutral if insufficient data

        dwell_times = [e.dwell * 1000 for e in events]
        flight_times = []
        for i in range(1, len(events)):
            flight_times.append((events[i].press_time - events[i-1].release_time) * 1000)

        avg_dwell = np.mean(dwell_times)
        avg_flight = np.mean(flight_times) if flight_times else 0
        rhythm_std = np.std(dwell_times)

        dwell_score = self._gaussian_match(avg_dwell, profile.avg_dwell_time, 30.0)
        flight_score = self._gaussian_match(avg_flight, profile.avg_flight_time, 50.0)
        rhythm_score = max(0, 1 - abs(rhythm_std - profile.typing_rhythm_std) / 80.0)

        return (dwell_score + flight_score + rhythm_score) / 3.0

    def _score_session_timing(self, current_hour: float, profile: BehaviorProfile) -> float:
        if not profile.session_hours:
            return 0.5
        min_dist = min(abs(current_hour - h) for h in profile.session_hours)
        # Within 2 hours of normal = full score
        return max(0.0, 1.0 - min_dist / 8.0)

    def _score_transaction(self, amount: float, profile: BehaviorProfile) -> float:
        if profile.avg_transaction_amount == 0:
            return 0.5
        ratio = amount / profile.avg_transaction_amount
        if ratio <= 1.5:
            return 1.0
        elif ratio <= 5.0:
            return max(0.2, 1.0 - (ratio - 1.5) / 6.0)
        else:
            return 0.05  # anomalous large transaction

    def _score_device(self, device_id: str, profile: BehaviorProfile) -> float:
        return 1.0 if device_id in profile.device_fingerprints else 0.0

    def _score_velocity(self, recent_count: int, profile: BehaviorProfile) -> float:
        expected = max(1, profile.transaction_frequency / 7)  # daily
        ratio = recent_count / expected
        return max(0.0, 1.0 - max(0, ratio - 3.0) / 5.0)

    # ── Helpers ──────────────────────────────────────────────

    @staticmethod
    def _gaussian_match(value: float, mean: float, sigma: float) -> float:
        return float(np.exp(-0.5 * ((value - mean) / sigma) ** 2))

    @staticmethod
    def _classify_risk(score: float) -> str:
        if score >= 75:
            return "LOW"
        elif score >= 45:
            return "MEDIUM"
        else:
            return "HIGH"

    @staticmethod
    def _required_action(score: float) -> str:
        if score >= 75:
            return "APPROVE"
        elif score >= 45:
            return "BIOMETRIC_VERIFY"
        else:
            return "QUANTUM_CHALLENGE"

    @staticmethod
    def _generate_fingerprint(components: Dict) -> str:
        data = str(sorted(components.items())).encode()
        return hashlib.sha256(data + secrets.token_bytes(4)).hexdigest()[:24]

    @staticmethod
    def _unknown_user_response(user_id: str) -> Dict:
        return {
            "user_id": user_id,
            "trust_score": 0.0,
            "components": {},
            "risk_level": "CRITICAL",
            "action_required": "BLOCK",
            "timestamp": time.time(),
            "behavioral_fingerprint": "UNKNOWN"
        }


# ── Singleton ────────────────────────────────────────────────
behavioral_engine = BehavioralAuthEngine()
behavioral_engine.get_demo_profiles()  # Seed demo data
