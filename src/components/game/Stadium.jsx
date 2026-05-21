import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Pitch + crowd ring + ad boards behind the goal.
export function Stadium() {
  const grassColor = useMemo(() => new THREE.Color("#0a5a2a"), []);

  return (
    <group>
      {/* Pitch */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[100, 140]} />
        <meshStandardMaterial color={grassColor} roughness={0.95} />
      </mesh>

      {/* Alternating stripes */}
      {Array.from({ length: 14 }).map((_, i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.01, -60 + i * 10]}
          receiveShadow
        >
          <planeGeometry args={[100, 5]} />
          <meshStandardMaterial color={i % 2 === 0 ? "#0e6b33" : "#094f27"} roughness={0.95} />
        </mesh>
      ))}

      {/* Penalty box lines */}
      <PenaltyBoxLines />

      {/* Penalty spot */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[0.2, 32]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} />
      </mesh>

      {/* LED ad boards behind goal */}
      <AdBoards />

      {/* Stadium stands - back */}
      <Stand position={[0, 0, -28]} width={70} depth={3} angle={0} />
      {/* Stadium stands - front */}
      <Stand position={[0, 0, 28]} width={70} depth={3} angle={Math.PI} />
      {/* Stadium stands - left */}
      <Stand position={[-35, 0, 0]} width={56} depth={3} angle={Math.PI / 2} />
      {/* Stadium stands - right */}
      <Stand position={[35, 0, 0]} width={56} depth={3} angle={-Math.PI / 2} />

      {/* Sky + atmosphere + outer stadium architecture */}
      <SkyDome />
      <FloodlightTowers />
      <UpperBowl />
      <CitySkyline />
    </group>
  );
}

// Bright morning sky with soft clouds — replaces the night dome.
function SkyDome() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 512;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, c.height);
    g.addColorStop(0.0, "#5BA8E8"); // zenith — clear blue
    g.addColorStop(0.45, "#7CC0F0");
    g.addColorStop(0.75, "#B8DDF4");
    g.addColorStop(0.92, "#E6F1F9"); // hazy horizon
    g.addColorStop(1.0, "#FBE7C9"); // warm sun glow
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  }, []);

  // Cloud sprites scattered across the upper hemisphere
  const clouds = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 18; i++) {
      const phi = 0.4 + Math.random() * 0.6; // mostly upper portion
      const theta = Math.random() * Math.PI * 2;
      const r = 80;
      arr.push({
        x: r * Math.sin(phi) * Math.cos(theta),
        y: 30 + Math.random() * 25,
        z: r * Math.sin(phi) * Math.sin(theta),
        sx: 8 + Math.random() * 14,
        sy: 2.5 + Math.random() * 2.5,
        opacity: 0.55 + Math.random() * 0.3,
      });
    }
    return arr;
  }, []);

  return (
    <group>
      <mesh>
        <sphereGeometry args={[90, 48, 32]} />
        <meshBasicMaterial map={tex} side={THREE.BackSide} />
      </mesh>
      {/* Sun */}
      <mesh position={[28, 48, -55]}>
        <sphereGeometry args={[3.5, 24, 24]} />
        <meshBasicMaterial color={"#FFF6CC"} />
      </mesh>
      <pointLight position={[28, 48, -55]} color={"#FFF1C0"} intensity={0.6} distance={140} />
      {/* Clouds */}
      {clouds.map((c, i) => (
        <mesh key={i} position={[c.x, c.y, c.z]} rotation={[0, 0, 0]}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshBasicMaterial color={"#FFFFFF"} transparent opacity={c.opacity} />
          <group scale={[c.sx, c.sy, c.sx]} />
        </mesh>
      ))}
      {clouds.map((c, i) => (
        <mesh key={"cloud-disc-" + i} position={[c.x, c.y, c.z]}>
          <sphereGeometry args={[c.sx * 0.5, 16, 10]} />
          <meshBasicMaterial color={"#FFFFFF"} transparent opacity={c.opacity * 0.6} />
        </mesh>
      ))}
    </group>
  );
}

// Removed at daytime — kept towers as architecture, lights off.
function FloodlightTowers() {
  const towers = [
    [-38, 0, -35],
    [38, 0, -35],
    [-38, 0, 35],
    [38, 0, 35],
  ];
  return (
    <group>
      {towers.map((p, i) => (
        <group key={i} position={p}>
          <mesh position={[0, 11, 0]}>
            <cylinderGeometry args={[0.25, 0.4, 22, 8]} />
            <meshStandardMaterial color="#9aa3b1" roughness={0.7} />
          </mesh>
          <mesh position={[0, 22, 0]}>
            <boxGeometry args={[3, 1.2, 0.6]} />
            <meshStandardMaterial color="#3a4150" />
          </mesh>
          {[-1, -0.4, 0.2, 0.8].map((fx, j) => (
            <mesh key={j} position={[fx, 22, 0.31]}>
              <boxGeometry args={[0.5, 0.9, 0.05]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.2} metalness={0.3} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

// Upper bowl crown ring — light concrete in daytime. Thin ring so the morning
// sky stays visible behind the back stand.
function UpperBowl() {
  return (
    <group>
      {[
        { p: [0, 11.5, -32], s: [80, 2.4, 0.6] },
        { p: [0, 11.5, 32], s: [80, 2.4, 0.6] },
        { p: [-39, 11.5, 0], s: [0.6, 2.4, 64] },
        { p: [39, 11.5, 0], s: [0.6, 2.4, 64] },
      ].map((b, i) => (
        <mesh key={i} position={b.p}>
          <boxGeometry args={b.s} />
          <meshStandardMaterial color="#dde2ea" roughness={0.85} />
        </mesh>
      ))}
      {/* Slim corporate-box strip (windows) under the ring */}
      {[
        { p: [0, 10, -31.7], s: [78, 1.4, 0.1] },
        { p: [0, 10, 31.7], s: [78, 1.4, 0.1] },
        { p: [-38.7, 10, 0], s: [0.1, 1.4, 62] },
        { p: [38.7, 10, 0], s: [0.1, 1.4, 62] },
      ].map((b, i) => (
        <mesh key={"win" + i} position={b.p}>
          <boxGeometry args={b.s} />
          <meshStandardMaterial
            color="#5e7689"
            metalness={0.6}
            roughness={0.25}
            emissive="#cfe7f6"
            emissiveIntensity={0.15}
          />
        </mesh>
      ))}
    </group>
  );
}

// Daytime city skyline — small/medium buildings far away so they read as
// distant skyline, not a wall. Buildings sit just behind/above the bowl ring.
function CitySkyline() {
  const buildings = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 36; i++) {
      const angle = -Math.PI / 2 + (i / 36) * Math.PI - Math.PI / 4;
      const r = 95 + Math.random() * 12;
      arr.push({
        x: Math.cos(angle) * r,
        z: Math.sin(angle) * r,
        h: 4 + Math.random() * 12,
        w: 2.6 + Math.random() * 3.2,
        tone: Math.random() > 0.5 ? "#aab2bf" : "#9099a6",
      });
    }
    return arr;
  }, []);
  return (
    <group>
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2 + 14, b.z]}>
          <mesh>
            <boxGeometry args={[b.w, b.h, b.w]} />
            <meshStandardMaterial color={b.tone} roughness={0.8} />
          </mesh>
          {/* Window grid */}
          {Array.from({ length: 10 }).map((_, j) => (
            <mesh
              key={j}
              position={[
                (Math.random() - 0.5) * (b.w * 0.7),
                (Math.random() - 0.5) * (b.h * 0.7),
                b.w / 2 + 0.01,
              ]}
            >
              <boxGeometry args={[0.16, 0.16, 0.02]} />
              <meshBasicMaterial color={"#5B6573"} />
            </mesh>
          ))}
        </group>
      ))}
      {/* A couple of taller landmark buildings to anchor the skyline */}
      {[
        [-32, 0, -88],
        [24, 0, -92],
        [-12, 0, -96],
      ].map((p, i) => (
        <group key={"land" + i} position={[p[0], 22, p[2]]}>
          <mesh>
            <boxGeometry args={[4.5, 28, 4.5]} />
            <meshStandardMaterial color={"#b6bdc8"} roughness={0.7} />
          </mesh>
          <mesh position={[0, 15, 0]}>
            <coneGeometry args={[1.0, 4, 6]} />
            <meshStandardMaterial color={"#7d8693"} />
          </mesh>
        </group>
      ))}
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

// LED ad-boards behind the goal — animated colors cycling through brand panels.
function AdBoards() {
  const SPONSORS = [
    { text: "EMERGENT", bg: "#00FF87", fg: "#020406" },
    { text: "PENALTY.PRO", bg: "#FF0B46", fg: "#FFFFFF" },
    { text: "STADIUM 26", bg: "#FFD700", fg: "#020406" },
    { text: "VOLT FC", bg: "#1A3FA0", fg: "#FFFFFF" },
    { text: "EMERGENT", bg: "#00D9FF", fg: "#020406" },
    { text: "MATCHDAY", bg: "#FFFFFF", fg: "#020406" },
  ];
  // Position the boards in 2 rows behind goal — front (closer) and back (farther up)
  const BOARD_W = 5.5;
  const BOARD_H = 0.85;
  const GAP = 0.1;
  const totalW = SPONSORS.length * (BOARD_W + GAP) - GAP;

  // Subtle scroll cycle for the sponsor colors
  const groupRef = useRef();
  const startTime = useRef(performance.now() / 1000);
  useFrame(() => {
    if (!groupRef.current) return;
    const t = performance.now() / 1000 - startTime.current;
    groupRef.current.userData.t = t;
  });

  return (
    <group ref={groupRef}>
      {/* Front row — pitch-side ad boards */}
      <group position={[-totalW / 2, 0.55, -22]}>
        {SPONSORS.map((s, i) => (
          <AdBoard
            key={`f${i}`}
            position={[i * (BOARD_W + GAP) + BOARD_W / 2, 0, 0]}
            width={BOARD_W}
            height={BOARD_H}
            text={s.text}
            bg={s.bg}
            fg={s.fg}
            phase={i}
          />
        ))}
      </group>
      {/* Back row — perimeter boards (slightly higher and wider) */}
      <group position={[-totalW / 2 - 1, 1.6, -25]}>
        {SPONSORS.slice().reverse().map((s, i) => (
          <AdBoard
            key={`b${i}`}
            position={[i * (BOARD_W + GAP) + BOARD_W / 2, 0, 0]}
            width={BOARD_W}
            height={BOARD_H}
            text={s.text}
            bg={s.bg}
            fg={s.fg}
            phase={i + 2}
            dim={0.7}
          />
        ))}
      </group>
    </group>
  );
}

function AdBoard({ position, width, height, text, bg, fg, phase = 0, dim = 1.0 }) {
  const matRef = useRef();
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 160;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
    // Subtle horizontal scan lines for LED feel
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    for (let y = 0; y < c.height; y += 4) ctx.fillRect(0, y, c.width, 1);
    // Sponsor text
    ctx.fillStyle = fg;
    ctx.font = "bold 110px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, c.width / 2, c.height / 2 + 4);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  }, [text, bg, fg]);

  useFrame((state) => {
    if (!matRef.current) return;
    const flicker = 0.85 + Math.sin(state.clock.elapsedTime * 4 + phase) * 0.15;
    matRef.current.emissiveIntensity = 1.1 * flicker * dim;
  });

  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[width, height, 0.15]} />
        <meshStandardMaterial
          ref={matRef}
          map={tex}
          emissiveMap={tex}
          emissive={new THREE.Color("#ffffff")}
          emissiveIntensity={1.1 * dim}
          roughness={0.4}
          metalness={0.1}
        />
      </mesh>
    </group>
  );
}

// Stadium stand — tiered seating with crowd "pixels" and a roof.
function Stand({ position, width, depth, angle }) {
  return (
    <group position={position} rotation={[0, angle, 0]}>
      {/* Concrete base */}
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[width + 6, 2, depth]} />
        <meshStandardMaterial color="#a8b0bd" roughness={0.9} />
      </mesh>

      {/* Tiered seating with crowd */}
      <Crowd width={width} tiers={4} startY={2.0} />

      {/* Roof / canopy */}
      <mesh position={[0, 9, 1.5]}>
        <boxGeometry args={[width + 8, 0.4, depth + 4]} />
        <meshStandardMaterial color="#dde2ea" roughness={0.6} />
      </mesh>
      {/* Roof support beams */}
      {[-0.8, -0.4, 0, 0.4, 0.8].map((f, i) => (
        <mesh key={i} position={[f * (width / 2), 5.5, 1]}>
          <boxGeometry args={[0.2, 7.5, 0.2]} />
          <meshStandardMaterial color="#7c8696" />
        </mesh>
      ))}
    </group>
  );
}

// Dense crowd pixels with varied colors and subtle "wave" animation.
function Crowd({ width, tiers, startY }) {
  const pixels = useMemo(() => {
    const arr = [];
    const colors = [
      "#FFD700", // home gold
      "#1A3FA0", // home blue
      "#FF0B46", // away red
      "#FFFFFF", // white
      "#00FF87", // volt
      "#7c8696", // empty grey seat
      "#a3aab6",
      "#5a6372",
    ];
    const TIER_HEIGHT = 1.4;
    const PIXEL_W = 0.22;
    const PIXELS_PER_ROW = Math.floor(width / 0.3);
    const ROWS_PER_TIER = 5;
    for (let t = 0; t < tiers; t++) {
      for (let r = 0; r < ROWS_PER_TIER; r++) {
        for (let p = 0; p < PIXELS_PER_ROW; p++) {
          const x = -width / 2 + (p / PIXELS_PER_ROW) * width + (Math.random() - 0.5) * 0.15;
          const y = startY + t * TIER_HEIGHT + r * 0.25 + Math.random() * 0.05;
          const z = 1.5 - t * 0.6 - r * 0.12;
          arr.push({
            x,
            y,
            z,
            color: colors[Math.floor(Math.random() * colors.length)],
            phase: Math.random() * Math.PI * 2,
            size: PIXEL_W * (0.85 + Math.random() * 0.3),
          });
        }
      }
    }
    return arr;
  }, [width, tiers, startY]);

  const groupRef = useRef();
  useFrame((state) => {
    // Mexican wave: sweep a vertical motion across x over time
    if (!groupRef.current) return;
    const time = state.clock.elapsedTime;
    groupRef.current.children.forEach((child, idx) => {
      const p = pixels[idx];
      if (!p) return;
      // Subtle vertical bob driven by phase + a wave offset
      const wave = Math.sin(time * 1.2 + p.x * 0.15 + p.phase) * 0.08;
      child.position.y = p.y + wave;
    });
  });

  return (
    <group ref={groupRef}>
      {pixels.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, p.z]} castShadow>
          <boxGeometry args={[p.size, p.size * 1.4, p.size * 0.6]} />
          <meshStandardMaterial
            color={p.color}
            emissive={p.color}
            emissiveIntensity={0}
            roughness={0.85}
          />
        </mesh>
      ))}
    </group>
  );
}
