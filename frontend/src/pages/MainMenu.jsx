import { Link } from "react-router-dom";
import { Trophy, Target, BarChart3, Settings as SettingsIcon, Play } from "lucide-react";
import { useEffect } from "react";
import { useGameStore } from "../lib/gameStore";

const STADIUM_BG =
  "https://images.unsplash.com/photo-1679391029864-d46f366a456b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NDh8MHwxfHNlYXJjaHwxfHxmb290YmFsbCUyMHN0YWRpdW0lMjBuaWdodHxlbnwwfHx8fDE3Nzc4MzUyOTZ8MA&ixlib=rb-4.1.0&q=85";

const ACTION_IMG =
  "https://images.unsplash.com/photo-1657957746418-6a38df9e1ea7?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2Mzl8MHwxfHNlYXJjaHwxfHxmb290YmFsbCUyMHBsYXllciUyMGFjdGlvbnxlbnwwfHx8fDE3Nzc4MzUyOTZ8MA&ixlib=rb-4.1.0&q=85";

const NAV = [
  { to: "/team", label: "Play Shootout", icon: Play, primary: true, testId: "nav-play" },
  { to: "/leaderboard", label: "Leaderboard", icon: Trophy, testId: "nav-leaderboard" },
  { to: "/stats", label: "Player Stats", icon: BarChart3, testId: "nav-stats" },
  { to: "/settings", label: "Settings", icon: SettingsIcon, testId: "nav-settings" },
];

export default function MainMenu() {
  const reset = useGameStore((s) => s.reset);
  useEffect(() => {
    reset();
  }, [reset]);

  return (
    <div className="relative min-h-screen overflow-hidden" data-testid="main-menu">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(${STADIUM_BG})`,
          filter: "brightness(0.35) blur(2px)",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#050811]/60 via-[#050811]/80 to-[#020406]" />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-6 md:px-12 lg:px-20 pt-8">
        <div className="flex items-center gap-3" data-testid="brand">
          <div className="w-3 h-3 rounded-full bg-[#00FF87] pulse-volt" />
          <span className="font-display text-2xl tracking-tight uppercase">
            Penalty<span className="text-[#00FF87]">.</span>Pro
          </span>
        </div>
        <div className="hidden md:flex items-center gap-6 text-xs uppercase tracking-[0.2em] text-white/50">
          <span>Live</span>
          <span>•</span>
          <span>Matchday 01</span>
          <span>•</span>
          <span className="text-[#00FF87]">Stadium Cam</span>
        </div>
      </div>

      {/* Hero */}
      <div className="relative z-10 px-6 md:px-12 lg:px-20 pt-16 md:pt-24 pb-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: nav */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-white/60 slide-in-up">
            <span className="w-10 h-px bg-[#00FF87]" />
            Season 2026 / Knockout Stage
          </div>
          <h1
            className="font-display text-6xl md:text-8xl lg:text-[10rem] uppercase leading-[0.85] slide-in-up"
            style={{ animationDelay: "60ms" }}
            data-testid="hero-title"
          >
            Take <span className="text-[#00FF87]">the</span>
            <br />
            shot of <br />
            a life<span className="text-[#FF0B46]">.</span>
          </h1>

          <p
            className="max-w-xl text-white/60 text-base slide-in-up"
            style={{ animationDelay: "120ms" }}
          >
            Cinematic penalty shootouts with true aim and power control. Read the keeper, pick your
            corner, hold your nerve. One spot. 12 yards. All glory.
          </p>

          <nav className="mt-6 flex flex-col gap-1" data-testid="main-nav">
            {NAV.map((item, i) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  data-testid={item.testId}
                  className={`group relative pl-6 pr-4 py-3 border-l-2 border-transparent hover:border-[#00FF87] transition-all duration-300 hover:translate-x-2 flex items-center gap-5 slide-in-up`}
                  style={{ animationDelay: `${180 + i * 60}ms` }}
                >
                  <Icon
                    className={`w-5 h-5 ${
                      item.primary ? "text-[#00FF87]" : "text-white/40 group-hover:text-white"
                    }`}
                    strokeWidth={2}
                  />
                  <span
                    className={`font-display text-4xl md:text-5xl uppercase tracking-tight ${
                      item.primary
                        ? "text-white group-hover:text-[#00FF87]"
                        : "text-white/40 group-hover:text-white"
                    } transition-colors`}
                  >
                    {item.label}
                  </span>
                  <span className="ml-auto text-xs uppercase tracking-[0.2em] text-white/20 group-hover:text-[#00FF87]">
                    0{i + 1}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: bento */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-4 content-start">
          <div className="col-span-2 glass-panel rounded-md overflow-hidden relative h-48 md:h-64 slide-in-up">
            <img src={ACTION_IMG} alt="action" className="w-full h-full object-cover opacity-80" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050811] via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4">
              <div className="text-xs uppercase tracking-[0.2em] text-[#00FF87]">Now Playing</div>
              <div className="font-display text-3xl uppercase leading-none mt-1">
                Quarter Final / Neon Stadium
              </div>
            </div>
            <div className="absolute top-4 right-4 flex items-center gap-2 text-xs uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-[#FF0B46] animate-pulse" />
              <span>Live</span>
            </div>
          </div>

          <div className="glass-panel rounded-md p-5 slide-in-up" style={{ animationDelay: "80ms" }}>
            <div className="text-xs uppercase tracking-[0.2em] text-white/50">Best Streak</div>
            <div className="font-display text-6xl text-[#00FF87] mt-1" data-testid="best-streak-stat">
              —
            </div>
            <div className="text-xs uppercase tracking-widest text-white/40 mt-2">Goals in a row</div>
          </div>

          <div className="glass-panel rounded-md p-5 slide-in-up" style={{ animationDelay: "140ms" }}>
            <div className="text-xs uppercase tracking-[0.2em] text-white/50">Shots</div>
            <div className="font-display text-6xl text-white mt-1">5</div>
            <div className="text-xs uppercase tracking-widest text-white/40 mt-2">Per Shootout</div>
          </div>

          <div className="col-span-2 glass-panel-solid rounded-sm p-5 slide-in-up" style={{ animationDelay: "200ms" }}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-[#00FF87]">How To Play</div>
                <div className="font-display text-2xl uppercase mt-1">
                  Click goal · set corner
                </div>
                <div className="text-xs uppercase tracking-widest text-white/40 mt-1">
                  Then time the power meter
                </div>
              </div>
              <Target className="w-10 h-10 text-[#00FF87]" strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom ticker */}
      <div className="relative z-10 border-t border-white/10 mt-4">
        <div className="px-6 md:px-12 lg:px-20 py-3 flex items-center justify-between text-xs uppercase tracking-[0.25em] text-white/40">
          <span>12 yards / 5 shots / 0 mercy</span>
          <span className="hidden md:inline">Keyboard + Mouse · Aim + Power</span>
          <span className="text-[#00FF87]">Hyper Realism Engine v1.0</span>
        </div>
      </div>
    </div>
  );
}
