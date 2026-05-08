import { useEffect, useRef, useState, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { Canvas } from "@react-three/fiber";
import { Stadium } from "../components/game/Stadium";
import { Goal, GOAL } from "../components/game/Goal";
import { Ball } from "../components/game/Ball";
import { Keeper } from "../components/game/Keeper";
import { Kicker } from "../components/game/Kicker";
import { MixamoKicker } from "../components/game/MixamoKicker";
import { CameraRig } from "../components/game/CameraRig";
import { GoalTarget } from "../components/game/GoalTarget";
import { AimHint } from "../components/game/AimHint";
import { HUD } from "../components/game/HUD";
import { PowerMeter } from "../components/game/PowerMeter";
import { ResultOverlay } from "../components/game/ResultOverlay";
import { useGameStore, TOTAL_SHOTS } from "../lib/gameStore";
import {
  playKick,
  playWhistle,
  playCheer,
  playSave,
  playMiss,
  startCrowd,
  swellCrowd,
  stopCrowd,
  setMuted,
} from "../lib/sounds";

export default function Game() {
  const nav = useNavigate();
  const {
    team,
    opponent,
    phase,
    aim,
    power,
    setPhase,
    setAim,
    setPower,
    recordResult,
    nextShot,
    startGame,
    currentShot,
    lastOutcome,
    muted,
  } = useGameStore();

  const [keeperDir, setKeeperDir] = useState(null);
  const [diving, setDiving] = useState(false);
  const [shooting, setShooting] = useState(false);
  const [ballFlying, setBallFlying] = useState(false);
  const [shotTarget, setShotTarget] = useState(null);
  const [shotPower, setShotPower] = useState(0.5);
  const [flash, setFlash] = useState(false);
  const powerTimer = useRef(null);

  useEffect(() => {
    if (!team) {
      nav("/team");
      return;
    }
    setMuted(muted);
    startCrowd();
    setTimeout(() => {
      playWhistle();
      startGame();
    }, 400);
    return () => stopCrowd();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setMuted(muted);
  }, [muted]);

  // Go to results when done
  useEffect(() => {
    if (phase === "done") {
      setTimeout(() => nav("/results"), 1200);
    }
  }, [phase, nav]);

  // Oscillate power meter
  useEffect(() => {
    if (phase === "powering") {
      let up = true;
      let v = 0;
      powerTimer.current = setInterval(() => {
        if (up) {
          v += 0.05;
          if (v >= 1) up = false;
        } else {
          v -= 0.05;
          if (v <= 0) up = true;
        }
        setPower(Math.max(0, Math.min(1, v)));
      }, 30);
    }
    return () => {
      if (powerTimer.current) clearInterval(powerTimer.current);
    };
  }, [phase, setPower]);

  const handleAimClick = (normX, normY) => {
    if (phase !== "aiming") return;
    setAim({ x: normX, y: normY });
    setPhase("powering");
  };

  const lockPower = () => {
    if (phase !== "powering") return;
    if (powerTimer.current) clearInterval(powerTimer.current);
    const lockedPower = useGameStore.getState().power;
    const lockedAim = useGameStore.getState().aim;
    setShotPower(lockedPower);
    // Convert normalized aim to 3D target within goal plane with accuracy noise
    const spread = (1 - lockedPower) * 0.2 + 0.05; // low power = more spread? invert for realism: high power = slight spread
    const jitterX = (Math.random() - 0.5) * spread * (0.3 + lockedPower * 0.6) * 2;
    const jitterY = (Math.random() - 0.5) * spread * (0.2 + lockedPower * 0.4);
    const halfW = GOAL.width / 2;
    const goalH = GOAL.height;
    // Allow some shots to go wide/over if aim+jitter exceeds bounds
    const worldX = lockedAim.x * (halfW + 1.2) + jitterX * 3;
    const worldY = lockedAim.y * (goalH + 0.8) + jitterY * 3;
    const target = { x: worldX, y: Math.max(0.25, worldY), z: GOAL.z - 1 };
    setShotTarget(target);

    // Keeper AI
    const thirds = lockedAim.x < -0.33 ? "LEFT" : lockedAim.x > 0.33 ? "RIGHT" : "CENTER";
    const difficulty = 0.55; // chance to dive correct direction
    let guess;
    if (Math.random() < difficulty) {
      guess = thirds;
    } else {
      const choices = ["LEFT", "RIGHT", "CENTER"].filter((c) => c !== thirds);
      guess = choices[Math.floor(Math.random() * choices.length)];
    }
    setKeeperDir(guess);
    setShooting(true); // start kick animation immediately
    setPhase("shooting");
    playKick();
    // Delay ball release + keeper dive to match the foot-strike frame of the
    // Mixamo "Soccer Penalty Kick" clip (~0.8s into the 1.5s clip)
    setTimeout(() => {
      setDiving(true);
      setBallFlying(true);
    }, 800);
  };

  const onBallArrive = () => {
    if (phase !== "shooting") return;
    // Determine outcome
    const lockedAim = useGameStore.getState().aim;
    const thirds = lockedAim.x < -0.33 ? "LEFT" : lockedAim.x > 0.33 ? "RIGHT" : "CENTER";
    const halfW = GOAL.width / 2;
    const goalH = GOAL.height;
    const finalX = shotTarget?.x || 0;
    const finalY = shotTarget?.y || 0;

    const withinX = Math.abs(finalX) <= halfW - 0.3;
    const withinY = finalY <= goalH - 0.2 && finalY >= 0.1;
    const onTarget = withinX && withinY;
    const keeperSaved = onTarget && keeperDir === thirds && Math.random() < 0.8;

    let outcome = "GOAL";
    if (!onTarget) outcome = "MISS";
    else if (keeperSaved) outcome = "SAVE";

    if (outcome === "GOAL") {
      setFlash(true);
      setTimeout(() => setFlash(false), 450);
      playCheer();
      swellCrowd();
    } else if (outcome === "SAVE") {
      playSave();
    } else {
      playMiss();
    }

    recordResult(outcome, { keeperDir, aim: lockedAim, power: shotPower });
    setShooting(false);
    setBallFlying(false);

    setTimeout(() => {
      setDiving(false);
      setKeeperDir(null);
      setShotTarget(null);
      if (useGameStore.getState().currentShot < TOTAL_SHOTS) {
        nextShot();
      }
    }, 1800);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black" data-testid="game-screen">
      <Canvas
        shadows
        camera={{ fov: 50 }}
        gl={{ antialias: true }}
        dpr={[1, 1.8]}
      >
        <color attach="background" args={["#02040a"]} />
        <fog attach="fog" args={["#02040a", 25, 80]} />
        <ambientLight intensity={0.35} />
        <directionalLight
          position={[10, 20, 10]}
          intensity={1.4}
          color={"#ffffff"}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <spotLight
          position={[0, 18, -10]}
          angle={0.6}
          penumbra={0.5}
          intensity={2.2}
          color={"#ffffff"}
          castShadow
          target-position={[0, 0, GOAL.z]}
        />
        <spotLight
          position={[-12, 15, 5]}
          angle={0.5}
          penumbra={0.6}
          intensity={0.7}
          color={"#00FF87"}
        />
        <spotLight
          position={[12, 15, 5]}
          angle={0.5}
          penumbra={0.6}
          intensity={0.7}
          color={"#FF0B46"}
        />

        <Stadium />
        <Goal />
        <CameraRig phase={phase} />
        <GoalTarget active={phase === "aiming"} onAim={handleAimClick} />
        <Keeper
          keeperDir={keeperDir}
          diving={diving}
          jerseyColor={opponent?.jersey || "#FFD700"}
        />
        <Kicker
          shooting={shooting}
          jerseyColor={team?.jersey || "#009C3B"}
          shortsColor="#0a0a0a"
          visible={false}
        />
        <Suspense fallback={null}>
          <MixamoKicker
            shooting={shooting}
            timeScale={1.0}
          />
        </Suspense>
        <Ball shooting={ballFlying} target={shotTarget} onArrive={onBallArrive} power={shotPower} />
      </Canvas>

      {/* Overlays */}
      <HUD />
      {phase === "aiming" && <AimHint />}
      {phase === "powering" && <PowerMeter onLock={lockPower} />}
      {phase === "result" && lastOutcome && <ResultOverlay outcome={lastOutcome.outcome} />}
      {flash && <div className="absolute inset-0 pointer-events-none flash-white z-40" />}
    </div>
  );
}
