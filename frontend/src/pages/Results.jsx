import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useGameStore, TOTAL_SHOTS } from "../lib/gameStore";
import { Trophy, RotateCcw, Home } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Results() {
  const nav = useNavigate();
  const { playerName, team, opponent, score, bestStreak, results, reset } = useGameStore();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!team) {
      nav("/");
      return;
    }
    const submit = async () => {
      if (saved || saving) return;
      setSaving(true);
      try {
        await axios.post(`${API}/leaderboard`, {
          player_name: playerName || "Anonymous",
          team: team.name,
          team_flag: team.flag,
          score,
          total_shots: TOTAL_SHOTS,
          accuracy: score / TOTAL_SHOTS,
          streak: bestStreak,
        });
        setSaved(true);
      } catch (e) {
        console.error("Failed to save", e);
      } finally {
        setSaving(false);
      }
    };
    submit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playAgain = () => {
    reset();
    nav("/team");
  };

  const win = score >= 3;

  return (
    <div className="min-h-screen px-6 md:px-12 lg:px-20 py-10" data-testid="results-screen">
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-[0.3em] text-white/50">Full Time</div>
        <div className="text-xs uppercase tracking-[0.3em] text-[#00FF87]">
          {saving ? "Saving..." : saved ? "Saved to Leaderboard" : ""}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7">
          <div
            className="font-display text-7xl md:text-[10rem] uppercase leading-[0.85]"
            style={{ color: win ? "#00FF87" : "#FF0B46" }}
          >
            {win ? "Victory" : "Defeat"}
          </div>
          <div className="text-white/60 mt-3 max-w-lg">
            {win
              ? "You held your nerve from 12 yards. Crowd still roaring."
              : "The keeper had your number. Lace 'em up and try again."}
          </div>

          <div className="mt-10 flex items-center gap-6">
            <div>
              <div className="text-5xl">{team?.flag}</div>
              <div className="font-display text-2xl uppercase mt-2">{team?.name}</div>
            </div>
            <div className="font-display text-8xl tracking-tighter">
              <span style={{ color: "#00FF87" }} data-testid="final-score">{score}</span>
              <span className="text-white/30 mx-3">—</span>
              <span className="text-white/60">{TOTAL_SHOTS - score}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {results.map((r, i) => (
              <div
                key={i}
                className={`px-4 py-2 rounded-sm border text-xs uppercase tracking-widest ${
                  r === "GOAL"
                    ? "bg-[#00FF87]/10 border-[#00FF87] text-[#00FF87]"
                    : r === "SAVE"
                    ? "bg-[#FF0B46]/10 border-[#FF0B46] text-[#FF0B46]"
                    : "bg-white/5 border-white/20 text-white/70"
                }`}
                data-testid={`result-chip-${i}`}
              >
                Shot {i + 1} · {r}
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <button
              onClick={playAgain}
              data-testid="play-again-button"
              className="bg-[#00FF87] hover:bg-white text-black font-display text-2xl uppercase tracking-tight px-6 py-3 rounded-md transition flex items-center gap-2 volt-glow"
            >
              <RotateCcw className="w-5 h-5" /> Play Again
            </button>
            <button
              onClick={() => nav("/leaderboard")}
              data-testid="view-leaderboard-button"
              className="bg-white/5 hover:bg-white hover:text-black border border-white/20 font-display text-2xl uppercase tracking-tight px-6 py-3 rounded-md transition flex items-center gap-2"
            >
              <Trophy className="w-5 h-5" /> Leaderboard
            </button>
            <button
              onClick={() => nav("/")}
              data-testid="back-home-button"
              className="bg-transparent hover:bg-white/10 border border-white/20 font-display text-2xl uppercase tracking-tight px-6 py-3 rounded-md transition flex items-center gap-2"
            >
              <Home className="w-5 h-5" /> Home
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-4 content-start">
          <div className="glass-panel-solid p-5 rounded-sm col-span-2">
            <div className="text-xs uppercase tracking-[0.3em] text-white/50">Best Streak</div>
            <div className="font-display text-7xl text-[#00FF87] mt-1" data-testid="best-streak-value">
              {bestStreak}
            </div>
            <div className="text-xs uppercase tracking-widest text-white/40 mt-1">
              Consecutive goals
            </div>
          </div>

          <div className="glass-panel rounded-md p-5">
            <div className="text-xs uppercase tracking-[0.3em] text-white/50">Accuracy</div>
            <div className="font-display text-5xl text-white mt-1">
              {Math.round((score / TOTAL_SHOTS) * 100)}%
            </div>
          </div>

          <div className="glass-panel rounded-md p-5">
            <div className="text-xs uppercase tracking-[0.3em] text-white/50">Player</div>
            <div className="font-display text-3xl text-white mt-2 truncate">
              {playerName || "Anonymous"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
