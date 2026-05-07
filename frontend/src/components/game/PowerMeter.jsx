import { useEffect } from "react";
import { useGameStore } from "../../lib/gameStore";

export function PowerMeter({ onLock }) {
  const power = useGameStore((s) => s.power);

  useEffect(() => {
    const handler = (e) => {
      if (e.code === "Space" || e.type === "click") {
        e.preventDefault?.();
        onLock();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onLock]);

  const pct = Math.round(power * 100);
  const color =
    power < 0.4 ? "#00FF87" : power < 0.75 ? "#FFD700" : "#FF0B46";

  return (
    <div
      className="absolute inset-0 z-20 cursor-pointer"
      onClick={onLock}
      data-testid="power-meter-overlay"
    >
      {/* Center panel */}
      <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-[520px] max-w-[90vw]">
        <div className="glass-panel rounded-md p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs uppercase tracking-[0.3em] text-white/60">Power Meter</div>
            <div className="font-display text-3xl tracking-tighter" style={{ color }} data-testid="power-value">
              {pct}
            </div>
          </div>
          <div className="relative h-5 w-full bg-black/60 rounded-sm border border-white/10 overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 transition-[width] duration-[30ms] ease-linear"
              style={{
                width: `${pct}%`,
                background:
                  "linear-gradient(90deg, #00FF87 0%, #00FF87 40%, #FFD700 70%, #FF0B46 100%)",
              }}
              data-testid="power-meter-bar"
            />
            <div className="absolute inset-y-0 left-[70%] w-px bg-white/40" />
            <div className="absolute inset-y-0 left-[40%] w-px bg-white/30" />
          </div>
          <div className="mt-3 text-center font-display text-2xl uppercase tracking-tight pulse-volt rounded-sm py-2">
            Click / Space to strike
          </div>
        </div>
      </div>
    </div>
  );
}
