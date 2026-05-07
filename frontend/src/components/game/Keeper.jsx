import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { GOAL } from "./Goal";

// Realistic-style goalkeeper. Reads the dive direction and animates a full body
// crouch -> dive with leg/arm spread.
export function Keeper({ keeperDir, diving, jerseyColor = "#FFD700", shortsColor = "#0a0a0a", skinColor = "#D9A77B" }) {
  const group = useRef();
  const torso = useRef();
  const leftArm = useRef();
  const rightArm = useRef();
  const leftLeg = useRef();
  const rightLeg = useRef();
  const progress = useRef(0);
  const dir = useRef(keeperDir);

  useEffect(() => {
    if (diving) {
      progress.current = 0;
      dir.current = keeperDir;
    }
  }, [diving, keeperDir]);

  useFrame((state, delta) => {
    if (!group.current) return;

    if (diving) {
      progress.current = Math.min(1, progress.current + delta * 2.4);
    } else {
      progress.current = Math.max(0, progress.current - delta * 2.0);
    }
    const p = progress.current;

    let targetX = 0;
    let targetY = 0;
    let bodyRotZ = 0;
    let armSpread = 0;
    let legSpread = 0;

    if (dir.current === "LEFT") {
      targetX = -4.8;
      targetY = -0.4;
      bodyRotZ = Math.PI / 2.2;
      armSpread = 1.1;
      legSpread = 0.9;
    } else if (dir.current === "RIGHT") {
      targetX = 4.8;
      targetY = -0.4;
      bodyRotZ = -Math.PI / 2.2;
      armSpread = 1.1;
      legSpread = 0.9;
    } else if (dir.current === "CENTER") {
      targetY = 1.4;
      armSpread = 1.4;
      legSpread = -0.2;
    }

    group.current.position.x = targetX * p;
    group.current.position.y = 1.15 + targetY * p;
    group.current.rotation.z = bodyRotZ * p;

    // ready stance sway when not diving
    if (!diving && p < 0.05) {
      group.current.position.x = Math.sin(state.clock.elapsedTime * 1.4) * 0.25;
      const bob = Math.sin(state.clock.elapsedTime * 2.6) * 0.04;
      if (torso.current) torso.current.position.y = bob;
    }

    // Limb anim
    if (leftArm.current) leftArm.current.rotation.z = 0.4 + armSpread * p;
    if (rightArm.current) rightArm.current.rotation.z = -0.4 - armSpread * p;
    if (leftLeg.current) leftLeg.current.rotation.z = 0.05 + legSpread * p;
    if (rightLeg.current) rightLeg.current.rotation.z = -0.05 - legSpread * p;
  });

  return (
    <group ref={group} position={[0, 1.15, GOAL.z + 0.3]}>
      <group ref={torso}>
        {/* Jersey (torso) */}
        <mesh castShadow position={[0, 0.15, 0]}>
          <capsuleGeometry args={[0.42, 1.0, 6, 12]} />
          <meshStandardMaterial color={jerseyColor} roughness={0.55} />
        </mesh>
        {/* Number panel */}
        <mesh position={[0, 0.2, 0.42]}>
          <planeGeometry args={[0.4, 0.4]} />
          <meshStandardMaterial color="#0a0a0a" />
        </mesh>
        {/* Neck */}
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.13, 0.15, 0.18, 12]} />
          <meshStandardMaterial color={skinColor} />
        </mesh>
        {/* Head */}
        <mesh castShadow position={[0, 1.12, 0]}>
          <sphereGeometry args={[0.3, 18, 18]} />
          <meshStandardMaterial color={skinColor} roughness={0.6} />
        </mesh>
        {/* Hair cap */}
        <mesh position={[0, 1.28, -0.04]}>
          <sphereGeometry args={[0.31, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#1a1208" roughness={0.8} />
        </mesh>
      </group>

      {/* Arms (anchored at shoulders) */}
      <group ref={leftArm} position={[-0.55, 0.55, 0]}>
        <mesh castShadow position={[-0.35, -0.4, 0]} rotation={[0, 0, 0]}>
          <capsuleGeometry args={[0.13, 0.85, 6, 10]} />
          <meshStandardMaterial color={jerseyColor} />
        </mesh>
        {/* Glove */}
        <mesh position={[-0.7, -0.85, 0]}>
          <sphereGeometry args={[0.22, 14, 14]} />
          <meshStandardMaterial color="#00FF87" emissive="#00FF87" emissiveIntensity={0.25} roughness={0.4} />
        </mesh>
      </group>
      <group ref={rightArm} position={[0.55, 0.55, 0]}>
        <mesh castShadow position={[0.35, -0.4, 0]} rotation={[0, 0, 0]}>
          <capsuleGeometry args={[0.13, 0.85, 6, 10]} />
          <meshStandardMaterial color={jerseyColor} />
        </mesh>
        <mesh position={[0.7, -0.85, 0]}>
          <sphereGeometry args={[0.22, 14, 14]} />
          <meshStandardMaterial color="#00FF87" emissive="#00FF87" emissiveIntensity={0.25} roughness={0.4} />
        </mesh>
      </group>

      {/* Shorts */}
      <mesh position={[0, -0.45, 0]}>
        <cylinderGeometry args={[0.42, 0.36, 0.45, 16]} />
        <meshStandardMaterial color={shortsColor} roughness={0.7} />
      </mesh>

      {/* Legs */}
      <group ref={leftLeg} position={[-0.2, -0.6, 0]}>
        <mesh castShadow position={[-0.05, -0.55, 0]}>
          <capsuleGeometry args={[0.16, 0.95, 6, 10]} />
          <meshStandardMaterial color={skinColor} />
        </mesh>
        <mesh position={[-0.1, -1.15, 0]}>
          <cylinderGeometry args={[0.17, 0.17, 0.4, 12]} />
          <meshStandardMaterial color="#101418" />
        </mesh>
        <mesh position={[-0.1, -1.42, 0.05]}>
          <boxGeometry args={[0.22, 0.12, 0.45]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      </group>
      <group ref={rightLeg} position={[0.2, -0.6, 0]}>
        <mesh castShadow position={[0.05, -0.55, 0]}>
          <capsuleGeometry args={[0.16, 0.95, 6, 10]} />
          <meshStandardMaterial color={skinColor} />
        </mesh>
        <mesh position={[0.1, -1.15, 0]}>
          <cylinderGeometry args={[0.17, 0.17, 0.4, 12]} />
          <meshStandardMaterial color="#101418" />
        </mesh>
        <mesh position={[0.1, -1.42, 0.05]}>
          <boxGeometry args={[0.22, 0.12, 0.45]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      </group>
    </group>
  );
}
