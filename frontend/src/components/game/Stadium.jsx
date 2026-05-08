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

// Gradient night sky with stars
function SkyDome() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 512;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, c.height);
    g.addColorStop(0.0, "#000208"); // zenith
    g.addColorStop(0.4, "#040c1e");
    g.addColorStop(0.7, "#0c1b3a");
    g.addColorStop(0.9, "#1a2c54"); // horizon glow
    g.addColorStop(1.0, "#243f73");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  }, []);

  // Stars sprinkled across upper hemisphere
  const stars = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 220; i++) {
      const phi = Math.acos(1 - Math.random() * 0.95); // upper hemisphere bias
      const theta = Math.random() * Math.PI * 2;
      const r = 88;
      arr.push({
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.cos(phi),
        z: r * Math.sin(phi) * Math.sin(theta),
        size: 0.15 + Math.random() * 0.35,
        bright: 0.4 + Math.random() * 0.6,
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
      {stars.map((s, i) => (
        <mesh key={i} position={[s.x, s.y, s.z]}>
          <sphereGeometry args={[s.size, 6, 6]} />
          <meshBasicMaterial color={"#FFFFFF"} transparent opacity={s.bright} />
        </mesh>
      ))}
      {/* Subtle moon */}
      <mesh position={[35, 55, -60]}>
        <sphereGeometry args={[3, 24, 24]} />
        <meshBasicMaterial color={"#E8E5D8"} />
      </mesh>
      <pointLight position={[35, 55, -60]} color={"#bbcfff"} intensity={0.3} distance={120} />
    </group>
  );
}

// Four floodlight towers at the corners of the pitch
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
          {/* Mast */}
          <mesh position={[0, 11, 0]}>
            <cylinderGeometry args={[0.25, 0.4, 22, 8]} />
            <meshStandardMaterial color="#1a2030" roughness={0.7} />
          </mesh>
          {/* Light bank */}
          <mesh position={[0, 22, 0]}>
            <boxGeometry args={[3, 1.2, 0.6]} />
            <meshStandardMaterial color="#0a0e16" />
          </mesh>
          {/* Glowing bulbs */}
          {[-1, -0.4, 0.2, 0.8].map((fx, j) => (
            <mesh key={j} position={[fx, 22, 0.31]}>
              <boxGeometry args={[0.5, 0.9, 0.05]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive="#FFFFFF"
                emissiveIntensity={2.5}
              />
            </mesh>
          ))}
          {/* Cone of light */}
          <pointLight position={[0, 21, 0]} color={"#FFFAEC"} intensity={1.2} distance={60} />
        </group>
      ))}
    </group>
  );
}

// Upper bowl crown ring above the stands — taller back of stadium
function UpperBowl() {
  return (
    <group>
      {[
        { p: [0, 14, -32], s: [80, 8, 1] },
        { p: [0, 14, 32], s: [80, 8, 1] },
        { p: [-39, 14, 0], s: [1, 8, 64] },
        { p: [39, 14, 0], s: [1, 8, 64] },
      ].map((b, i) => (
        <mesh key={i} position={b.p}>
          <boxGeometry args={b.s} />
          <meshStandardMaterial color="#0a0e16" roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}

// Distant city skyline behind the stadium — small lit windows
function CitySkyline() {
  const buildings = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 22; i++) {
      const angle = -Math.PI / 2 + (i / 22) * Math.PI - Math.PI / 4;
      const r = 70 + Math.random() * 8;
      arr.push({
        x: Math.cos(angle) * r,
        z: Math.sin(angle) * r,
        h: 4 + Math.random() * 14,
        w: 3 + Math.random() * 4,
      });
    }
    return arr;
  }, []);
  return (
    <group>
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2 + 18, b.z]}>
          <mesh>
            <boxGeometry args={[b.w, b.h, b.w]} />
            <meshStandardMaterial color="#050a14" />
          </mesh>
          {/* Window pixels */}
          {Array.from({ length: 18 }).map((_, j) => (
            <mesh
              key={j}
              position={[
                (Math.random() - 0.5) * (b.w * 0.7),
                (Math.random() - 0.5) * (b.h * 0.7),
                b.w / 2 + 0.01,
              ]}
            >
              <boxGeometry args={[0.18, 0.18, 0.02]} />
              <meshBasicMaterial color={Math.random() > 0.5 ? "#FFD58A" : "#88CFFF"} />
            </mesh>
          ))}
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
        <meshStandardMaterial color="#1a2030" roughness={0.9} />
      </mesh>

      {/* Tiered seating with crowd */}
      <Crowd width={width} tiers={4} startY={2.0} />

      {/* Roof / canopy */}
      <mesh position={[0, 9, 1.5]}>
        <boxGeometry args={[width + 8, 0.4, depth + 4]} />
        <meshStandardMaterial color="#0a0e16" emissive="#000000" />
      </mesh>
      {/* Roof support beams */}
      {[-0.8, -0.4, 0, 0.4, 0.8].map((f, i) => (
        <mesh key={i} position={[f * (width / 2), 5.5, 1]}>
          <boxGeometry args={[0.2, 7.5, 0.2]} />
          <meshStandardMaterial color="#2a3140" />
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
      "#0a1020", // dark (empty seats)
      "#0a1020",
      "#1a1f2b",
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
            emissiveIntensity={p.color === "#0a1020" || p.color === "#1a1f2b" ? 0 : 0.25}
            roughness={0.85}
          />
        </mesh>
      ))}
    </group>
  );
}
