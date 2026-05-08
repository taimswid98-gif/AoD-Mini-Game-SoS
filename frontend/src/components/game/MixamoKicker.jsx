import { useEffect, useMemo, useRef } from "react";
import { useFBX } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Loads the Mixamo "Soccer Penalty Kick" rigged FBX. Uses a flat kit color
// because the Mixamo body UV layout does not match the Meshy-generated PBR
// textures (they were baked for a different mesh). Manual mixer for animation.
export function MixamoKicker({
  shooting,
  jerseyColor = "#1A3FA0", // PSG-ish blue inspired by the Meshy kit
  shortsColor = "#FFFFFF",
  skinColor = "#D9A77B",
  scale = 0.018,
  position = [0, 0, 1.6],
  facing = Math.PI,
  timeScale = 1.0,
}) {
  const fbx = useFBX("/models/kicker.fbx?v=2");

  const { mixer, action } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(fbx);
    fbx.position.y = -box.min.y;

    // Mixamo's Y-Bot has separate meshes for body parts. We tint by mesh name
    // when possible; otherwise we apply the jersey color.
    fbx.traverse((child) => {
      if (child.isMesh || child.isSkinnedMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.frustumCulled = false;
        const name = (child.name || "").toLowerCase();
        let color = jerseyColor;
        let roughness = 0.7;
        let metalness = 0.05;
        if (name.includes("alpha_surface") || name.includes("alpha_joints")) {
          // Mixamo Y-Bot body / skin
          color = jerseyColor;
        }
        // Heuristic for shorts (lower body) — Mixamo Y-Bot only has "alpha_surface"
        // for the whole body, so we keep one color. Designers can split later.
        child.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color(color),
          roughness,
          metalness,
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fbx, jerseyColor, shortsColor, skinColor]);

  useFrame((_, delta) => {
    if (mixer) mixer.update(delta);
  });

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

useFBX.preload("/models/kicker.fbx?v=2");
