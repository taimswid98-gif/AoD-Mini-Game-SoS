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
- 2026-02-08: Single-screen popup-based flow — replaced MainMenu + TeamSelect + Results pages with two overlay popups on the live 3D game scene:
  - **StartPopup** (`phase === "intro"`): Summer of Soccer logo, "Five Shots. One Glory." headline, three how-to-play step cards (Aim / Power / Score), and a single big PLAY button. Auto-assigns Brazil vs Argentina + "You" as default player so the user can just click Play.
  - **FullTimePopup** (`phase === "done"`): "FULL TIME" headline + Victory/Defeat verdict, score, shot chips, 4 analytics cards (Accuracy / Best Streak / Saved / Wide-or-Off), and a Play Again CTA. Auto-POSTs to `/api/leaderboard` on mount.
- 2026-02-08: Routing simplified — `/` now mounts the Game directly (popups handle entry/exit). `/leaderboard` still accessible via URL. All other legacy routes redirect to `/`.
- 2026-02-08: `pop-in` keyframe animation added for popup entrance polish.
- 2026-02-08: Exposed `window.__store` (zustand) for E2E automation.
- 2026-02-08: Sunny morning stadium with daylight sky, sun, hemisphere fill, light upper-bowl ring, distant skyline, colored crowd, animated LED ad-boards, Mexican wave bob.
- 2026-02-08: Royalty-free Mixkit SFX served from `/public/sounds/*.mp3` (kick/whistle/cheer/save/miss/crowd ambience), HTML5 Audio with cloned-node overlap.
- 2026-02-08: Backend pytest suite at `/app/backend/tests/test_penalty_api.py` — 10/10 passing covering POST/GET leaderboard + stats aggregation.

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
