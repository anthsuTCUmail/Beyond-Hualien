/**
 * Pure Web Audio API Papercraft Soundscape (zero external audio files):
 * - Warm paper fold/page-turn foley via vendored PaperSound (FLAP_PRESETS.warm, <= 1.6 kHz)
 * - Soft Pacific ocean-breeze brushing thick cardstock (LFO-modulated band-limited pink noise)
 * - Warm wooden-paper miniature train cadence (gentle low-passed clickety-clack synced to speed)
 * - Composed 16-bar nostalgic Hualien Felt Piano score via vendored FeltPianoPlayer
 * - Optional local audio file BGM upload player
 */
import { PaperSound, FLAP_PRESETS, hashSeed } from './vendor/paper-sound.js';
import { FeltPianoPlayer } from './vendor/paper-music.js';

/**
 * 16-bar calm coastal felt-piano progression (64 bpm, warm Cmaj7 -> G/B -> Am7 -> Fmaj7 -> Dm7 -> G13).
 * Follows papercraft/references/sound.md section 8: composed, lower register, warm and calm.
 */
const HUALIEN_PIANO_SCORE = {
  bpm: 64,
  gain: 0.44,
  dry: 0.82,
  wet: 0.36,
  reverbDuration: 2.6,
  seed: 2026,
  bars: [
    // Phrase A: Pacific morning light
    { beats: 4, chord: [48, 55, 59, 64], melody: [[0.5, 67, 0.22], [2.5, 64, 0.19]] },
    { beats: 4, chord: [47, 55, 59, 62], melody: [[1.0, 62, 0.20], [3.0, 59, 0.18]] },
    { beats: 4, chord: [45, 52, 57, 60], melody: [[0.5, 64, 0.22], [2.0, 62, 0.19], [3.5, 60, 0.17]] },
    { beats: 4, chord: [41, 48, 53, 57], melody: [[0.5, 60, 0.21], [2.5, 57, 0.18]] },
    // Phrase B: Coastal railway breeze
    { beats: 4, chord: [48, 55, 60, 64], melody: [[0.0, 67, 0.23], [2.0, 69, 0.21], [3.5, 67, 0.18]] },
    { beats: 4, chord: [43, 50, 55, 59], melody: [[0.5, 64, 0.20], [2.5, 62, 0.19]] },
    { beats: 4, chord: [41, 48, 53, 57], melody: [[0.5, 60, 0.20], [2.0, 62, 0.18]] },
    { beats: 4, chord: [43, 50, 55, 59], melody: [[1.0, 59, 0.18]] },
    // Phrase C: Qixingtan & Jing Si serenity
    { beats: 4, chord: [45, 52, 55, 60], melody: [[0.5, 67, 0.22], [2.5, 64, 0.20]] },
    { beats: 4, chord: [40, 47, 52, 55], melody: [[0.5, 62, 0.19], [2.5, 60, 0.17]] },
    { beats: 4, chord: [41, 48, 52, 57], melody: [[0.0, 64, 0.22], [2.0, 60, 0.19]] },
    { beats: 4, chord: [48, 55, 59, 64], melody: [[1.0, 59, 0.18], [3.0, 60, 0.17]] },
    // Phrase D: Gentle resolution home
    { beats: 4, chord: [38, 45, 50, 53], melody: [[0.5, 62, 0.21], [2.5, 60, 0.19]] },
    { beats: 4, chord: [43, 50, 55, 59], melody: [[0.5, 59, 0.20], [2.5, 62, 0.18]] },
    { beats: 4, chord: [41, 48, 53, 57], melody: [[0.5, 60, 0.19]] },
    { beats: 4, chord: [48, 52, 55, 60], melody: [[0.0, 60, 0.20], [2.5, 64, 0.17]] },
  ],
};

export function createAudioStudio() {
  const sfx = new PaperSound({
    spacing: 0.45,
    spacingJitter: 0.15,
    falloff: 14,
    volume: 0.9,
    flap: FLAP_PRESETS.warm,
  });
  const piano = new FeltPianoPlayer(HUALIEN_PIANO_SCORE);

  let unlocked = false;
  let ambientOn = false;
  let pianoOn = false;
  let ambCtx = null;
  let oceanGain = null;
  let oceanFilter = null;
  let cadenceAcc = 0;
  let cadenceStep = 0;
  let customAudioEl = null;

  function ensureAmbient() {
    if (ambCtx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ambCtx = new AC();

    // Synthesize 4-second looping warm pink/brown noise buffer for ocean surf over thick cardstock
    const sr = ambCtx.sampleRate;
    const len = sr * 4;
    const buf = ambCtx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0;
      let seed = 1337 + ch * 97;
      for (let i = 0; i < len; i++) {
        seed = (seed * 16807) % 2147483647;
        const w = (seed / 1073741824) - 1;
        b0 = 0.996 * b0 + w * 0.025;
        b1 = 0.985 * b1 + w * 0.045;
        b2 = 0.940 * b2 + w * 0.065;
        d[i] = (b0 + b1 + b2) * 0.55;
      }
      // Seamless crossfade loop ends
      const fade = Math.floor(sr * 0.25);
      for (let i = 0; i < fade; i++) {
        const t = i / fade;
        d[i] = d[i] * t + d[len - fade + i] * (1 - t);
      }
    }

    const src = ambCtx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    oceanFilter = ambCtx.createBiquadFilter();
    oceanFilter.type = 'lowpass';
    oceanFilter.frequency.value = 460;
    oceanFilter.Q.value = 0.65;

    const hp = ambCtx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 110;

    oceanGain = ambCtx.createGain();
    oceanGain.gain.value = 0;

    src.connect(hp);
    hp.connect(oceanFilter);
    oceanFilter.connect(oceanGain);
    oceanGain.connect(ambCtx.destination);
    src.start();
  }

  // Soft wooden-papercraft rail tap (very gentle, low-passed <= 900 Hz)
  function playRailTap(accent) {
    if (!ambCtx || !ambientOn || ambCtx.state !== 'running') return;
    const now = ambCtx.currentTime;
    const dur = 0.055;
    const buf = ambCtx.createBuffer(1, Math.floor(ambCtx.sampleRate * dur), ambCtx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const env = Math.exp(-i / (ambCtx.sampleRate * 0.012));
      d[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ambCtx.createBufferSource();
    src.buffer = buf;

    const bp = ambCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = accent ? 540 : 410;
    bp.Q.value = 2.2;

    const lp = ambCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 920;

    const g = ambCtx.createGain();
    g.gain.setValueAtTime(accent ? 0.042 : 0.026, now);
    g.gain.exponentialRampToValueAtTime(0.0005, now + dur);

    src.connect(bp);
    bp.connect(lp);
    lp.connect(g);
    g.connect(ambCtx.destination);
    src.start(now);
  }

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    sfx.unlock();
    piano.unlock();
  }

  function toggleAmbient(force) {
    unlock();
    ensureAmbient();
    ambientOn = force !== undefined ? !!force : !ambientOn;
    if (ambCtx && ambCtx.state === 'suspended') ambCtx.resume();
    if (oceanGain && ambCtx) {
      oceanGain.gain.setTargetAtTime(ambientOn ? 0.16 : 0.0, ambCtx.currentTime, 0.25);
    }
    sfx.setMuted(!ambientOn);
    return ambientOn;
  }

  function togglePiano(force) {
    unlock();
    pianoOn = force !== undefined ? !!force : !pianoOn;
    if (pianoOn) {
      if (customAudioEl) customAudioEl.pause();
      piano.start();
    } else {
      piano.stop();
    }
    return pianoOn;
  }

  function playPageFlap(seedKey = 'page', size = 0.65, up = true) {
    if (!unlocked || !ambientOn) return;
    sfx.flap({ size, up, pan: 0, distance: 1.5, seed: hashSeed(seedKey), key: seedKey });
  }

  function loadLocalBGM(file) {
    if (!file) return null;
    if (pianoOn) togglePiano(false);
    if (customAudioEl) {
      customAudioEl.pause();
      URL.revokeObjectURL(customAudioEl.src);
    }
    const url = URL.createObjectURL(file);
    customAudioEl = new Audio(url);
    customAudioEl.loop = true;
    customAudioEl.volume = 0.45;
    customAudioEl.play().catch(() => {});
    return file.name;
  }

  function update(dt, time, trainSpeed, paused) {
    if (!ambientOn || !ambCtx || ambCtx.state !== 'running') return;
    // Gently swell ocean wave lowpass frequency like Pacific surf brushing thick paper
    if (oceanFilter) {
      const surf = 0.5 + 0.5 * Math.sin(time * 0.52);
      oceanFilter.frequency.setTargetAtTime(340 + surf * 290, ambCtx.currentTime, 0.15);
    }
    // Gentle wooden-paper train rail cadence (da-dum ... da-dum)
    if (!paused && trainSpeed > 0.05) {
      cadenceAcc += dt * trainSpeed;
      const pattern = [0.22, 0.62, 0.22, 0.72];
      const nextInt = pattern[cadenceStep % pattern.length];
      if (cadenceAcc >= nextInt) {
        cadenceAcc = 0;
        playRailTap(cadenceStep % 2 === 0);
        cadenceStep++;
      }
    }
  }

  // Unlock audio context gently on first user gesture without auto-blasting sound
  for (const ev of ['pointerdown', 'keydown']) {
    window.addEventListener(ev, () => unlock(), { once: true });
  }

  return {
    toggleAmbient,
    togglePiano,
    playPageFlap,
    loadLocalBGM,
    update,
    get state() { return { ambientOn, pianoOn }; },
  };
}
