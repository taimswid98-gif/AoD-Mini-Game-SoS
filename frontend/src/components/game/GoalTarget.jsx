import { useState } from "react";
import { GOAL } from "./Goal";

// 3D click surface that sits on the goal plane.
// Click → onAim(normX, normY)  with normX in ~[-1.15..1.15], normY in [0..1.15]
// Renders a soft glowing 3x3 grid + corner ticks so the player can read the
// target zones inside the actual 3D goal.
export function GoalTarget({ active, onAim }) {
  const [hover, setHover] = useState(null);
  if (!active) return null;

  const halfW = GOAL.width / 2;
  const handleClick = (e) => {
    e.stopPropagation();
    const x = e.point.x;
    const y = e.point.y;
    const normX = (x / halfW) * 1.05;
    const normY = y / GOAL.height;
    onAim(normX, normY);
  };

  const handleMove = (e) => {
    e.stopPropagation();
    setHover([e.point.x, e.point.y]);
  };

  // Grid lines (slightly in front of the goal mouth so they show against the net)
  const gridZ = GOAL.z + 0.35;
  const lineColor = "#00FF87";

  return (
    <group>
      {/* Click plane (slightly larger than goal so wide shots register) */}
      <mesh
        position={[0, GOAL.height / 2, GOAL.z + 0.45]}
        onClick={handleClick}
        onPointerMove={handleMove}
        onPointerLeave={() => setHover(null)}
      >
        <planeGeometry args={[GOAL.width + 3, GOAL.height + 1.5]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Goal frame outline (glow) */}
      {[
        [0, GOAL.height, gridZ, GOAL.width, 0.18], // top
        [0, 0, gridZ, GOAL.width, 0.18], // bottom
        [-halfW, GOAL.height / 2, gridZ, 0.18, GOAL.height], // left
        [halfW, GOAL.height / 2, gridZ, 0.18, GOAL.height], // right
      ].map(([x, y, z, w, h], i) => (
        <mesh key={`f${i}`} position={[x, y, z]}>
          <boxGeometry args={[w, h, 0.05]} />
          <meshBasicMaterial color={lineColor} transparent opacity={0.85} />
        </mesh>
      ))}

      {/* 3x3 grid */}
      {[1, 2].map((i) => (
        <mesh key={`h${i}`} position={[0, (GOAL.height / 3) * i, gridZ]}>
          <boxGeometry args={[GOAL.width, 0.1, 0.04]} />
          <meshBasicMaterial color={lineColor} transparent opacity={0.55} />
        </mesh>
      ))}
      {[-1, 1].map((i) => (
        <mesh key={`v${i}`} position={[i * (GOAL.width / 6), GOAL.height / 2, gridZ]}>
          <boxGeometry args={[0.1, GOAL.height, 0.04]} />
          <meshBasicMaterial color={lineColor} transparent opacity={0.55} />
        </mesh>
      ))}

      {/* Hover reticle in 3D */}
      {hover && (
        <group position={[hover[0], hover[1], gridZ + 0.1]}>
          <mesh>
            <ringGeometry args={[0.18, 0.24, 24]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.95} />
          </mesh>
          <mesh>
            <ringGeometry args={[0.45, 0.5, 24]} />
            <meshBasicMaterial color={lineColor} transparent opacity={0.85} />
          </mesh>
          {/* crosshair */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[1.2, 0.025, 0.02]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.8} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.025, 1.2, 0.02]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.8} />
          </mesh>
        </group>
      )}
    </group>
  );
}
