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
      pos = [-0.7, 1.6, 4.6];
      look = [0.1, 0.9, -10];
    } else if (phase === "powering") {
      pos = [-0.7, 1.55, 4.5];
      look = [0.1, 0.9, -10];
    } else {
      pos = [-0.7, 1.6, 4.5];
      look = [0.1, 0.9, -10];
    }
    camera.fov = 50;
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(look[0], look[1], look[2]);
    camera.updateProjectionMatrix();
  }, [phase, camera]);

  return null;
}
