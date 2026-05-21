import { useGameStore, TOTAL_SHOTS } from "../../lib/gameStore";
import { Volume2, VolumeX, X } from "lucide-react";
import { requestCloseMiniGame } from "../../lib/hostBridge";

export function HUD() {
  const { team, opponent, score, currentShot, results, toggleMute, muted, phase } = useGameStore();
  if (!team || !opponent) return null;

  const phaseLabel =
    phase === "aiming"
      ? "Pick your corner"
      : phase === "powering"
      ? "Time the power meter · CLICK to lock"
      : phase === "shooting"
      ? "Strike!"
      : phase === "result"
      ? ""
      : phase === "done"
      ? "Final Whistle"
      : "";

  return (
    <div className="pointer-events-none absolute inset-0 z-30 text-white">
      {/* Top right: round indicator + controls */}
      <div className="pointer-events-auto absolute top-4 right-4 flex items-center gap-3">
        <div className="glass-panel rounded-sm px-4 py-2 flex items-center gap-2">
          {Array.from({ length: TOTAL_SHOTS }).map((_, i) => {
            const r = results[i];
            const base =
              r === "GOAL"
                ? "bg-[#00FF87]"
                : r === "SAVE"
                ? "bg-[#FF0B46]"
                : r === "MISS"
                ? "bg-white/30"
                : "bg-white/10";
            return (
              <span
                key={i}
                className={`w-3 h-3 rounded-full ${base} ${i === currentShot ? "ring-2 ring-white/80" : ""}`}
                data-testid={`round-dot-${i}`}
              />
            );
          })}
        </div>
        <button
          onClick={toggleMute}
          className="glass-panel rounded-sm p-2 hover:bg-white/10 transition"
          data-testid="mute-toggle"
          aria-label="toggle sound"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#00FF87]" />}
        </button>
        <button
          type="button"
          onClick={requestCloseMiniGame}
          className="glass-panel rounded-sm p-2 hover:bg-white/10 transition"
          data-testid="close-game-button"
          aria-label="close mini game"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Phase label bottom */}
      {phaseLabel && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 text-center">
          <div className="text-[10px] uppercase tracking-[0.3em] text-[#00FF87]">Shot {currentShot + 1}</div>
          <div className="font-display text-2xl md:text-3xl uppercase tracking-tight mt-1">
            {phaseLabel}
          </div>
        </div>
      )}
    </div>
  );
}
