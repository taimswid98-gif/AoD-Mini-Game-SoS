# PRD: Penalty.Pro — Hyper Realistic Penalty Shootout

## Problem Statement
> Build me a penalty shootout game that is hyper realistic like EAFC

## User Choices
- Single player mode
- 3D using Three.js (React Three Fiber)
- Aim + Power controls (click goal corner, time the power meter)
- Sound effects & crowd ambience
- Leaderboard + Player stats
- Premium EAFC-style dark UI with stadium lighting + HUD overlays

## Architecture
- Frontend: React 19 + React Router + Three.js (R3F + drei) + Zustand + Tailwind + shadcn + Framer Motion + Sonner toasts
- Backend: FastAPI + Motor (MongoDB). Endpoints: `/api/leaderboard` (POST/GET), `/api/stats/{name}`, `/api/stats`
- Sound: Procedural Web Audio (kick, whistle, cheer, save, miss, crowd ambient loop)
- Data: Leaderboard + aggregated player stats persisted in MongoDB with UUID ids
- Patched R3F's applyProps to ignore visual-edits `x-*` JSX attributes (required for React 19 + emergent babel plugin)

## Core Requirements (static)
- Dark obsidian theme with Volt Green (#00FF87) + Broadcast Red (#FF0B46)
- Teko display font, Manrope body font
- Broadcast-style HUD: score bug, round dots, power meter, crosshair reticle
- Best-of-5 shootout flow: Aim → Power → Shoot → Result → repeat
- Save results to leaderboard + aggregate career stats

## Implemented (2026-02)
- Main Menu (hero + bento + nav)
- Team Select (12 national teams w/ flags, opponent picker, name input)
- 3D Stadium scene (pitch, stripes, crowd ring, penalty box lines, spotlights)
- Goal + net, animated keeper dive, ball trajectory with arc & spin
- Aim overlay (goal frame + 3x3 grid + crosshair reticle)
- Oscillating Power Meter (click/space to lock)
- Outcome resolution: GOAL / SAVE / MISS with cinematic overlays + flash + crowd swell
- Results page (final score, accuracy, streak, shot chips, save-to-leaderboard)
- Leaderboard page (top 20 table)
- Stats page (per-player career stats with search)
- Settings page (sound toggle)

## Prioritized Backlog
- P1: Replays of best shots, multiple camera angles, keeper dive animations with bones
- P1: Difficulty levels (Rookie / Pro / Legend) — currently fixed at Pro
- P2: 2-player local hotseat, tournament bracket mode
- P2: Unlockable stadiums, weather effects, authentic ball physics via Cannon.js
- P2: Share card (win graphic for social)
- P2: Keyboard aim via arrow keys (currently click-only)

## Next Tasks
1. Run testing agent for end-to-end backend + frontend validation
2. Based on testing results, iterate on any defects
