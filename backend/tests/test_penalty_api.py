"""
Backend API tests for the Penalty Shootout game.

Covers:
- /api/leaderboard POST (creation) + persistence via GET
- /api/leaderboard GET sorting (score desc, then accuracy)
- /api/stats list aggregation
- /api/stats/{player_name} unknown player returns zeros
- Aggregation correctness across multiple inserts for same player
"""

import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/")
# Fallback to frontend env if not exported
if not BASE_URL:
    try:
        from pathlib import Path
        env_path = Path(__file__).resolve().parents[2] / "frontend" / ".env"
        for line in env_path.read_text().splitlines():
            if line.startswith("REACT_APP_BACKEND_URL="):
                BASE_URL = line.split("=", 1)[1].strip().rstrip("/")
                break
    except Exception:
        pass

API = f"{BASE_URL}/api"


@pytest.fixture(scope="module")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def unique_player():
    # Unique TEST_ prefixed player to keep aggregation deterministic
    return f"TEST_player_{uuid.uuid4().hex[:8]}"


# ---------- Health ----------
class TestHealth:
    def test_root(self, session):
        r = session.get(f"{API}/")
        assert r.status_code == 200
        assert "message" in r.json()


# ---------- Leaderboard CRUD ----------
class TestLeaderboard:
    def test_post_leaderboard_returns_entry(self, session, unique_player):
        payload = {
            "player_name": unique_player,
            "team": "Brazil",
            "team_flag": "🇧🇷",
            "score": 3,
            "total_shots": 5,
            "accuracy": 0.6,
            "streak": 2,
        }
        r = session.post(f"{API}/leaderboard", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "id" in data and isinstance(data["id"], str)
        assert "created_at" in data
        assert data["player_name"] == unique_player
        assert data["score"] == 3
        assert data["accuracy"] == 0.6
        assert data["streak"] == 2

    def test_get_leaderboard_includes_entry(self, session, unique_player):
        r = session.get(f"{API}/leaderboard?limit=50")
        assert r.status_code == 200
        rows = r.json()
        assert isinstance(rows, list)
        names = [row["player_name"] for row in rows]
        assert unique_player in names

    def test_get_leaderboard_sorted_by_score_then_accuracy(self, session):
        # Insert two entries with same score, different accuracy
        prefix = f"TEST_sort_{uuid.uuid4().hex[:6]}"
        e1 = {
            "player_name": f"{prefix}_low_acc",
            "team": "France", "team_flag": "🇫🇷",
            "score": 9, "total_shots": 10, "accuracy": 0.9, "streak": 5,
        }
        e2 = {
            "player_name": f"{prefix}_high_acc",
            "team": "Spain", "team_flag": "🇪🇸",
            "score": 9, "total_shots": 9, "accuracy": 1.0, "streak": 9,
        }
        assert session.post(f"{API}/leaderboard", json=e1).status_code == 200
        assert session.post(f"{API}/leaderboard", json=e2).status_code == 200

        r = session.get(f"{API}/leaderboard?limit=50")
        assert r.status_code == 200
        rows = r.json()
        # Filter to this prefix
        sub = [row for row in rows if row["player_name"].startswith(prefix)]
        assert len(sub) == 2
        # Higher score first; for equal scores, higher accuracy first.
        # In our two entries scores are equal => high_acc must come before low_acc.
        idx_high = next(i for i, row in enumerate(sub) if row["player_name"].endswith("high_acc"))
        idx_low = next(i for i, row in enumerate(sub) if row["player_name"].endswith("low_acc"))
        assert idx_high < idx_low

        # Also verify global descending score order
        scores = [row["score"] for row in rows]
        assert scores == sorted(scores, reverse=True)

    def test_leaderboard_limit_param(self, session):
        r = session.get(f"{API}/leaderboard?limit=1")
        assert r.status_code == 200
        assert len(r.json()) <= 1


# ---------- Stats ----------
class TestStats:
    def test_get_unknown_player_returns_zeros(self, session):
        unknown = f"TEST_unknown_{uuid.uuid4().hex[:8]}"
        r = session.get(f"{API}/stats/{unknown}")
        assert r.status_code == 200
        data = r.json()
        assert data["player_name"] == unknown
        assert data["total_games"] == 0
        assert data["total_goals"] == 0
        assert data["total_shots"] == 0
        assert data["best_streak"] == 0
        assert data["best_score"] == 0

    def test_player_stats_after_first_insert(self, session, unique_player):
        # unique_player already had one POST in TestLeaderboard
        r = session.get(f"{API}/stats/{unique_player}")
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["player_name"] == unique_player
        assert data["total_games"] == 1
        assert data["total_goals"] == 3
        assert data["total_shots"] == 5
        assert data["best_score"] == 3
        assert data["best_streak"] == 2

    def test_aggregation_after_multiple_inserts(self, session):
        player = f"TEST_agg_{uuid.uuid4().hex[:8]}"

        # insert #1: 4/5, streak=3
        p1 = {"player_name": player, "team": "Argentina", "team_flag": "🇦🇷",
              "score": 4, "total_shots": 5, "accuracy": 0.8, "streak": 3}
        assert session.post(f"{API}/leaderboard", json=p1).status_code == 200

        # insert #2: 2/5, streak=1
        p2 = {"player_name": player, "team": "Argentina", "team_flag": "🇦🇷",
              "score": 2, "total_shots": 5, "accuracy": 0.4, "streak": 1}
        assert session.post(f"{API}/leaderboard", json=p2).status_code == 200

        # insert #3: 5/5, streak=5
        p3 = {"player_name": player, "team": "Argentina", "team_flag": "🇦🇷",
              "score": 5, "total_shots": 5, "accuracy": 1.0, "streak": 5}
        assert session.post(f"{API}/leaderboard", json=p3).status_code == 200

        r = session.get(f"{API}/stats/{player}")
        assert r.status_code == 200
        data = r.json()
        assert data["total_games"] == 3
        assert data["total_goals"] == 4 + 2 + 5
        assert data["total_shots"] == 15
        # misses = (5-4)+(5-2)+(5-5) = 1+3+0 = 4
        assert data["total_misses"] == 4
        assert data["total_saves_against"] == 4
        assert data["best_score"] == 5
        assert data["best_streak"] == 5

    def test_list_stats(self, session):
        r = session.get(f"{API}/stats?limit=50")
        assert r.status_code == 200
        rows = r.json()
        assert isinstance(rows, list)
        # Each row must have the PlayerStats schema
        if rows:
            for k in ("player_name", "total_games", "total_goals", "best_score", "best_streak"):
                assert k in rows[0]


# ---------- Negative / Validation ----------
class TestValidation:
    def test_post_leaderboard_missing_fields(self, session):
        r = session.post(f"{API}/leaderboard", json={"player_name": "x"})
        assert r.status_code == 422
