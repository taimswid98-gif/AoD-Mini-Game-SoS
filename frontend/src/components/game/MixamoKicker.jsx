import { useEffect, useMemo, useRef } from "react";
import { useFBX, useAnimations } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";

// Loads the Mixamo "Soccer Penalty Kick" rigged FBX. Plays the animation
// when `shooting` flips true; otherwise holds the first frame as a ready
// stance. Auto-centers the model so its feet sit on the pitch at y=0.
export function MixamoKicker({
  shooting,
  jerseyColor = "#009C3B",
  scale = 0.012,
  position = [1.4, 0, 1.6],
  facing = Math.PI,
}) {
  const fbx = useFBX("/models/kicker.fbx");

  const cloned = useMemo(() => {
    // SkeletonUtils.clone preserves SkinnedMesh + skeleton bone references.
    const obj = cloneSkeleton(fbx);
    obj.animations = fbx.animations;

    const box = new THREE.Box3().setFromObject(obj);
    const size = new THREE.Vector3();
    box.getSize(size);

    obj.position.y = -box.min.y; // feet to y=0 in local space

    obj.traverse((child) => {
      if (child.isMesh || child.isSkinnedMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.frustumCulled = false;
        const m = new THREE.MeshStandardMaterial({
          color: new THREE.Color(jerseyColor),
          roughness: 0.6,
          metalness: 0.05,
        });
        child.material = m;
      }
    });

    // eslint-disable-next-line no-console
    console.log(
      "[MixamoKicker] loaded — size:",
      size.x.toFixed(1),
      size.y.toFixed(1),
      size.z.toFixed(1),
      "anims:",
      obj.animations?.map((a) => a.name)
    );

    return obj;
  }, [fbx, jerseyColor]);

  const group = useRef();
  const { actions, mixer } = useAnimations(cloned.animations, group);

  const action = useMemo(() => {
    if (!actions) return null;
    const names = Object.keys(actions);
    if (!names.length) return null;
    return actions[names[0]];
  }, [actions]);

  useEffect(() => {
    if (!action) return;
    action.reset();
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
    action.paused = true;
  }, [action]);

  useEffect(() => {
    if (!action) return;
    if (shooting) {
      action.reset();
      action.timeScale = 1.05;
      action.paused = false;
      action.play();
    } else {
      action.reset();
      action.paused = true;
      if (mixer) mixer.update(0);
    }
  }, [shooting, action, mixer]);

  return (
    <group ref={group} position={position} rotation={[0, facing, 0]} scale={scale}>
      <primitive object={cloned} />
    </group>
  );
}

useFBX.preload("/models/kicker.fbx");
