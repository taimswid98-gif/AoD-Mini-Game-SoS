import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { TEAMS } from "../lib/teams";
import { useGameStore } from "../lib/gameStore";
import { ArrowLeft, Play } from "lucide-react";
import { Input } from "../components/ui/input";

export default function TeamSelect() {
  const nav = useNavigate();
  const { setTeam, setPlayerName, playerName } = useGameStore();
  const [selected, setSelected] = useState(TEAMS[0]);
  const [opponent, setOpponent] = useState(TEAMS[1]);
  const [name, setName] = useState(playerName || "");

  const start = () => {
    const pname = (name || "Anonymous").slice(0, 18);
    setPlayerName(pname);
    setTeam(selected, opponent);
    nav("/game");
  };

  return (
    <div className="min-h-screen px-6 md:px-12 lg:px-20 py-10" data-testid="team-select">
      <div className="flex items-center justify-between">
        <button
          onClick={() => nav(-1)}
          className="flex items-center gap-2 text-white/60 hover:text-white uppercase tracking-[0.2em] text-xs"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="text-xs uppercase tracking-[0.3em] text-white/40">Step 01 / Matchup</div>
      </div>

      <h1 className="font-display text-6xl md:text-8xl uppercase mt-6 leading-none">
        Pick your <span className="text-[#00FF87]">nation</span>
      </h1>
      <p className="text-white/50 mt-3 max-w-lg">
        Choose your country, enter a name and face off against a rival. You'll take 5 penalties — one
        keeper, one chance.
      </p>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          <div className="text-xs uppercase tracking-[0.3em] text-white/50 mb-3">Your Team</div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {TEAMS.map((t) => {
              const isActive = selected.code === t.code;
              return (
                <button
                  key={t.code}
                  onClick={() => setSelected(t)}
                  data-testid={`team-card-${t.code}`}
                  className={`group relative text-left p-4 rounded-md border transition-all ${
                    isActive
                      ? "bg-[#00FF87]/10 border-[#00FF87] volt-glow"
                      : "bg-white/5 border-white/10 hover:border-white/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="text-3xl">{t.flag}</div>
                    <div
                      className="w-6 h-6 rounded-sm"
                      style={{ background: t.jersey, border: "1px solid rgba(255,255,255,0.2)" }}
                    />
                  </div>
                  <div className="font-display text-3xl uppercase mt-3 leading-none">{t.name}</div>
                  <div className="text-xs uppercase tracking-widest text-white/40 mt-1">
                    {t.code}
                  </div>
                  {isActive && (
                    <div className="absolute top-2 right-2 text-[10px] uppercase tracking-widest text-[#00FF87]">
                      Selected
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="text-xs uppercase tracking-[0.3em] text-white/50 mt-10 mb-3">
            Opponent
          </div>
          <div className="flex flex-wrap gap-2">
            {TEAMS.filter((t) => t.code !== selected.code).map((t) => {
              const isActive = opponent.code === t.code;
              return (
                <button
                  key={t.code}
                  onClick={() => setOpponent(t)}
                  data-testid={`opponent-${t.code}`}
                  className={`px-3 py-2 rounded-sm border text-sm flex items-center gap-2 ${
                    isActive
                      ? "bg-[#FF0B46]/20 border-[#FF0B46] text-white"
                      : "bg-white/5 border-white/10 text-white/70 hover:border-white/40"
                  }`}
                >
                  <span>{t.flag}</span>
                  <span className="uppercase tracking-wide text-xs">{t.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="glass-panel rounded-md p-6 sticky top-6">
            <div className="text-xs uppercase tracking-[0.3em] text-white/50">Matchup</div>
            <div className="flex items-center justify-between mt-4">
              <div className="text-center flex-1">
                <div className="text-5xl">{selected.flag}</div>
                <div className="font-display text-2xl uppercase mt-2">{selected.code}</div>
              </div>
              <div className="font-display text-3xl text-[#FF0B46] px-4">VS</div>
              <div className="text-center flex-1">
                <div className="text-5xl">{opponent.flag}</div>
                <div className="font-display text-2xl uppercase mt-2">{opponent.code}</div>
              </div>
            </div>

            <div className="mt-6">
              <label className="text-xs uppercase tracking-[0.3em] text-white/50 block mb-2">
                Player Name
              </label>
              <Input
                data-testid="player-name-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="bg-black/40 border-white/10 text-white placeholder:text-white/30 font-body"
              />
            </div>

            <button
              onClick={start}
              data-testid="start-match-button"
              className="mt-6 w-full bg-[#00FF87] hover:bg-white text-black font-display text-3xl uppercase tracking-tight py-4 rounded-md transition-colors flex items-center justify-center gap-3 volt-glow"
            >
              <Play className="w-6 h-6" strokeWidth={2.5} fill="currentColor" />
              Kick Off
            </button>

            <div className="mt-4 text-center text-xs uppercase tracking-widest text-white/40">
              5 Shots · Best Accuracy Wins
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
