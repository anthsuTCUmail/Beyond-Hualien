import { CAMERA_PRESETS, LANDMARKS, SPEED_OPTIONS, QUALITY_TIERS } from './config.js';

// Minimalist Japanese-style Traditional Chinese HUD + mobile touch joystick + shortcuts
export function buildHud(actions) {
  const hudRoot = document.getElementById('hud');
  const camBar = document.getElementById('camera-pills');
  const tpBar = document.getElementById('teleport-pills');
  const speedBtn = document.getElementById('btn-speed');
  const pauseBtn = document.getElementById('btn-pause');
  const duskBtn = document.getElementById('btn-dusk');
  const soundBtn = document.getElementById('btn-sound');
  const flightBtn = document.getElementById('btn-flight');
  const autoCamBtn = document.getElementById('btn-autocam');
  const shotBtn = document.getElementById('btn-shot');
  const hideBtn = document.getElementById('btn-hide');
  const restoreBtn = document.getElementById('btn-restore-hud');
  const settingsBtn = document.getElementById('btn-settings');
  const settingsPanel = document.getElementById('settings-panel');
  const windRange = document.getElementById('range-wind');
  const windValue = document.getElementById('wind-val');
  const qualityBtn = document.getElementById('btn-quality');
  const bgmInput = document.getElementById('input-bgm');
  const bgmStatus = document.getElementById('bgm-status');
  const bgmClearBtn = document.getElementById('btn-bgm-clear');
  const landmarkBadge = document.getElementById('landmark-badge');
  const landmarkTitle = document.getElementById('landmark-title');
  const landmarkSub = document.getElementById('landmark-sub');
  const toastEl = document.getElementById('toast');
  const touchControls = document.getElementById('touch-controls');

  let hudHidden = false;
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 2200);
  }

  // Populate 6 camera preset pills
  const camButtons = CAMERA_PRESETS.map((preset, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pill';
    b.textContent = preset.name;
    b.title = preset.hint;
    b.addEventListener('click', () => actions.selectCamera(idx));
    camBar.appendChild(b);
    return b;
  });

  // Populate 7 landmark teleport chips
  const tpButtons = LANDMARKS.map((lm, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.innerHTML = `<span class="kbd">${lm.key}</span>${lm.name}`;
    b.addEventListener('click', () => actions.teleportLandmark(idx));
    tpBar.appendChild(b);
    return b;
  });

  // Top-right & bottom action bindings
  soundBtn.addEventListener('click', () => {
    const on = actions.toggleSound();
    updateSoundUI(on);
    showToast(on ? '音景已開啟：太平洋潮聲與輪軌節奏' : '音景已靜音');
  });

  duskBtn.addEventListener('click', () => {
    const isDusk = actions.toggleDusk();
    updateDuskUI(isDusk);
    showToast(isDusk ? '切換至：太平洋黃昏' : '切換至：盛夏湛藍');
  });

  pauseBtn.addEventListener('click', () => {
    const paused = actions.togglePause();
    updatePauseUI(paused);
    showToast(paused ? '列車已暫停（自由飛行仍可移動）' : '列車繼續巡航');
  });

  speedBtn.addEventListener('click', () => {
    const spd = actions.cycleSpeed();
    speedBtn.textContent = `${spd}×`;
    showToast(`巡航倍速：${spd}×`);
  });

  flightBtn.addEventListener('click', () => {
    const on = actions.toggleFlight();
    updateFlightUI(on);
    showToast(on ? '自由飛行模式（WASD 移動 · QE 升降 · 拖曳環顧）' : '返回跟車運鏡');
  });

  autoCamBtn.addEventListener('click', () => {
    const on = actions.toggleAutoCamera();
    updateAutoCamUI(on);
    showToast(on ? '自動運鏡巡禮已開啟' : '自動運鏡已關閉');
  });

  shotBtn.addEventListener('click', () => {
    actions.captureScreenshot();
    showToast('已儲存目前畫面截圖（PNG）');
  });

  settingsBtn.addEventListener('click', () => {
    const open = settingsPanel.classList.toggle('open');
    settingsBtn.classList.toggle('active', open);
  });

  windRange.addEventListener('input', () => {
    const v = parseFloat(windRange.value);
    windValue.textContent = `${Math.round(v * 100)}%`;
    actions.setWind(v);
  });

  qualityBtn.addEventListener('click', () => {
    const tierKey = actions.toggleQuality();
    updateQualityUI(tierKey);
    showToast(`畫質分級：${QUALITY_TIERS[tierKey].label}`);
  });

  bgmInput.addEventListener('change', () => {
    const file = bgmInput.files?.[0];
    if (!file) return;
    const name = actions.loadBgm(file);
    bgmStatus.textContent = name || '尚未選取本機音檔';
    bgmClearBtn.hidden = !name;
    updateSoundUI(true);
    showToast(`本機 BGM 播放中：${name}`);
  });

  bgmClearBtn.addEventListener('click', () => {
    actions.clearBgm();
    bgmInput.value = '';
    bgmStatus.textContent = '僅本機播放，不上傳任何檔案';
    bgmClearBtn.hidden = true;
    showToast('已停止本機 BGM');
  });

  function setHudHidden(hidden) {
    hudHidden = hidden;
    hudRoot.classList.toggle('hidden-hud', hudHidden);
    restoreBtn.hidden = !hudHidden;
    if (hudHidden) settingsPanel.classList.remove('open');
  }

  hideBtn.addEventListener('click', () => setHudHidden(true));
  restoreBtn.addEventListener('click', () => setHudHidden(false));

  // Global keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const key = e.key;
    if (key === ' ') {
      e.preventDefault();
      const paused = actions.togglePause();
      updatePauseUI(paused);
    } else if (key === 't' || key === 'T') {
      const isDusk = actions.toggleDusk();
      updateDuskUI(isDusk);
      showToast(isDusk ? '切換至：太平洋黃昏' : '切換至：盛夏湛藍');
    } else if (key === 'f' || key === 'F') {
      const on = actions.toggleFlight();
      updateFlightUI(on);
      showToast(on ? '自由飛行模式（WASD · QE · Shift · 拖曳視角）' : '返回跟車運鏡');
    } else if (key === '[') {
      actions.stepCamera(-1);
    } else if (key === ']') {
      actions.stepCamera(1);
    } else if (key === 'h' || key === 'H') {
      setHudHidden(!hudHidden);
    } else if (key === 'p' || key === 'P') {
      actions.captureScreenshot();
      showToast('已儲存目前畫面截圖（PNG）');
    } else if (key >= '1' && key <= '7') {
      const idx = parseInt(key, 10) - 1;
      actions.teleportLandmark(idx);
    }
  });

  // Mobile landscape virtual joystick & altitude buttons for Free Flight
  const joyBase = document.getElementById('joy-base');
  const joyKnob = document.getElementById('joy-knob');
  const btnAscend = document.getElementById('btn-ascend');
  const btnDescend = document.getElementById('btn-descend');
  let joyPointerId = null;

  function updateJoy(clientX, clientY) {
    const rect = joyBase.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.38;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    actions.setVirtualMove(dx / maxR, -dy / maxR, undefined);
  }

  joyBase?.addEventListener('pointerdown', (e) => {
    joyPointerId = e.pointerId;
    joyBase.setPointerCapture(e.pointerId);
    updateJoy(e.clientX, e.clientY);
  });
  joyBase?.addEventListener('pointermove', (e) => {
    if (e.pointerId !== joyPointerId) return;
    updateJoy(e.clientX, e.clientY);
  });
  const resetJoy = (e) => {
    if (e.pointerId !== joyPointerId) return;
    joyPointerId = null;
    joyKnob.style.transform = 'translate(0px, 0px)';
    actions.setVirtualMove(0, 0, undefined);
  };
  joyBase?.addEventListener('pointerup', resetJoy);
  joyBase?.addEventListener('pointercancel', resetJoy);

  const bindAltBtn = (el, val) => {
    el?.addEventListener('pointerdown', () => actions.setVirtualMove(0, 0, val));
    el?.addEventListener('pointerup', () => actions.setVirtualMove(0, 0, 0));
    el?.addEventListener('pointercancel', () => actions.setVirtualMove(0, 0, 0));
  };
  bindAltBtn(btnAscend, 1);
  bindAltBtn(btnDescend, -1);

  // UI state sync methods
  function updateCameraUI(activeIdx, isFlight) {
    camButtons.forEach((b, i) => b.classList.toggle('active', !isFlight && i === activeIdx));
  }

  function updateFlightUI(isFlight) {
    flightBtn.classList.toggle('active', isFlight);
    flightBtn.textContent = isFlight ? '自由飛行中 (F)' : '自由飛行 (F)';
    const isCoarse = matchMedia('(pointer: coarse)').matches || window.innerWidth < 920;
    touchControls.hidden = !(isFlight && isCoarse);
  }

  function updateDuskUI(isDusk) {
    duskBtn.textContent = isDusk ? '太平洋黃昏 (T)' : '盛夏湛藍 (T)';
    duskBtn.classList.toggle('dusk-mode', isDusk);
  }

  function updatePauseUI(paused) {
    pauseBtn.textContent = paused ? '繼續 (Space)' : '暫停 (Space)';
    pauseBtn.classList.toggle('active', paused);
  }

  function updateSoundUI(on) {
    soundBtn.textContent = on ? '音景：開' : '音景：靜音';
    soundBtn.classList.toggle('active', on);
  }

  function updateAutoCamUI(on) {
    autoCamBtn.classList.toggle('active', on);
    autoCamBtn.textContent = on ? '開啟' : '關閉';
  }

  function updateQualityUI(tierKey) {
    qualityBtn.textContent = `畫質：${QUALITY_TIERS[tierKey].label}`;
  }

  let currentBadgeId = '';
  function updateLandmarkBadge(landmark) {
    if (!landmark) {
      if (currentBadgeId !== '') {
        currentBadgeId = '';
        landmarkBadge.classList.remove('visible');
      }
      return;
    }
    if (landmark.id !== currentBadgeId) {
      currentBadgeId = landmark.id;
      landmarkTitle.textContent = `${landmark.name} · ${landmark.en}`;
      landmarkSub.textContent = landmark.subtitle;
    }
    landmarkBadge.classList.add('visible');
  }

  function updateSpeedUI(speed) {
    speedBtn.textContent = `${speed}×`;
  }

  function setActiveTeleport(idx) {
    tpButtons.forEach((b, i) => b.classList.toggle('active', i === idx));
  }

  return {
    updateCameraUI,
    updateFlightUI,
    updateDuskUI,
    updatePauseUI,
    updateSoundUI,
    updateAutoCamUI,
    updateQualityUI,
    updateLandmarkBadge,
    updateSpeedUI,
    setActiveTeleport,
    showToast
  };
}
