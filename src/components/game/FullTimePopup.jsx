import { useEffect, useState } from "react";
import axios from "axios";
import { RotateCcw, Trophy, Target, Crosshair, Flame, X } from "lucide-react";
import { useGameStore, TOTAL_SHOTS } from "../../lib/gameStore";
import {
  getSoccerChallengePoints,
  notifyChallengeComplete,
  requestCloseMiniGame,
} from "../../lib/hostBridge";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Post-game "Full Time" popup — score, analytics, and a Play Again CTA.
// Auto-saves the result to the leaderboard on first mount.
export function FullTimePopup({ onPlayAgain }) {
  const { team, playerName, score, bestStreak, results } = useGameStore();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const submit = async () => {
      if (saved || saving) return;
      setSaving(true);
      try {
        await axios.post(`${API}/leaderboard`, {
          player_name: playerName || "Anonymous",
          team: team?.name || "Brazil",
          team_flag: team?.flag || "🇧🇷",
          score,
          total_shots: TOTAL_SHOTS,
          accuracy: score / TOTAL_SHOTS,
          streak: bestStreak,
        });
        if (active) setSaved(true);
      } catch (e) {
        console.error("Failed to save", e);
      } finally {
        if (active) setSaving(false);
      }
    };
    submit();
    notifyChallengeComplete(score);
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goals = score;
  const saves = results.filter((r) => r === "SAVE").length;
  const misses = results.filter((r) => r === "MISS").length;
  const accuracy = Math.round((goals / TOTAL_SHOTS) * 100);
  const pointsEarned = getSoccerChallengePoints(goals);
  const win = goals >= Math.ceil(TOTAL_SHOTS / 2) + 1;

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center px-6 py-10"
      data-testid="fulltime-modal"
    >
      {/* Soft dim of the live 3D stadium behind */}
      <div className="absolute inset-0 bg-[#020406]/65 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-2xl glass-panel-solid rounded-2xl p-8 md:p-10 pop-in"
        style={{
          boxShadow:
            "0 0 0 1px rgba(255,255,255,0.06), 0 30px 80px -20px rgba(0,0,0,0.6), 0 0 60px rgba(0,255,135,0.18)",
        }}
      >
        {/* Whistle bar */}
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.3em] text-white/40">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#FF0B46] animate-pulse" />
            Match Ended
          </div>
          <div data-testid="save-status" className="text-[#00FF87]">
            {saving ? "Saving…" : saved ? "Saved to Leaderboard" : ""}
          </div>
        </div>

        {/* Title */}
        <h1
          className="font-display text-6xl md:text-8xl uppercase leading-[0.85] mt-3 tracking-tight"
          data-testid="fulltime-title"
        >
          Full <span className="text-[#00FF87]">Time</span>
        </h1>
        <div
          className="font-display text-2xl uppercase mt-2"
          style={{ color: win ? "#00FF87" : "#FF0B46" }}
          data-testid="fulltime-verdict"
        >
          {win ? "Victory · Crowd on its feet" : "Defeat · Heads down, walk it off"}
        </div>
        <div
          className="mt-5 inline-flex items-center gap-3 rounded-md border border-[#00FF87]/35 bg-[#00FF87]/10 px-4 py-3 text-[#00FF87]"
          data-testid="ft-points-earned"
        >
          <Trophy className="w-5 h-5" strokeWidth={2.2} />
          <span className="text-[10px] uppercase tracking-[0.25em] text-white/50">
            Points Earned
          </span>
          <span className="font-display text-4xl leading-none">+{pointsEarned}</span>
        </div>

        {/* Score row */}
        <div className="mt-6 flex items-end gap-5">
          <div className="text-5xl">{team?.flag || "🇧🇷"}</div>
          <div className="font-display text-7xl tracking-tighter">
            <span style={{ color: "#00FF87" }} data-testid="ft-score">
              {goals}
            </span>
            <span className="text-white/30 mx-3">—</span>
            <span className="text-white/60">{TOTAL_SHOTS - goals}</span>
          </div>
          <div className="ml-auto text-right">
            <div className="text-[10px] uppercase tracking-[0.3em] text-white/40">
              Player
            </div>
            <div
              className="font-display text-2xl uppercase mt-1 truncate max-w-[12ch]"
              data-testid="ft-player"
            >
              {playerName || "Anonymous"}
            </div>
          </div>
        </div>

        {/* Shot timeline */}
        <div className="mt-5 flex flex-wrap gap-2" data-testid="ft-shot-chips">
          {results.map((r, i) => (
            <div
              key={i}
              className={`px-3 py-1.5 rounded-sm border text-[10px] uppercase tracking-widest ${
                r === "GOAL"
                  ? "bg-[#00FF87]/10 border-[#00FF87] text-[#00FF87]"
                  : r === "SAVE"
                    ? "bg-[#FF0B46]/10 border-[#FF0B46] text-[#FF0B46]"
                    : "bg-white/5 border-white/20 text-white/70"
              }`}
            >
              {i + 1} · {r}
            </div>
          ))}
        </div>

        {/* Analytics */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
          <Stat icon={<Target className="w-4 h-4" />} label="Accuracy" value={`${accuracy}%`} tone="volt" testId="ft-accuracy" />
          <Stat icon={<Flame className="w-4 h-4" />} label="Best Streak" value={bestStreak} tone="volt" testId="ft-streak" />
          <Stat icon={<Crosshair className="w-4 h-4" />} label="Saved" value={saves} tone="red" testId="ft-saves" />
          <Stat icon={<Trophy className="w-4 h-4" />} label="Wide / Off" value={misses} testId="ft-misses" />
        </div>

        {/* CTA */}
        <div className="mt-8 grid gap-3 sm:grid-cols-[1fr_auto]">
          <button
            onClick={onPlayAgain}
            data-testid="fulltime-replay-button"
            className="w-full bg-[#00FF87] hover:bg-white text-black font-display text-3xl uppercase tracking-tight py-4 rounded-md transition-colors flex items-center justify-center gap-3 volt-glow group"
          >
            <RotateCcw
              className="w-7 h-7 transition-transform group-hover:-rotate-45"
              strokeWidth={2.5}
            />
            Play Again
          </button>
          <button
            onClick={requestCloseMiniGame}
            data-testid="fulltime-exit-button"
            className="border border-white/20 bg-white/5 px-5 py-4 font-display text-2xl uppercase tracking-tight text-white transition hover:bg-white hover:text-black rounded-md flex items-center justify-center gap-2"
          >
            <X className="w-6 h-6" strokeWidth={2.5} />
            Exit
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon, label, value, tone, testId }) {
  const color = tone === "volt" ? "#00FF87" : tone === "red" ? "#FF0B46" : "#FFFFFF";
  return (
    <div className="rounded-md border border-white/10 bg-white/5 p-3" data-testid={testId}>
      <div className="flex items-center justify-between text-white/50">
        {icon}
        <span className="text-[10px] uppercase tracking-widest">{label}</span>
      </div>
      <div className="font-display text-4xl tracking-tighter mt-1" style={{ color }}>
        {value}
      </div>
    </div>
  );
}
