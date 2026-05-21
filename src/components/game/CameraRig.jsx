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
      pos = [-0.7, 2.4, 5.0];
      look = [0, 1.7, -10];
    } else if (phase === "powering") {
      pos = [-0.7, 2.3, 4.85];
      look = [0, 1.7, -10];
    } else {
      pos = [-0.7, 2.4, 4.95];
      look = [0, 1.7, -10];
    }
    camera.fov = 56;
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(look[0], look[1], look[2]);
    camera.updateProjectionMatrix();
  }, [phase, camera]);

  return null;
}
