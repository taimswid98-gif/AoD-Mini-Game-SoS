import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";

// Ball starts at penalty spot (0, 0.25, 0).
// When shot, animate to target over ~0.85s with arc + spin.
export function Ball({ shooting, target, onArrive, power }) {
  const ref = useRef();
  const t = useRef(0);
  const startPos = useRef({ x: 0, y: 0.25, z: 0 });
  const endPos = useRef({ x: 0, y: 0.25, z: -18 });

  useEffect(() => {
    if (shooting && target) {
      t.current = 0;
      startPos.current = { x: 0, y: 0.25, z: 0 };
      endPos.current = {
        x: target.x,
        y: Math.max(0.25, target.y),
        z: target.z,
      };
    }
    if (!shooting) {
      t.current = 0;
      if (ref.current) {
        ref.current.position.set(0, 0.25, 0);
        ref.current.rotation.set(0, 0, 0);
      }
    }
  }, [shooting, target]);

  useFrame((state, delta) => {
    if (!ref.current) return;
    if (!shooting) {
      ref.current.position.x = 0;
      ref.current.position.y = 0.25;
      ref.current.position.z = 0;
      return;
    }
    // Duration scales inversely with power
    const dur = 0.95 - (power || 0.5) * 0.35;
    t.current = Math.min(1, t.current + delta / dur);
    const p = t.current;
    const s = startPos.current;
    const e = endPos.current;
    const x = s.x + (e.x - s.x) * p;
    const z = s.z + (e.z - s.z) * p;
    // Arc
    const arc = Math.sin(p * Math.PI) * (0.6 + (power || 0.5) * 0.8);
    const y = s.y + (e.y - s.y) * p + arc;
    ref.current.position.set(x, y, z);
    ref.current.rotation.x -= delta * 14;
    ref.current.rotation.z -= delta * 10;

    if (p >= 1 && onArrive) {
      onArrive();
    }
  });

  return (
    <mesh ref={ref} castShadow position={[0, 0.25, 0]}>
      <sphereGeometry args={[0.25, 24, 24]} />
      <meshStandardMaterial color="#ffffff" roughness={0.35} metalness={0.05} />
    </mesh>
  );
}
