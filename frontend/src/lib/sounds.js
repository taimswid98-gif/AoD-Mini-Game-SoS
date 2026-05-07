// Lightweight Web Audio sound engine (no external assets).
// Generates kick, whistle, cheer and save cues procedurally.

let ctx = null;
let crowdNodes = null;
let muted = false;

function getCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

export function setMuted(m) {
  muted = m;
  if (m) stopCrowd();
}

export function playKick() {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "square";
  o.frequency.setValueAtTime(160, c.currentTime);
  o.frequency.exponentialRampToValueAtTime(40, c.currentTime + 0.15);
  g.gain.setValueAtTime(0.4, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.2);
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + 0.22);
}

export function playWhistle() {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(2200, c.currentTime);
  g.gain.setValueAtTime(0, c.currentTime);
  g.gain.linearRampToValueAtTime(0.18, c.currentTime + 0.05);
  g.gain.linearRampToValueAtTime(0, c.currentTime + 0.5);
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + 0.55);
}

export function playCheer() {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const bufferSize = c.sampleRate * 1.6;
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.min(1, i / (c.sampleRate * 0.2)) * Math.max(0, 1 - i / bufferSize);
    data[i] = (Math.random() * 2 - 1) * env * 0.6;
  }
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 900;
  filter.Q.value = 0.7;
  const g = c.createGain();
  g.gain.value = 0.5;
  src.connect(filter).connect(g).connect(c.destination);
  src.start();
}

export function playSave() {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(220, c.currentTime);
  o.frequency.exponentialRampToValueAtTime(90, c.currentTime + 0.25);
  g.gain.setValueAtTime(0.3, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.3);
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + 0.32);
}

export function playMiss() {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "triangle";
  o.frequency.setValueAtTime(500, c.currentTime);
  o.frequency.exponentialRampToValueAtTime(180, c.currentTime + 0.4);
  g.gain.setValueAtTime(0.25, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.45);
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + 0.5);
}

export function startCrowd() {
  if (muted) return;
  const c = getCtx();
  if (!c || crowdNodes) return;
  const bufferSize = c.sampleRate * 2;
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.5;
  }
  const src = c.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 650;
  filter.Q.value = 1.2;
  const g = c.createGain();
  g.gain.value = 0.08;
  src.connect(filter).connect(g).connect(c.destination);
  src.start();
  crowdNodes = { src, g };
}

export function stopCrowd() {
  if (!crowdNodes) return;
  try {
    crowdNodes.src.stop();
  } catch (e) {
    // noop
  }
  crowdNodes = null;
}

export function swellCrowd() {
  if (!crowdNodes || muted) return;
  const c = getCtx();
  const now = c.currentTime;
  crowdNodes.g.gain.cancelScheduledValues(now);
  crowdNodes.g.gain.setValueAtTime(crowdNodes.g.gain.value, now);
  crowdNodes.g.gain.linearRampToValueAtTime(0.35, now + 0.2);
  crowdNodes.g.gain.linearRampToValueAtTime(0.08, now + 2.0);
}
