// Goal dimensions (scaled for readability): width 14, height 5, depth 3
export const GOAL = { width: 14, height: 5, depth: 3, z: -18 };

export function Goal() {
  const postR = 0.15;
  const halfW = GOAL.width / 2;
  const h = GOAL.height;
  const z = GOAL.z;
  const postProps = { color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 0.1, roughness: 0.4 };
  const netProps = { color: "#ffffff", transparent: true, opacity: 0.18, wireframe: true };

  return (
    <group>
      <mesh position={[-halfW, h / 2, z]} castShadow>
        <cylinderGeometry args={[postR, postR, h, 16]} />
        <meshStandardMaterial {...postProps} />
      </mesh>
      <mesh position={[halfW, h / 2, z]} castShadow>
        <cylinderGeometry args={[postR, postR, h, 16]} />
        <meshStandardMaterial {...postProps} />
      </mesh>
      <mesh position={[0, h, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[postR, postR, GOAL.width + 0.1, 16]} />
        <meshStandardMaterial {...postProps} />
      </mesh>
      <mesh position={[0, h / 2, z - GOAL.depth]}>
        <planeGeometry args={[GOAL.width, h, 14, 5]} />
        <meshStandardMaterial {...netProps} />
      </mesh>
      <mesh position={[0, h, z - GOAL.depth / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[GOAL.width, GOAL.depth, 14, 3]} />
        <meshStandardMaterial {...netProps} />
      </mesh>
      <mesh position={[-halfW, h / 2, z - GOAL.depth / 2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[GOAL.depth, h, 3, 5]} />
        <meshStandardMaterial {...netProps} />
      </mesh>
      <mesh position={[halfW, h / 2, z - GOAL.depth / 2]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[GOAL.depth, h, 3, 5]} />
        <meshStandardMaterial {...netProps} />
      </mesh>
    </group>
  );
}
