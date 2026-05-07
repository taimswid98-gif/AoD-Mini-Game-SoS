import { useEffect, useMemo, useRef } from "react";
import { useFBX } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Loads the Mixamo "Soccer Penalty Kick" rigged FBX. Manages an
// AnimationMixer manually for fine-grained control over the kick clip.
export function MixamoKicker({
  shooting,
  jerseyColor = "#009C3B",
  scale = 0.018,
  position = [1.0, 0, 1.4],
  facing = Math.PI,
  timeScale = 1.2,
}) {
  const fbx = useFBX("/models/kicker.fbx");

  // One-time setup: recolor + foot offset + create mixer/action
  const { mixer, action, duration } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(fbx);
    fbx.position.y = -box.min.y;
    fbx.traverse((child) => {
      if (child.isMesh || child.isSkinnedMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.frustumCulled = false;
        child.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color(jerseyColor),
          roughness: 0.6,
          metalness: 0.05,
        });
      }
    });

    const m = new THREE.AnimationMixer(fbx);
    const clip = fbx.animations?.[0];
    let act = null;
    let dur = 0;
    if (clip) {
      dur = clip.duration;
      act = m.clipAction(clip, fbx);
      act.setLoop(THREE.LoopOnce, 1);
      act.clampWhenFinished = true;
      act.play();
      act.time = 0;
      act.paused = true;
    }
    m.update(0);
    return { mixer: m, action: act, duration: dur };
  }, [fbx, jerseyColor]);

  // Manual mixer drive so it always ticks regardless of drei internals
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

  // Hint to silence unused-var lint
  void duration;

  return (
    <group position={position} rotation={[0, facing, 0]} scale={scale}>
      <primitive object={fbx} />
    </group>
  );
}

useFBX.preload("/models/kicker.fbx");
