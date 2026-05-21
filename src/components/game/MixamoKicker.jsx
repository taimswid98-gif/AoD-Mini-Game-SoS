import { useEffect, useMemo, useRef } from "react";
import { useFBX } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const KICKER_MODEL_URL = `${process.env.PUBLIC_URL || ""}/models/kicker.fbx?v=2`;

// Map a bone name to a kit color so we can paint each body region
// (face, hair, jersey, shorts, socks, boots) using per-vertex colors
// driven by the vertex's strongest bone influence.
function colorForBone(boneName, palette) {
  const n = (boneName || "").toLowerCase();
  if (n.includes("headtop") || n.includes("hair")) return palette.hair;
  if (n.includes("head") || n.includes("neck") || n.includes("eye"))
    return palette.skin;
  if (n.includes("hand") || n.includes("forearm")) return palette.skin;
  if (n.includes("toe") || n.includes("foot")) return palette.boots;
  if (n.includes("leg") && !n.includes("upleg")) return palette.socks;
  if (n.includes("upleg") || n.includes("hip")) return palette.shorts;
  // Anything else (spine / shoulder / arm / chest) → jersey
  return palette.jersey;
}

// Loads the Mixamo "Soccer Penalty Kick" rigged FBX and paints proper kit
// regions onto its single body mesh using bone-weighted vertex colors.
export function MixamoKicker({
  shooting,
  jerseyColor = "#1A3FA0",
  shortsColor = "#FFFFFF",
  socksColor = "#1A3FA0",
  skinColor = "#D9A77B",
  hairColor = "#1A1208",
  bootsColor = "#0A0A0A",
  scale = 0.013,
  position = [0, 0, 0.7],
  facing = Math.PI,
  timeScale = 1.0,
}) {
  const fbx = useFBX(KICKER_MODEL_URL);

  const palette = useMemo(
    () => ({
      jersey: new THREE.Color(jerseyColor),
      shorts: new THREE.Color(shortsColor),
      socks: new THREE.Color(socksColor),
      skin: new THREE.Color(skinColor),
      hair: new THREE.Color(hairColor),
      boots: new THREE.Color(bootsColor),
    }),
    [jerseyColor, shortsColor, socksColor, skinColor, hairColor, bootsColor]
  );

  const { mixer, action } = useMemo(() => {
    // Reset the FBX root before measuring so repeat runs (hot reload, etc.)
    // always get the same bbox and don't compound the foot offset.
    fbx.position.set(0, 0, 0);
    const box = new THREE.Box3().setFromObject(fbx);
    fbx.position.y = -box.min.y;

    // Strip the Hips position track so the character no longer translates
    // forward during the run-up — keeps the player planted behind the ball.
    // Mixamo bakes "mixamorigHips.position" which moves the whole rig in
    // world space; we only want the rotation/limb animation.
    const clip = fbx.animations?.[0];
    if (clip) {
      clip.tracks = clip.tracks.filter((t) => {
        const n = (t.name || "").toLowerCase();
        const isRootPos = n.includes("hips") && n.endsWith(".position");
        return !isRootPos;
      });
    }

    fbx.traverse((child) => {
      if (child.isMesh || child.isSkinnedMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.frustumCulled = false;

        const geo = child.geometry;
        const skeleton = child.skeleton;
        const posAttr = geo.attributes.position;
        const skinIndex = geo.attributes.skinIndex;
        const skinWeight = geo.attributes.skinWeight;

        if (posAttr && skinIndex && skinWeight && skeleton) {
          const count = posAttr.count;
          const colors = new Float32Array(count * 3);

          // Bind matrix inverses for converting bind pose
          for (let i = 0; i < count; i++) {
            // Find dominant bone for this vertex
            let maxW = -1;
            let dominantBoneIdx = 0;
            for (let j = 0; j < 4; j++) {
              const w = skinWeight.getComponent(i, j);
              if (w > maxW) {
                maxW = w;
                dominantBoneIdx = skinIndex.getComponent(i, j);
              }
            }
            const bone = skeleton.bones[dominantBoneIdx];
            const c = colorForBone(bone?.name || "", palette);
            colors[i * 3] = c.r;
            colors[i * 3 + 1] = c.g;
            colors[i * 3 + 2] = c.b;
          }
          geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        }

        child.material = new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.7,
          metalness: 0.05,
        });
      }
    });

    const m = new THREE.AnimationMixer(fbx);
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
  }, [fbx, palette]);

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

useFBX.preload(KICKER_MODEL_URL);
