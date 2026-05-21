import { Play, MousePointerClick, Zap, Trophy } from "lucide-react";

const LOGO_URL = `${process.env.PUBLIC_URL || ""}/sos-logo.png`;

// Pre-game popup overlay — shows logo, how-to-play and a single Play CTA.
// Sits on top of the live 3D stadium so the player can already feel the
// atmosphere before kick-off.
export function StartPopup({ onPlay }) {
  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center px-6 py-10"
      data-testid="start-modal"
    >
      {/* Soft dim of the live 3D stadium behind the modal */}
      <div className="absolute inset-0 bg-[#020406]/55 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-xl glass-panel-solid rounded-2xl p-8 md:p-10 text-center pop-in"
        style={{
          boxShadow:
            "0 0 0 1px rgba(255,255,255,0.06), 0 30px 80px -20px rgba(0,0,0,0.6), 0 0 60px rgba(0,255,135,0.15)",
        }}
      >
        {/* Logo */}
        <img
          src={LOGO_URL}
          alt="Summer of Soccer"
          className="mx-auto w-44 md:w-56 drop-shadow-[0_8px_30px_rgba(0,255,135,0.35)] -mt-2"
          data-testid="sos-logo"
        />

        <h1
          className="font-display text-4xl md:text-5xl uppercase mt-4 leading-none tracking-tight"
          data-testid="start-title"
        >
          Ten Shots. <span className="text-[#00FF87]">One</span> Glory.
        </h1>
        <p className="mt-3 text-white/70 text-sm md:text-base max-w-md mx-auto">
          You're on the spot. The keeper's daring you. Pick your corner, time
          the power and bury it. Miss and the crowd never lets you forget it.
        </p>

        {/* How to play */}
        <div className="mt-7 grid grid-cols-3 gap-3 text-left">
          <Step
            icon={<MousePointerClick className="w-5 h-5" strokeWidth={2.2} />}
            n="01"
            label="Aim"
            help="Click a corner of the goal."
          />
          <Step
            icon={<Zap className="w-5 h-5" strokeWidth={2.2} />}
            n="02"
            label="Power"
            help="Click or hit Space to lock."
          />
          <Step
            icon={<Trophy className="w-5 h-5" strokeWidth={2.2} />}
            n="03"
            label="Score"
            help="6 of 10 = victory."
          />
        </div>

        <button
          onClick={onPlay}
          data-testid="start-play-button"
          className="mt-8 w-full bg-[#00FF87] hover:bg-white text-black font-display text-3xl uppercase tracking-tight py-4 rounded-md transition-colors flex items-center justify-center gap-3 volt-glow group"
        >
          <Play
            className="w-7 h-7 transition-transform group-hover:translate-x-0.5"
            strokeWidth={2.5}
            fill="currentColor"
          />
          Play
        </button>

        <div className="mt-4 text-[10px] uppercase tracking-[0.3em] text-white/40">
          Summer of Soccer · Penalty Challenge 2026
        </div>
      </div>
    </div>
  );
}

function Step({ icon, n, label, help }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/5 p-3">
      <div className="flex items-center justify-between text-[#00FF87]">
        {icon}
        <span className="text-[10px] uppercase tracking-widest text-white/40">{n}</span>
      </div>
      <div className="font-display text-2xl uppercase mt-2 leading-none">{label}</div>
      <div className="text-[11px] text-white/60 mt-1 leading-tight">{help}</div>
    </div>
  );
}
