from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")


# ---------- Models ----------
class LeaderboardEntry(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    player_name: str
    team: str
    team_flag: str
    score: int  # goals scored out of total_shots
    total_shots: int
    accuracy: float  # 0..1
    streak: int  # max consecutive goals in session
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class LeaderboardCreate(BaseModel):
    player_name: str
    team: str
    team_flag: str
    score: int
    total_shots: int
    accuracy: float
    streak: int


class PlayerStats(BaseModel):
    model_config = ConfigDict(extra="ignore")

    player_name: str
    total_games: int = 0
    total_goals: int = 0
    total_shots: int = 0
    total_saves_against: int = 0  # when keeper saved
    total_misses: int = 0
    best_streak: int = 0
    best_score: int = 0


# ---------- Routes ----------
@api_router.get("/")
async def root():
    return {"message": "Penalty Shootout API"}


@api_router.post("/leaderboard", response_model=LeaderboardEntry)
async def add_leaderboard_entry(payload: LeaderboardCreate):
    entry = LeaderboardEntry(**payload.model_dump())
    doc = entry.model_dump()
    await db.leaderboard.insert_one(doc)

    # Update aggregated stats
    existing = await db.player_stats.find_one({"player_name": payload.player_name}, {"_id": 0})
    misses = max(payload.total_shots - payload.score, 0)
    if existing:
        updated = {
            "player_name": payload.player_name,
            "total_games": existing.get("total_games", 0) + 1,
            "total_goals": existing.get("total_goals", 0) + payload.score,
            "total_shots": existing.get("total_shots", 0) + payload.total_shots,
            "total_saves_against": existing.get("total_saves_against", 0) + misses,
            "total_misses": existing.get("total_misses", 0) + misses,
            "best_streak": max(existing.get("best_streak", 0), payload.streak),
            "best_score": max(existing.get("best_score", 0), payload.score),
        }
        await db.player_stats.update_one(
            {"player_name": payload.player_name}, {"$set": updated}, upsert=True
        )
    else:
        new_stats = {
            "player_name": payload.player_name,
            "total_games": 1,
            "total_goals": payload.score,
            "total_shots": payload.total_shots,
            "total_saves_against": misses,
            "total_misses": misses,
            "best_streak": payload.streak,
            "best_score": payload.score,
        }
        await db.player_stats.insert_one(new_stats)

    return entry


@api_router.get("/leaderboard", response_model=List[LeaderboardEntry])
async def get_leaderboard(limit: int = 20):
    cursor = db.leaderboard.find({}, {"_id": 0}).sort([("score", -1), ("accuracy", -1), ("created_at", 1)]).limit(limit)
    rows = await cursor.to_list(length=limit)
    return rows


@api_router.get("/stats/{player_name}", response_model=PlayerStats)
async def get_player_stats(player_name: str):
    doc = await db.player_stats.find_one({"player_name": player_name}, {"_id": 0})
    if not doc:
        return PlayerStats(player_name=player_name)
    return doc


@api_router.get("/stats", response_model=List[PlayerStats])
async def list_player_stats(limit: int = 50):
    rows = await db.player_stats.find({}, {"_id": 0}).sort([("best_score", -1), ("best_streak", -1)]).limit(limit).to_list(length=limit)
    return rows


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
