import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, Trophy, X } from "lucide-react";
import { useGameStore, TOTAL_SHOTS } from "../lib/gameStore";
import { getSoccerChallengePoints, requestCloseMiniGame } from "../lib/hostBridge";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Leaderboard() {
  const nav = useNavigate();
  const score = useGameStore((state) => state.score);
  const currentShot = useGameStore((state) => state.currentShot);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const hasSessionScore = currentShot > 0;
  const pointsEarned = getSoccerChallengePoints(score);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${API}/leaderboard?limit=20`);
        setRows(res.data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="min-h-screen px-6 md:px-12 lg:px-20 py-10" data-testid="leaderboard-screen">
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={() => nav("/")}
          data-testid="back-to-menu"
          className="flex items-center gap-2 text-white/60 hover:text-white uppercase tracking-[0.2em] text-xs"
        >
          <ArrowLeft className="w-4 h-4" /> Menu
        </button>
        <div className="flex items-center gap-3">
          <div className="hidden text-xs uppercase tracking-[0.3em] text-white/40 sm:block">
            Top 20 · All Time
          </div>
          <button
            onClick={requestCloseMiniGame}
            data-testid="leaderboard-exit-button"
            className="flex h-10 w-10 items-center justify-center rounded-sm border border-white/20 bg-white/5 text-white/70 transition hover:bg-white hover:text-black"
            aria-label="close mini game"
          >
            <X className="w-5 h-5" strokeWidth={2.4} />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4 mt-6 md:flex-row md:items-end md:justify-between">
        <h1 className="font-display text-6xl md:text-8xl uppercase leading-none">
          Leader<span className="text-[#00FF87]">board</span>
        </h1>
        <div className="flex items-center gap-4">
          {hasSessionScore ? (
            <div
              className="rounded-md border border-[#00FF87]/35 bg-[#00FF87]/10 px-4 py-3 text-right"
              data-testid="leaderboard-points-earned"
            >
              <div className="text-[10px] uppercase tracking-[0.25em] text-white/50">
                Points Earned
              </div>
              <div className="font-display text-4xl leading-none text-[#00FF87]">
                +{pointsEarned}
              </div>
              <div className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/40">
                {score}/{TOTAL_SHOTS} goals
              </div>
            </div>
          ) : null}
          <Trophy className="w-16 h-16 text-[#00FF87] hidden md:block" strokeWidth={1.5} />
        </div>
      </div>

      <div className="mt-10 glass-panel rounded-md overflow-hidden">
        <div className="grid grid-cols-12 px-5 py-3 text-[10px] uppercase tracking-[0.25em] text-white/40 border-b border-white/10">
          <div className="col-span-1">#</div>
          <div className="col-span-4">Player</div>
          <div className="col-span-3">Team</div>
          <div className="col-span-1">Goals</div>
          <div className="col-span-2">Accuracy</div>
          <div className="col-span-1">Streak</div>
        </div>

        {loading && (
          <div className="px-5 py-10 text-white/50 text-sm" data-testid="leaderboard-loading">
            Loading…
          </div>
        )}

        {!loading && rows.length === 0 && (
          <div className="px-5 py-12 text-center" data-testid="leaderboard-empty">
            <div className="font-display text-4xl uppercase text-white/40">No scores yet</div>
            <div className="text-white/50 mt-2 text-sm">Be the first to take a shot.</div>
            <button
              onClick={() => nav("/team")}
              data-testid="empty-play-button"
              className="mt-5 bg-[#00FF87] text-black px-5 py-2 rounded-sm font-display text-xl uppercase tracking-tight"
            >
              Play Now
            </button>
          </div>
        )}

        {!loading &&
          rows.map((r, i) => (
            <div
              key={r.id}
              className={`grid grid-cols-12 px-5 py-3 items-center text-sm border-b border-white/5 hover:bg-white/5 transition ${
                i < 3 ? "bg-[#00FF87]/5" : ""
              }`}
              data-testid={`leaderboard-row-${i}`}
            >
              <div className="col-span-1 font-display text-3xl tracking-tighter">
                <span className={i < 3 ? "text-[#00FF87]" : "text-white/70"}>
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="col-span-4 truncate font-semibold">{r.player_name}</div>
              <div className="col-span-3 flex items-center gap-2">
                <span className="text-xl">{r.team_flag}</span>
                <span className="uppercase tracking-widest text-xs text-white/60">{r.team}</span>
              </div>
              <div className="col-span-1 font-display text-3xl text-[#00FF87] tracking-tighter">
                {r.score}
              </div>
              <div className="col-span-2 text-white/70">
                {Math.round((r.accuracy || 0) * 100)}%
              </div>
              <div className="col-span-1 text-white/70">{r.streak}</div>
            </div>
          ))}
      </div>
    </div>
  );
}
