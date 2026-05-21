import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";

// 3D outfield kicker positioned slightly behind/right of the penalty spot.
// Animation timeline (when `shooting` flips true):
//  0.00 - 0.30s : run-up step toward the ball, kick leg drawn back
//  0.30 - 0.45s : kick — leg swings forward, body leans in
//  0.45 - 1.00s : follow-through, hold pose
// Returns to idle when `shooting` returns false.
export function Kicker({ shooting, jerseyColor = "#009C3B", shortsColor = "#FFD700", skinColor = "#C68863", visible = true }) {
  const group = useRef();
  const torso = useRef();
  const leftArm = useRef();
  const rightArm = useRef();
  const leftLeg = useRef();
  const rightLeg = useRef(); // kicking leg
  const t = useRef(0);

  useEffect(() => {
    if (shooting) t.current = 0;
  }, [shooting]);

  useFrame((state, delta) => {
    if (!group.current) return;

    if (shooting) {
      t.current = Math.min(1.2, t.current + delta);
    } else {
      // ease back to idle
      t.current = Math.max(0, t.current - delta * 2.5);
    }
    const time = t.current;

    // Idle sway
    const idleSway = Math.sin(state.clock.elapsedTime * 1.6) * 0.05;
    const idleBob = Math.sin(state.clock.elapsedTime * 3.2) * 0.03;

    // Run-up: 0 -> 0.3
    const runP = Math.min(1, time / 0.3);
    // Kick swing: 0.3 -> 0.45
    const kickP = Math.max(0, Math.min(1, (time - 0.3) / 0.15));
    // Follow-through hold: 0.45 -> 1.0
    const followP = Math.max(0, Math.min(1, (time - 0.45) / 0.55));

    // Move from start position to next-to-ball
    const startX = 2.4;
    const startZ = 2.4;
    const planted = { x: 0.85, z: 0.45 };
    const px = startX + (planted.x - startX) * runP;
    const pz = startZ + (planted.z - startZ) * runP;
    group.current.position.x = px + (shooting ? 0 : idleSway);
    group.current.position.z = pz;

    // Body lean during kick
    const lean = kickP * 0.35 - followP * 0.15;
    if (torso.current) {
      torso.current.rotation.x = lean;
      torso.current.position.y = idleBob * (1 - runP);
    }

    // Arms swing for balance
    if (leftArm.current) {
      leftArm.current.rotation.x = -0.15 - kickP * 1.0 + followP * 0.4;
    }
    if (rightArm.current) {
      rightArm.current.rotation.x = 0.15 + kickP * 0.8 - followP * 0.4;
    }

    // Plant leg (left): bend slightly during kick
    if (leftLeg.current) {
      leftLeg.current.rotation.x = -0.05 - kickP * 0.2;
    }
    // Kicking leg (right): draw back during run-up, then swing forward
    if (rightLeg.current) {
      const drawBack = runP * 0.9; // up to ~50deg back
      const swing = kickP * 2.0; // strong forward swing
      const settle = followP * 0.4; // ease back
      rightLeg.current.rotation.x = -drawBack + swing - settle;
    }
  });

  return (
    <group ref={group} position={[2.4, 1.05, 2.4]} rotation={[0, -Math.PI, 0]} scale={0.78} visible={visible}>
      <group ref={torso}>
        {/* Jersey */}
        <mesh castShadow position={[0, 0.15, 0]}>
          <capsuleGeometry args={[0.4, 0.95, 6, 12]} />
          <meshStandardMaterial color={jerseyColor} roughness={0.55} />
        </mesh>
        {/* Number panel back */}
        <mesh position={[0, 0.2, -0.4]}>
          <planeGeometry args={[0.4, 0.4]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        {/* Neck */}
        <mesh position={[0, 0.82, 0]}>
          <cylinderGeometry args={[0.12, 0.14, 0.16, 12]} />
          <meshStandardMaterial color={skinColor} />
        </mesh>
        {/* Head */}
        <mesh castShadow position={[0, 1.08, 0]}>
          <sphereGeometry args={[0.28, 18, 18]} />
          <meshStandardMaterial color={skinColor} roughness={0.6} />
        </mesh>
        {/* Hair */}
        <mesh position={[0, 1.22, -0.02]}>
          <sphereGeometry args={[0.29, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#1a1208" roughness={0.85} />
        </mesh>
      </group>

      {/* Left arm */}
      <group ref={leftArm} position={[-0.5, 0.55, 0]}>
        <mesh castShadow position={[0, -0.45, 0]}>
          <capsuleGeometry args={[0.12, 0.8, 6, 10]} />
          <meshStandardMaterial color={jerseyColor} />
        </mesh>
        <mesh position={[0, -0.95, 0]}>
          <sphereGeometry args={[0.13, 12, 12]} />
          <meshStandardMaterial color={skinColor} />
        </mesh>
      </group>

      {/* Right arm */}
      <group ref={rightArm} position={[0.5, 0.55, 0]}>
        <mesh castShadow position={[0, -0.45, 0]}>
          <capsuleGeometry args={[0.12, 0.8, 6, 10]} />
          <meshStandardMaterial color={jerseyColor} />
        </mesh>
        <mesh position={[0, -0.95, 0]}>
          <sphereGeometry args={[0.13, 12, 12]} />
          <meshStandardMaterial color={skinColor} />
        </mesh>
      </group>

      {/* Shorts */}
      <mesh position={[0, -0.45, 0]}>
        <cylinderGeometry args={[0.4, 0.34, 0.42, 16]} />
        <meshStandardMaterial color={shortsColor} roughness={0.7} />
      </mesh>

      {/* Plant leg (left) */}
      <group ref={leftLeg} position={[-0.18, -0.6, 0]}>
        <mesh castShadow position={[0, -0.55, 0]}>
          <capsuleGeometry args={[0.15, 0.9, 6, 10]} />
          <meshStandardMaterial color={skinColor} />
        </mesh>
        <mesh position={[0, -1.1, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.38, 12]} />
          <meshStandardMaterial color={jerseyColor} />
        </mesh>
        <mesh position={[0, -1.36, 0.06]}>
          <boxGeometry args={[0.22, 0.12, 0.45]} />
          <meshStandardMaterial color="#101418" />
        </mesh>
      </group>

      {/* Kicking leg (right) */}
      <group ref={rightLeg} position={[0.18, -0.6, 0]}>
        <mesh castShadow position={[0, -0.55, 0]}>
          <capsuleGeometry args={[0.15, 0.9, 6, 10]} />
          <meshStandardMaterial color={skinColor} />
        </mesh>
        <mesh position={[0, -1.1, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.38, 12]} />
          <meshStandardMaterial color={jerseyColor} />
        </mesh>
        <mesh position={[0, -1.36, 0.06]}>
          <boxGeometry args={[0.22, 0.12, 0.45]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#00FF87" emissiveIntensity={0.15} />
        </mesh>
      </group>
    </group>
  );
}
