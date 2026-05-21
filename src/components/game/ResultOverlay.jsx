export function ResultOverlay({ outcome }) {
  const config = {
    GOAL: { label: "Goal!", color: "#00FF87", sub: "Back of the net" },
    SAVE: { label: "Saved", color: "#FF0B46", sub: "Keeper heroics" },
    MISS: { label: "Miss", color: "#FFD700", sub: "Wide of the mark" },
  }[outcome] || { label: "", color: "#fff", sub: "" };

  return (
    <div
      className="absolute inset-0 z-30 pointer-events-none flex items-center justify-center"
      data-testid={`result-${outcome}`}
    >
      <div className="text-center slide-in-up">
        <div
          className="font-display uppercase text-[10rem] md:text-[14rem] leading-none tracking-tighter"
          style={{ color: config.color, textShadow: `0 0 60px ${config.color}80` }}
        >
          {config.label}
        </div>
        <div className="text-xs uppercase tracking-[0.3em] text-white/70">{config.sub}</div>
      </div>
    </div>
  );
}
