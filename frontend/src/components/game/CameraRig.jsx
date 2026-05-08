import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

// Behind-the-shooter cinematic cam. Pulled back and tilted down so the
// kicker's full body (head → boots) is in frame along with the goal.
export function CameraRig({ phase }) {
  const { camera } = useThree();

  useEffect(() => {
    let pos;
    let look;
    if (phase === "shooting") {
      pos = [1.6, 1.9, 5.6];
      look = [0, 1.0, -8];
    } else if (phase === "powering") {
      pos = [1.5, 1.85, 5.4];
      look = [0, 1.0, -8];
    } else {
      pos = [1.5, 1.9, 5.5];
      look = [0, 1.0, -8];
    }
    camera.fov = 55;
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(look[0], look[1], look[2]);
    camera.updateProjectionMatrix();
  }, [phase, camera]);

  return null;
}
