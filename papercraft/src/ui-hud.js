/**
 * Handcrafted Sketchbook / Cardstock HUD Controller (繁體中文)
 * Wires buttons, landmark quick-jump tabs, camera presets, keyboard shortcuts,
 * screenshot export (P), local BGM audio picker, and HUD hide toggle (H).
 */
import { CAMERA_PRESETS, SPOTS, DOF_LEVELS, QUALITY_LEVELS, MOODS } from './palette.js';

export function bindSketchbookHUD(app) {
  const hudRoot = document.getElementById('hud');
  const titleBadge = document.getElementById('spot-banner');
  const spotNameEl = document.getElementById('spot-name');
  const spotSubEl = document.getElementById('spot-sub');
  const toastEl = document.getElementById('paper-toast');

  const btnPlay = document.getElementById('btn-play');
  const btnSpeed = document.getElementById('btn-speed');
  const btnMood = document.getElementById('btn-mood');
  const btnPopup = document.getElementById('btn-popup');
  const btnDof = document.getElementById('btn-dof');
  const btnQuality = document.getElementById('btn-quality');
  const btnCamPrev = document.getElementById('btn-cam-prev');
  const btnCamNext = document.getElementById('btn-cam-next');
  const camLabelEl = document.getElementById('cam-label');
  const btnAutoCam = document.getElementById('btn-autocam');
  const btnFreeFly = document.getElementById('btn-freefly');
  const btnAmbient = document.getElementById('btn-ambient');
  const btnPiano = document.getElementById('btn-piano');
  const btnBgm = document.getElementById('btn-bgm');
  const bgmInput = document.getElementById('bgm-input');
  const btnShot = document.getElementById('btn-shot');
  const btnHide = document.getElementById('btn-hide');
  const btnReveal = document.getElementById('btn-reveal-hud');
  const spotsContainer = document.getElementById('spot-tabs');
  const flyHelpEl = document.getElementById('fly-help');

  const SPEEDS = [0.5, 1.0, 1.5, 2.0];
  let speedIdx = 1;
  let toastTimer = null;
  let hudHidden = false;

  function showToast(text) {
    if (!toastEl || hudHidden) return;
    toastEl.textContent = text;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 2200);
  }

  function showSpotBanner(name, sub) {
    if (!titleBadge) return;
    spotNameEl.textContent = name;
    spotSubEl.textContent = sub;
  }

  // Build 1-7 landmark teleport cards dynamically
  const spotButtons = [];
  SPOTS.forEach((sp, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'paper-chip spot-chip';
    b.innerHTML = `<span class="key-badge">${sp.key}</span>${sp.name}`;
    b.addEventListener('click', () => {
      app.jumpToSpot(idx);
      syncUI();
      showSpotBanner(sp.name, sp.subtitle);
      showToast(`翻頁至「${sp.name}」`);
    });
    spotsContainer.appendChild(b);
    spotButtons.push(b);
  });

  function syncUI() {
    const st = app.getState();
    btnPlay.textContent = st.paused ? '▶ 繼續' : '⏸ 暫停';
    btnPlay.classList.toggle('active', st.paused);

    btnSpeed.textContent = `速度 ${st.speed.toFixed(1)}×`;
    btnMood.textContent = st.mood === 'dusk' ? `🌇 ${MOODS.dusk.name}` : `☀ ${MOODS.day.name}`;
    btnMood.classList.toggle('active', st.mood === 'dusk');

    const dof = DOF_LEVELS[st.dofIndex];
    btnDof.textContent = `移軸景深：${dof.label}`;
    btnDof.classList.toggle('active', dof.id !== 'off');

    btnQuality.textContent = `畫質：${QUALITY_LEVELS[st.quality].label}`;

    const cam = st.camState;
    if (cam.freeFly) {
      camLabelEl.textContent = '自由飛行模式';
    } else if (cam.pinnedSpot) {
      camLabelEl.textContent = `定點：${cam.pinnedSpot.name}`;
    } else {
      camLabelEl.textContent = CAMERA_PRESETS[cam.presetIndex].name;
    }

    btnAutoCam.classList.toggle('active', cam.autoCam);
    btnFreeFly.classList.toggle('active', cam.freeFly);
    flyHelpEl.classList.toggle('visible', cam.freeFly && !hudHidden);

    btnAmbient.classList.toggle('active', st.audio.ambientOn);
    btnAmbient.textContent = st.audio.ambientOn ? '🔊 紙藝音景：開' : '🔈 紙藝音景';
    btnPiano.classList.toggle('active', st.audio.pianoOn);
    btnPiano.textContent = st.audio.pianoOn ? '🎹 氈音鋼琴：開' : '🎹 氈音鋼琴';

    spotButtons.forEach((b, idx) => {
      b.classList.toggle('active', cam.pinnedSpot && cam.pinnedSpot.id === SPOTS[idx].id);
    });
  }

  function setHudHidden(hidden, hideReveal = false) {
    hudHidden = !!hidden;
    hudRoot.classList.toggle('is-hidden', hudHidden);
    btnReveal.classList.toggle('visible', hudHidden && !hideReveal);
    flyHelpEl.classList.toggle('visible', app.getState().camState.freeFly && !hudHidden);
  }

  function downloadScreenshot() {
    app.renderNow();
    const url = app.getCanvas().toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `beyond-the-blue-papercraft-${Date.now()}.png`;
    a.click();
    showToast('已擷取紙雕立體書明信片 (PNG)');
  }

  // Button click handlers
  btnPlay.addEventListener('click', () => { app.togglePause(); syncUI(); });
  btnSpeed.addEventListener('click', () => {
    speedIdx = (speedIdx + 1) % SPEEDS.length;
    app.setSpeed(SPEEDS[speedIdx]);
    syncUI();
  });
  btnMood.addEventListener('click', () => {
    const m = app.toggleMood();
    syncUI();
    showToast(`光影切換：${MOODS[m].name}`);
  });
  btnPopup.addEventListener('click', () => {
    app.replayPopup();
    showToast('重展立體書摺頁…');
  });
  btnDof.addEventListener('click', () => {
    const d = app.cycleDof();
    syncUI();
    showToast(`移軸微距景深：${d.label}`);
  });
  btnQuality.addEventListener('click', () => {
    const q = app.toggleQuality();
    syncUI();
    showToast(`渲染畫質：${QUALITY_LEVELS[q].label}`);
  });
  btnCamPrev.addEventListener('click', () => {
    const p = app.prevCamera();
    syncUI();
    showSpotBanner(p.name, p.desc);
  });
  btnCamNext.addEventListener('click', () => {
    const p = app.nextCamera();
    syncUI();
    showSpotBanner(p.name, p.desc);
  });
  btnAutoCam.addEventListener('click', () => {
    const on = app.toggleAutoCam();
    syncUI();
    showToast(on ? '自動移軸運鏡：開' : '自動移軸運鏡：關');
  });
  btnFreeFly.addEventListener('click', () => {
    const on = app.toggleFreeFly();
    syncUI();
    showToast(on ? '進入自由飛行 (WASD / Q / E / Shift)' : '返回移軸鏡頭');
  });
  btnAmbient.addEventListener('click', () => {
    const on = app.toggleAmbient();
    syncUI();
    showToast(on ? '開啟紙藝海風與木質輪軌聲' : '靜音環境音景');
  });
  btnPiano.addEventListener('click', () => {
    const on = app.togglePiano();
    syncUI();
    showToast(on ? '演奏溫柔氈音鋼琴' : '停止氈音鋼琴');
  });
  btnBgm.addEventListener('click', () => bgmInput.click());
  bgmInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const name = app.loadLocalBGM(file);
    syncUI();
    if (name) showToast(`播放自訂 BGM：${name}`);
  });
  btnShot.addEventListener('click', downloadScreenshot);
  btnHide.addEventListener('click', () => setHudHidden(true));
  btnReveal.addEventListener('click', () => setHudHidden(false));

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    const k = e.key;
    if (e.code === 'Space') {
      e.preventDefault();
      app.togglePause();
      syncUI();
    } else if (k === 't' || k === 'T') {
      const m = app.toggleMood();
      syncUI();
      showToast(`光影切換：${MOODS[m].name}`);
    } else if (k === 'r' || k === 'R') {
      app.replayPopup();
      showToast('重展立體書摺頁…');
    } else if (k === 'd' || k === 'D') {
      if (!app.getState().camState.freeFly) {
        const d = app.cycleDof();
        syncUI();
        showToast(`移軸微距景深：${d.label}`);
      }
    } else if (k === 'f' || k === 'F') {
      const on = app.toggleFreeFly();
      syncUI();
      showToast(on ? '進入自由飛行 (WASD / Q / E / Shift)' : '返回移軸鏡頭');
    } else if (k === 'h' || k === 'H') {
      setHudHidden(!hudHidden);
    } else if (k === 'p' || k === 'P') {
      downloadScreenshot();
    } else if (k === '[') {
      const p = app.prevCamera();
      syncUI();
      showSpotBanner(p.name, p.desc);
    } else if (k === ']') {
      const p = app.nextCamera();
      syncUI();
      showSpotBanner(p.name, p.desc);
    } else if (k >= '1' && k <= '7') {
      const idx = Number(k) - 1;
      app.jumpToSpot(idx);
      syncUI();
      showSpotBanner(SPOTS[idx].name, SPOTS[idx].subtitle);
      showToast(`翻頁至「${SPOTS[idx].name}」`);
    }
  });

  // Hide HUD immediately when ?capture is passed for clean screenshots
  const params = new URLSearchParams(window.location.search);
  if (params.has('capture')) {
    setHudHidden(true);
    btnReveal.classList.remove('visible');
  }

  syncUI();
  showSpotBanner('花蓮山海 · 藍皮紙雕立體書', '移軸微距視角 — 拖曳旋轉 · 滾輪縮放 · 1-7 跳轉地標');

  return { syncUI, setHudHidden, showToast };
}
