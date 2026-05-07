import { useState } from "react";

// Overlay a rectangular "target" frame matching the goal shape in screen space.
// Click position returns normalized aim: x in [-1,1], y in [0,1] (bottom..top).
export function AimTarget({ onAim }) {
  const [hover, setHover] = useState({ x: 0.5, y: 0.5, visible: false });

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setHover({ x, y, visible: true });
  };

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    // Map: x -> -1..1, y -> 1 top..0 bottom
    const normX = (x - 0.5) * 2.3; // slightly wider than goal so user can go wide
    const normY = 1 - y;
    onAim(normX, normY);
  };

  return (
    <div
      className="absolute inset-0 z-20 cursor-crosshair"
      data-testid="aim-target-overlay"
      onMouseMove={handleMove}
      onMouseLeave={() => setHover((h) => ({ ...h, visible: false }))}
      onClick={handleClick}
    >
      {/* Goal frame overlay - positioned where the goal appears in 3D on screen */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          top: "26%",
          width: "52%",
          height: "32%",
          border: "2px solid rgba(0, 255, 135, 0.5)",
          boxShadow: "0 0 40px rgba(0, 255, 135, 0.2), inset 0 0 30px rgba(0, 255, 135, 0.08)",
        }}
        data-testid="goal-frame-target"
      >
        {/* Corner ticks */}
        {[
          { top: 0, left: 0, tx: 0, ty: 0 },
          { top: 0, right: 0, tx: 0, ty: 0 },
          { bottom: 0, left: 0, tx: 0, ty: 0 },
          { bottom: 0, right: 0, tx: 0, ty: 0 },
        ].map((c, i) => (
          <span
            key={i}
            className="absolute w-6 h-6"
            style={{
              ...c,
              borderTop: c.top !== undefined ? "3px solid #00FF87" : undefined,
              borderBottom: c.bottom !== undefined ? "3px solid #00FF87" : undefined,
              borderLeft: c.left !== undefined ? "3px solid #00FF87" : undefined,
              borderRight: c.right !== undefined ? "3px solid #00FF87" : undefined,
            }}
          />
        ))}
        {/* 3x3 grid guides */}
        <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="border border-white/10" />
          ))}
        </div>
      </div>

      {/* Reticle follows mouse */}
      {hover.visible && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${hover.x * 100}%`, top: `${hover.y * 100}%` }}
        >
          <div className="relative w-14 h-14">
            <div className="absolute left-1/2 top-0 -translate-x-1/2 w-0.5 h-5 bg-white" />
            <div className="absolute left-1/2 bottom-0 -translate-x-1/2 w-0.5 h-5 bg-white" />
            <div className="absolute top-1/2 left-0 -translate-y-1/2 w-5 h-0.5 bg-white" />
            <div className="absolute top-1/2 right-0 -translate-y-1/2 w-5 h-0.5 bg-white" />
            <div className="absolute inset-0 rounded-full border border-[#00FF87]/60" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#00FF87]" />
          </div>
        </div>
      )}

      {/* Bottom instruction */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-center">
        <div className="inline-flex items-center gap-3 glass-panel rounded-sm px-5 py-3">
          <span className="w-2 h-2 rounded-full bg-[#00FF87] animate-pulse" />
          <span className="text-xs uppercase tracking-[0.25em] text-white/70">
            Click inside the goal to pick your corner
          </span>
        </div>
      </div>
    </div>
  );
}
