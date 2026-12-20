// Zero-external-asset procedural Web Audio API soundscape:
// 1) Pacific surf tidal waves, 2) wind-linked breeze, 3) speed-linked train rail rhythm ("匡噹匡噹"),
// plus optional 100% local user audio file BGM playback (never uploaded).

export function createSoundscape() {
  let ctx = null;
  let masterGain = null;
  let oceanGain = null;
  let oceanFilter = null;
  let windGain = null;
  let windFilter = null;
  let railHumGain = null;
  let railHumFilter = null;
  let clackBus = null;

  let enabled = false;
  let initialized = false;
  let clackTimer = 0;

  // Optional local BGM player
  let bgmAudio = null;
  let bgmSource = null;
  let bgmGain = null;
  let bgmObjectUrl = null;
  let bgmName = '';

  function createNoiseBuffer(audioCtx, seconds = 4) {
    const len = audioCtx.sampleRate * seconds;
    const buf = audioCtx.createBuffer(2, len, audioCtx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      // Warm pink/brown-tinted noise for organic surf & coastal wind
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.08) * 1.4));
      }
    }
    return buf;
  }

  function ensureInit() {
    if (initialized) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);

    const noiseBuf = createNoiseBuffer(ctx, 4);

    // 1. Pacific ocean waves (lowpass noise modulated by slow dual tidal swells)
    const oceanSrc = ctx.createBufferSource();
    oceanSrc.buffer = noiseBuf;
    oceanSrc.loop = true;
    oceanFilter = ctx.createBiquadFilter();
    oceanFilter.type = 'lowpass';
    oceanFilter.frequency.value = 340;
    oceanFilter.Q.value = 0.7;
    oceanGain = ctx.createGain();
    oceanGain.gain.value = 0.24;
    oceanSrc.connect(oceanFilter);
    oceanFilter.connect(oceanGain);
    oceanGain.connect(masterGain);
    oceanSrc.start();

    // 2. Coastal breeze (soft bandpass air hiss coupled to Wind slider)
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuf;
    windSrc.loop = true;
    windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 620;
    windFilter.Q.value = 1.4;
    windGain = ctx.createGain();
    windGain.gain.value = 0.09;
    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(masterGain);
    windSrc.start();

    // 3. Train rolling steel hum + rhythmic rail-joint "匡噹匡噹" clack bus
    const railSrc = ctx.createBufferSource();
    railSrc.buffer = noiseBuf;
    railSrc.loop = true;
    railHumFilter = ctx.createBiquadFilter();
    railHumFilter.type = 'bandpass';
    railHumFilter.frequency.value = 135;
    railHumFilter.Q.value = 1.8;
    railHumGain = ctx.createGain();
    railHumGain.gain.value = 0.06;
    railSrc.connect(railHumFilter);
    railHumFilter.connect(railHumGain);
    railHumGain.connect(masterGain);
    railSrc.start();

    clackBus = ctx.createGain();
    clackBus.gain.value = 0.28;
    clackBus.connect(masterGain);

    // Optional BGM gain channel
    bgmGain = ctx.createGain();
    bgmGain.gain.value = 0.45;
    bgmGain.connect(ctx.destination);

    initialized = true;
  }

  // Synthesize classic double-axle rail joint pulse: "ka-clack ... ka-clack"
  function triggerRailClack(proximity, speedMul) {
    if (!ctx || !enabled || proximity < 0.03) return;
    const now = ctx.currentTime;
    const pairGap = 0.14 / Math.max(0.5, speedMul);
    const offsets = [0, pairGap, pairGap * 2.7, pairGap * 3.7];

    for (let i = 0; i < offsets.length; i++) {
      const t0 = now + offsets[i];
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const baseFreq = i % 2 === 0 ? 105 : 88;
      osc.frequency.setValueAtTime(baseFreq * (0.95 + Math.random() * 0.1), t0);
      osc.frequency.exponentialRampToValueAtTime(42, t0 + 0.065);

      const amp = (i % 2 === 0 ? 0.16 : 0.12) * proximity;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(amp, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.075);

      osc.connect(g);
      g.connect(clackBus);
      osc.start(t0);
      osc.stop(t0 + 0.085);
    }
  }

  function setEnabled(next) {
    ensureInit();
    enabled = next;
    if (!ctx) return enabled;
    if (enabled && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(enabled ? 0.85 : 0.0, now, 0.22);
    if (bgmAudio) {
      if (enabled && bgmAudio.paused && bgmObjectUrl) {
        bgmAudio.play().catch(() => {});
      } else if (!enabled && !bgmAudio.paused) {
        bgmAudio.pause();
      }
    }
    return enabled;
  }

  function toggle() {
    return setEnabled(!enabled);
  }

  function loadLocalBgm(file) {
    if (!file) return '';
    ensureInit();
    if (bgmObjectUrl) URL.revokeObjectURL(bgmObjectUrl);
    bgmObjectUrl = URL.createObjectURL(file);
    bgmName = file.name;

    if (!bgmAudio) {
      bgmAudio = new Audio();
      bgmAudio.loop = true;
      bgmAudio.crossOrigin = 'anonymous';
      if (ctx) {
        bgmSource = ctx.createMediaElementSource(bgmAudio);
        bgmSource.connect(bgmGain);
      }
    }
    bgmAudio.src = bgmObjectUrl;
    if (!enabled) setEnabled(true);
    bgmAudio.play().catch(() => {});
    return bgmName;
  }

  function clearLocalBgm() {
    if (bgmAudio) {
      bgmAudio.pause();
      bgmAudio.removeAttribute('src');
      bgmAudio.load();
    }
    if (bgmObjectUrl) {
      URL.revokeObjectURL(bgmObjectUrl);
      bgmObjectUrl = null;
    }
    bgmName = '';
  }

  function update(dt, elapsed, { windStrength, speedMultiplier, paused, distToTrain, distToOcean }) {
    if (!initialized || !enabled || !ctx) return;
    const now = ctx.currentTime;

    // Gentle tidal ocean swell envelope (overlapping slow waves)
    const waveSwell = 0.55 + 0.32 * Math.sin(elapsed * 0.65) + 0.13 * Math.sin(elapsed * 1.12 + 1.4);
    const oceanProx = Math.max(0.28, 1 - distToOcean / 260);
    oceanGain.gain.setTargetAtTime((0.15 + waveSwell * 0.22) * oceanProx, now, 0.15);
    oceanFilter.frequency.setTargetAtTime(240 + waveSwell * 320 + windStrength * 110, now, 0.15);

    // Coastal wind tracks user Wind Strength slider
    const windAmt = 0.02 + windStrength * 0.085;
    windGain.gain.setTargetAtTime(windAmt, now, 0.18);
    windFilter.frequency.setTargetAtTime(420 + windStrength * 380 + Math.sin(elapsed * 0.9) * 80, now, 0.18);

    // Train rail hum & speed-linked "匡噹匡噹" cadence
    const trainProx = paused ? 0 : Math.max(0, 1 - distToTrain / 115);
    railHumGain.gain.setTargetAtTime(trainProx * (0.045 + speedMultiplier * 0.045), now, 0.15);
    railHumFilter.frequency.setTargetAtTime(105 + speedMultiplier * 55, now, 0.15);

    if (!paused && trainProx > 0.04) {
      const interval = 1.42 / Math.max(0.45, speedMultiplier);
      clackTimer += dt;
      if (clackTimer >= interval) {
        clackTimer = 0;
        triggerRailClack(trainProx, speedMultiplier);
      }
    }
  }

  return {
    get enabled() { return enabled; },
    get bgmName() { return bgmName; },
    toggle,
    setEnabled,
    loadLocalBgm,
    clearLocalBgm,
    update
  };
}
