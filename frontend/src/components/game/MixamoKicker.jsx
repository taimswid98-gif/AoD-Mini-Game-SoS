import { useEffect, useMemo, useRef } from "react";
import { useFBX, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Loads the Mixamo "Soccer Penalty Kick" rigged FBX with PBR textures.
// Positioned directly behind the ball so the baked run-up animation moves
// the kicker forward and the foot strikes the ball position [0, 0, 0].
export function MixamoKicker({
  shooting,
  scale = 0.018,
  position = [0, 0, 1.6],
  facing = Math.PI,
  timeScale = 1.0,
}) {
  const fbx = useFBX("/models/kicker.fbx");

  // Load all 5 PBR maps
  const [albedoMap, normalMap, roughnessMap, metalnessMap, emissionMap] = useTexture([
    "/models/textures/albedo.png",
    "/models/textures/normal.png",
    "/models/textures/roughness.png",
    "/models/textures/metallic.png",
    "/models/textures/emission.png",
  ]);

  // One-time setup: textures + foot offset + create mixer/action
  const { mixer, action } = useMemo(() => {
    // Configure texture color spaces. Color/emissive maps are sRGB; the rest
    // (normal/roughness/metalness) are linear.
    albedoMap.colorSpace = THREE.SRGBColorSpace;
    emissionMap.colorSpace = THREE.SRGBColorSpace;
    [albedoMap, normalMap, roughnessMap, metalnessMap, emissionMap].forEach((t) => {
      t.flipY = false; // FBX UVs are bottom-left origin
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      t.needsUpdate = true;
    });

    const box = new THREE.Box3().setFromObject(fbx);
    fbx.position.y = -box.min.y;

    fbx.traverse((child) => {
      if (child.isMesh || child.isSkinnedMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.frustumCulled = false;
        child.material = new THREE.MeshStandardMaterial({
          map: albedoMap,
          normalMap: normalMap,
          roughnessMap: roughnessMap,
          metalnessMap: metalnessMap,
          emissiveMap: emissionMap,
          emissive: new THREE.Color("#ffffff"),
          emissiveIntensity: 0.4,
          roughness: 1.0, // multiplied with roughnessMap
          metalness: 1.0, // multiplied with metalnessMap
        });
      }
    });

    const m = new THREE.AnimationMixer(fbx);
    const clip = fbx.animations?.[0];
    let act = null;
    if (clip) {
      act = m.clipAction(clip, fbx);
      act.setLoop(THREE.LoopOnce, 1);
      act.clampWhenFinished = true;
      act.play();
      act.time = 0;
      act.paused = true;
    }
    m.update(0);
    return { mixer: m, action: act };
  }, [fbx, albedoMap, normalMap, roughnessMap, metalnessMap, emissionMap]);

  // Manual mixer drive
  useFrame((_, delta) => {
    if (mixer) mixer.update(delta);
  });

  // Trigger / reset on shooting changes
  const wasShooting = useRef(false);
  useEffect(() => {
    if (!action) return;
    if (shooting && !wasShooting.current) {
      action.reset();
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.timeScale = timeScale;
      action.paused = false;
      action.enabled = true;
      action.setEffectiveWeight(1);
      action.play();
    } else if (!shooting && wasShooting.current) {
      action.stop();
      action.reset();
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.paused = true;
      action.time = 0;
      action.enabled = true;
      action.setEffectiveWeight(1);
      action.play();
      action.paused = true;
      mixer?.update(0);
    }
    wasShooting.current = shooting;
  }, [shooting, action, mixer, timeScale]);

  return (
    <group position={position} rotation={[0, facing, 0]} scale={scale}>
      <primitive object={fbx} />
    </group>
  );
}

useFBX.preload("/models/kicker.fbx");
useTexture.preload("/models/textures/albedo.png");
useTexture.preload("/models/textures/normal.png");
useTexture.preload("/models/textures/roughness.png");
useTexture.preload("/models/textures/metallic.png");
useTexture.preload("/models/textures/emission.png");
