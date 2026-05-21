// Sound engine — loads royalty-free SFX from /public/sounds and plays them
// via cloned HTMLAudio elements (so overlapping plays work). Falls back to
// silent no-op if a file fails to load. The crowd ambience auto-loops.
//
// All assets are royalty-free (Mixkit free-license SFX), copied locally to
// /app/frontend/public/sounds/ so the game works offline.

const publicAsset = (path) => `${process.env.PUBLIC_URL || ""}${path}`;

const SOURCES = {
  kick: publicAsset("/sounds/kick.mp3"),
  whistle: publicAsset("/sounds/whistle.mp3"),
  cheer: publicAsset("/sounds/cheer.mp3"),
  save: publicAsset("/sounds/save.mp3"),
  miss: publicAsset("/sounds/miss.mp3"),
  crowd: publicAsset("/sounds/crowd_ambience.mp3"),
};

const cache = {};
let muted = false;
let crowdEl = null;

function load(name) {
  if (cache[name]) return cache[name];
  const a = new Audio(SOURCES[name]);
  a.preload = "auto";
  cache[name] = a;
  return a;
}

// Pre-warm cache so first play is instant
if (typeof window !== "undefined") {
  Object.keys(SOURCES).forEach(load);
}

function fire(name, { volume = 1, rate = 1, maxDur = null } = {}) {
  if (muted) return;
  const base = load(name);
  // Clone so concurrent plays don't cut each other off
  const node = base.cloneNode();
  node.volume = Math.max(0, Math.min(1, volume));
  node.playbackRate = rate;
  if (maxDur) {
    setTimeout(() => {
      try {
        node.pause();
      } catch (e) {
        // noop
      }
    }, maxDur * 1000);
  }
  const p = node.play();
  if (p && typeof p.catch === "function") {
    p.catch(() => {
      // Autoplay blocked; ignore — will succeed after first user gesture
    });
  }
}

export function setMuted(m) {
  muted = m;
  if (m) {
    stopCrowd();
  } else if (crowdEl == null) {
    startCrowd();
  } else {
    crowdEl.volume = 0.35;
  }
}

export function playKick() {
  fire("kick", { volume: 0.9 });
}

export function playWhistle() {
  // Many "whistle" packs are long; cap to a short toot.
  fire("whistle", { volume: 0.7, maxDur: 0.55 });
}

export function playCheer() {
  fire("cheer", { volume: 0.95, maxDur: 3.5 });
}

export function playSave() {
  fire("save", { volume: 0.9 });
}

export function playMiss() {
  fire("miss", { volume: 0.7, maxDur: 2.0 });
}

export function startCrowd() {
  if (muted) return;
  if (crowdEl) return;
  const a = new Audio(SOURCES.crowd);
  a.loop = true;
  a.volume = 0.28;
  a.preload = "auto";
  crowdEl = a;
  const p = a.play();
  if (p && typeof p.catch === "function") {
    p.catch(() => {
      // Browsers block autoplay until first gesture — try again on click
      const retry = () => {
        if (!crowdEl || muted) return;
        crowdEl.play().catch(() => {});
        window.removeEventListener("pointerdown", retry);
        window.removeEventListener("keydown", retry);
      };
      window.addEventListener("pointerdown", retry, { once: true });
      window.addEventListener("keydown", retry, { once: true });
    });
  }
}

export function stopCrowd() {
  if (!crowdEl) return;
  try {
    crowdEl.pause();
    crowdEl.currentTime = 0;
  } catch (e) {
    // noop
  }
  crowdEl = null;
}

export function swellCrowd() {
  if (!crowdEl || muted) return;
  // Briefly boost crowd volume to simulate roar after a goal.
  const peak = 0.7;
  const base = 0.28;
  crowdEl.volume = peak;
  const start = performance.now();
  const dur = 1800;
  const tick = () => {
    if (!crowdEl) return;
    const t = (performance.now() - start) / dur;
    if (t >= 1) {
      crowdEl.volume = base;
      return;
    }
    crowdEl.volume = peak + (base - peak) * t;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
