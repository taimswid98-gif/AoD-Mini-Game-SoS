import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

// Behind-the-shooter cinematic cam looking at the goal.
// Phase shifts subtly during powering / shooting for tension.
export function CameraRig({ phase }) {
  const { camera } = useThree();

  useEffect(() => {
    let pos;
    let look;
    if (phase === "shooting") {
      // Pull back slightly for impact moment
      pos = [1.4, 3.1, 6.0];
      look = [0, 2.0, -18];
    } else if (phase === "powering") {
      // Lean in
      pos = [1.6, 3.0, 5.4];
      look = [0, 2.0, -18];
    } else {
      // Aim / idle / result — full goal in frame, kicker silhouette to right
      pos = [1.6, 3.2, 5.8];
      look = [0, 2.0, -18];
    }
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(look[0], look[1], look[2]);
    camera.updateProjectionMatrix();
  }, [phase, camera]);

  return null;
}
