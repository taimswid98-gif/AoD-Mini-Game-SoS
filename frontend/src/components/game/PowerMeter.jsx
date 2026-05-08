import { useEffect, useRef, useState } from "react";

// Power meter owns its own oscillation loop. Locked value is reported back
// through onLock(power). This isolates the 30ms tick from the heavy 3D
// Canvas so it stays buttery-smooth.
export function PowerMeter({ onLock }) {
  const [power, setPower] = useState(0);
  const dirRef = useRef(1);
  const valRef = useRef(0);
  const rafRef = useRef(0);
  const lockedRef = useRef(false);

  useEffect(() => {
    lockedRef.current = false;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // Oscillate at ~1.6 cycles/second (full 0→1→0 in ~0.6s)
      const speed = 1.8;
      valRef.current += dirRef.current * speed * dt;
      if (valRef.current >= 1) {
        valRef.current = 1;
        dirRef.current = -1;
      } else if (valRef.current <= 0) {
        valRef.current = 0;
        dirRef.current = 1;
      }
      setPower(valRef.current);
      if (!lockedRef.current) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const lock = () => {
    if (lockedRef.current) return;
    lockedRef.current = true;
    cancelAnimationFrame(rafRef.current);
    onLock?.(valRef.current);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        lock();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pct = Math.round(power * 100);
  const color = power < 0.4 ? "#00FF87" : power < 0.75 ? "#FFD700" : "#FF0B46";

  return (
    <div
      className="absolute inset-0 z-20 cursor-pointer"
      onClick={lock}
      data-testid="power-meter-overlay"
    >
      <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-[520px] max-w-[90vw]">
        <div className="glass-panel rounded-md p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs uppercase tracking-[0.3em] text-white/60">Power Meter</div>
            <div
              className="font-display text-3xl tracking-tighter"
              style={{ color }}
              data-testid="power-value"
            >
              {pct}
            </div>
          </div>
          <div className="relative h-5 w-full bg-black/60 rounded-sm border border-white/10 overflow-hidden">
            <div
              className="absolute inset-y-0 left-0"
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
