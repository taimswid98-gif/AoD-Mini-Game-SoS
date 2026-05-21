import { TOTAL_SHOTS } from "./gameStore";

export const HOST_COMPLETE_MESSAGE = "aod:soccer-challenge-complete";
export const HOST_CLOSE_MESSAGE = "aod:soccer-challenge-close";

export function getSoccerChallengePoints(goals) {
  const normalizedGoals = Math.max(0, Math.min(TOTAL_SHOTS, Math.floor(Number(goals) || 0)));
  return Math.max(1, normalizedGoals * 20 + (normalizedGoals >= TOTAL_SHOTS ? 100 : 0));
}

export function notifyChallengeComplete(goals) {
  if (typeof window === "undefined") return;

  const points = getSoccerChallengePoints(goals);
  window.parent?.postMessage(
    {
      type: HOST_COMPLETE_MESSAGE,
      goals,
      attempts: TOTAL_SHOTS,
      points,
    },
    window.location.origin
  );
}

export function requestCloseMiniGame() {
  if (typeof window === "undefined") return;
  window.parent?.postMessage({ type: HOST_CLOSE_MESSAGE }, window.location.origin);
}
