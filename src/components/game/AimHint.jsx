// Lightweight HTML overlay shown only during aiming phase.
// All actual click-aiming happens on the 3D GoalTarget mesh now.
export function AimHint() {
  return (
    <div className="pointer-events-none absolute inset-0 z-20" data-testid="aim-hint">
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-center">
        <div className="inline-flex items-center gap-3 glass-panel rounded-sm px-5 py-3">
          <span className="w-2 h-2 rounded-full bg-[#00FF87] animate-pulse" />
          <span className="text-xs uppercase tracking-[0.25em] text-white/70">
            Click on the goal to pick your corner
          </span>
        </div>
      </div>
    </div>
  );
}
