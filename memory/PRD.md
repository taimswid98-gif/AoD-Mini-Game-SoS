# PRD: Penalty.Pro — Hyper Realistic Penalty Shootout

## Problem Statement
> Build me a penalty shootout game that is hyper realistic like EAFC

## User Choices
- Single player mode
- 3D using Three.js (React Three Fiber)
- Aim + Power controls (click goal corner, time the power meter)
- Sound effects & crowd ambience (royalty-free Mixkit SFX, hosted locally)
- Leaderboard + Player stats
- Premium stadium-style UI — sunny morning theme with skyline + stadium infrastructure (updated from initial dark-night theme per user feedback)

## Architecture
- Frontend: React 19 + React Router + Three.js (R3F + drei) + Zustand + Tailwind + shadcn + Sonner toasts
- Backend: FastAPI + Motor (MongoDB). Endpoints: `/api/leaderboard` (POST/GET), `/api/stats/{name}`, `/api/stats`
- Sound: HTML5 Audio with cloned nodes for overlapping plays. Royalty-free Mixkit SFX served from `/public/sounds/*.mp3` (kick, whistle, cheer, save, miss, crowd_ambience). Crowd loop auto-retries on first user gesture (autoplay policy).
- Data: Leaderboard + aggregated player stats persisted in MongoDB with UUID ids
- Patched R3F's applyProps to ignore visual-edits `x-*` JSX attributes (required for React 19 + emergent babel plugin)
- 3D Kicker: Mixamo FBX with bone-based vertex coloring (UVs incompatible with Meshy textures)

## Core Requirements (static)
- Sunny daytime atmosphere with blue sky gradient, cumulus clouds, warm sun key light, hemisphere fill
- Volt Green (#00FF87) + Broadcast Red (#FF0B46) accents
- Teko display font, Manrope body font
- Broadcast-style HUD: score bug, round dots, power meter, crosshair reticle
- Best-of-5 shootout flow: Aim → Power → Shoot → Result → repeat
- Save results to leaderboard + aggregate career stats

## Implemented
- 2026-02-08: Main Menu (hero + bento + nav)
- 2026-02-08: Team Select (12 national teams w/ flags, opponent picker, name input)
- 2026-02-08: 3D Stadium scene with morning sky dome, sun, clouds, light upper bowl ring, distant skyline, 4 colored crowd stands (Mexican-wave bob), animated LED ad-boards behind goal
- 2026-02-08: Goal + net, animated keeper dive, ball trajectory with arc & spin
- 2026-02-08: Mixamo FBX kicker with bone-based vertex colored kit
- 2026-02-08: Aim overlay (goal frame + 3x3 grid + crosshair reticle)
- 2026-02-08: Oscillating Power Meter (click/space to lock; lag-free via local rAF)
- 2026-02-08: Outcome resolution: GOAL / SAVE / MISS with cinematic overlays + flash + crowd swell
- 2026-02-08: Results page (final score, accuracy, streak, shot chips, save-to-leaderboard)
- 2026-02-08: Leaderboard page (top 20 table)
- 2026-02-08: Stats page (per-player career stats with search)
- 2026-02-08: Settings page (sound toggle)
- 2026-02-08: Switched stadium from night-dark to sunny morning theme — Canvas background sky-blue, hemisphere + warm directional sun light, light concrete bowl, brighter crowd colors
- 2026-02-08: Replaced procedural Web Audio cues with royalty-free Mixkit SFX files (kick.mp3, whistle.mp3, cheer.mp3, save.mp3, miss.mp3, crowd_ambience.mp3) loaded from /public/sounds/
- 2026-02-08: Backend pytest suite at /app/backend/tests/test_penalty_api.py — 10/10 passing covering POST/GET leaderboard, stats aggregation, sort order

## Prioritized Backlog
- P1: Slow-mo replay cam of last shot
- P1: Difficulty levels (Rookie / Pro / Legend) — currently fixed at Pro
- P2: Track keeper saves separately from missed/wide shots in stats payload (currently `total_saves_against == total_misses`)
- P2: 2-player local hotseat, tournament bracket mode
- P2: Unlockable stadiums, weather effects (rain/sunset), authentic ball physics via Cannon.js
- P2: Share card (win graphic for social)
- P2: Keyboard aim via arrow keys (currently click-only)
- P3: Replace deprecated THREE.Clock with THREE.Timer; PCFSoftShadowMap → PCFShadowMap
- P3: Restore Meshy texture mapping if user supplies a Meshy FBX with matching UVs

## Next Tasks
1. Optional polish: add slow-mo replay cam (P1) and difficulty selector (P1)
2. Optional polish: split saves vs misses in stats (P2)
