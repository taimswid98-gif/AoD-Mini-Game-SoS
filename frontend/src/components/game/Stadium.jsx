import { useMemo } from "react";
import * as THREE from "three";

// Pitch, crowd ring, night ambience
export function Stadium() {
  const grassColor = useMemo(() => new THREE.Color("#0a5a2a"), []);

  return (
    <group>
      {/* Pitch */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[80, 120]} />
        <meshStandardMaterial color={grassColor} roughness={0.95} />
      </mesh>

      {/* Alternating stripes */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.01, -50 + i * 10]}
          receiveShadow
        >
          <planeGeometry args={[80, 5]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? "#0e6b33" : "#094f27"}
            roughness={0.95}
          />
        </mesh>
      ))}

      {/* Penalty box lines */}
      <PenaltyBoxLines />

      {/* Penalty spot */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[0.2, 32]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} />
      </mesh>

      {/* Crowd ring (dark low-poly) */}
      <mesh position={[0, 6, -40]}>
        <boxGeometry args={[90, 14, 2]} />
        <meshStandardMaterial color="#02060c" />
      </mesh>
      <mesh position={[0, 6, 40]}>
        <boxGeometry args={[90, 14, 2]} />
        <meshStandardMaterial color="#02060c" />
      </mesh>
      <mesh position={[-42, 6, 0]}>
        <boxGeometry args={[2, 14, 90]} />
        <meshStandardMaterial color="#02060c" />
      </mesh>
      <mesh position={[42, 6, 0]}>
        <boxGeometry args={[2, 14, 90]} />
        <meshStandardMaterial color="#02060c" />
      </mesh>

      {/* Floodlight "pixels" on crowd */}
      <Crowd />

      {/* Sky dome */}
      <mesh>
        <sphereGeometry args={[80, 32, 32]} />
        <meshBasicMaterial color="#020610" side={THREE.BackSide} />
      </mesh>
    </group>
  );
}

function PenaltyBoxLines() {
  const t = 0.15;
  const lineProps = { color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 0.3 };
  return (
    <group>
      <mesh position={[0, 0.02, -18]}>
        <boxGeometry args={[40, 0.01, t]} />
        <meshStandardMaterial {...lineProps} />
      </mesh>
      <mesh position={[-20, 0.02, -9]}>
        <boxGeometry args={[t, 0.01, 18]} />
        <meshStandardMaterial {...lineProps} />
      </mesh>
      <mesh position={[20, 0.02, -9]}>
        <boxGeometry args={[t, 0.01, 18]} />
        <meshStandardMaterial {...lineProps} />
      </mesh>
      <mesh position={[0, 0.02, -12]}>
        <boxGeometry args={[20, 0.01, t]} />
        <meshStandardMaterial {...lineProps} />
      </mesh>
      <mesh position={[-10, 0.02, -15]}>
        <boxGeometry args={[t, 0.01, 6]} />
        <meshStandardMaterial {...lineProps} />
      </mesh>
      <mesh position={[10, 0.02, -15]}>
        <boxGeometry args={[t, 0.01, 6]} />
        <meshStandardMaterial {...lineProps} />
      </mesh>
    </group>
  );
}

function Crowd() {
  const pixels = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 200; i++) {
      arr.push({
        x: (Math.random() - 0.5) * 85,
        y: 3 + Math.random() * 10,
        z: Math.random() > 0.5 ? -40.5 : 40.5,
        color: Math.random() > 0.9 ? "#00FF87" : Math.random() > 0.9 ? "#FF0B46" : "#1a1f2b",
      });
    }
    return arr;
  }, []);
  return (
    <group>
      {pixels.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, p.z]}>
          <boxGeometry args={[0.4, 0.4, 0.2]} />
          <meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={p.color === "#1a1f2b" ? 0 : 0.6} />
        </mesh>
      ))}
    </group>
  );
}
