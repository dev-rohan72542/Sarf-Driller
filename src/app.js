/* The Root Foundry — game logic.
   A cozy Arabic morphology word-minting game. No frameworks, no backend. */
(function () {
  'use strict';

  const C = window.FOUNDRY_CONTENT;
  const { PATTERNS, PATTERN_ORDER, SHIFTS, ORDERS, RUSH, TIPS } = C;
  const SARF = window.SARF_DATA || null;
  const { getIcon } = window.FOUNDRY_ICONS;
  const audio = new window.FoundryAudio();

  const SHIFT_BY_ID = Object.fromEntries(SHIFTS.map((s) => [s.id, s]));
  const SHIFT_INDEX = Object.fromEntries(SHIFTS.map((s, i) => [s.id, i]));
  const ORDER_BY_ID = Object.fromEntries(ORDERS.map((o) => [o.id, o]));
  const CORE_ORDERS = ORDERS.filter((o) => SHIFT_BY_ID[o.shiftId] && SHIFT_BY_ID[o.shiftId].kind === 'core');
  const ORDERS_BY_SHIFT = {};
  SHIFTS.forEach((s) => { ORDERS_BY_SHIFT[s.id] = ORDERS.filter((o) => o.shiftId === s.id); });
  PATTERN_ORDER.forEach((id) => { PATTERNS[id]._shiftIndex = SHIFT_INDEX[PATTERNS[id].introShift]; });

  const SAVE_KEY = 'root-foundry-save-v1';
  const SAVE_DEFAULT = { version: 1, coins: 0, solvedWords: {}, shifts: {}, rushBest: 0, muted: false };
  const TOTAL_ORDERS = ORDERS.length;
  const SLOT_ROLES = ['ف', 'ع', 'ل'];
  const MOLD_TABS = ['Mold I', 'Mold II', 'Mold III'];
  const RUSH_PENALTY_MS = 3000;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 50;
  const CELEBRATION = { storyAuto: 3700, rushResume: 720, revealDelay: 380 };

  let els = {};
  let save = loadSave();
  let suppressClick = false;
  let lastTick = performance.now();
  let lastRushWholeSecond = null;
  let lastRushLabel = '';
  let rushRAF = 0;
  let speechVoices = [];
  let speechAvailable = false;

  const ui = {
    screen: 'boot',
    rush: false,
    shiftId: 'shift-1',
    currentOrderId: null,
    orderIndex: 0,
    moldOptions: [],
    selectedMoldId: null,
    slugs: [],
    placements: [null, null, null],
    selectedSlugId: null,
    melted: false,
    phase: 'playing', // playing | celebrating | failing
    gears: 3,
    streak: 0,
    bestStreak: 0,
    coinsEarned: 0,
    hintsUsed: 0,
    hintShown: false,
    rushTicks: 0,
    rushRecent: [],
    rushRemaining: RUSH.seconds * 1000,
    rushRunning: false,
    paused: false,
    lastFeedback: '',
    lastSolvedOrderId: null,
    freshSolvedIds: [],
    justFilledSlot: null,
    justReturnedSlugId: null,
    activeModalType: null,
    modalCloseable: true,
    lastFocus: null,
    revealTimer: null,
    advanceTimer: null,
    advancePending: false,
    pendingFailTimer: null,
    drag: null,
    // Sarf chart & PWA state
    chartTab: 'matrix',
    chartMatrixRoot: 'f3l',
    chartConjRoot: 'f3l',
    chartSearch: '',
    chartGameOnly: false,
    chartQuiz: false,
    chartCompact: false,
    chartRevealed: new Set(),
    inspected: null,
    deferredInstallPrompt: null,
  };

  function haptic(kind) {
    if (save.muted || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    try {
      if (kind === 'tap') navigator.vibrate(10);
      else if (kind === 'place') navigator.vibrate(16);
      else if (kind === 'melt') navigator.vibrate([22, 30, 35]);
      else if (kind === 'success') navigator.vibrate([18, 28, 32]);
      else if (kind === 'wrong') navigator.vibrate([45, 35, 45]);
    } catch (_) { /* ignore */ }
  }

  /* ── Small helpers ─────────────────────────────────────────────── */
  function pad2(n) { return String(n).padStart(2, '0'); }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));
  }

  function normalizeAr(value) { return String(value || '').normalize('NFC'); }

  function rootDisplay(root) { return Array.from(root).join(' '); }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function assembleWord(pattern, letters) {
    const raw = pattern.tokens.map((token) => {
      if (token.type === 'fixed') return token.text;
      return normalizeAr(letters[token.index] || '') + token.suffix;
    }).join('');
    return normalizeAr(raw);
  }

  function formatTime(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
  }

  function starsHTML(count, extraClass) {
    let html = '';
    for (let i = 0; i < 3; i++) {
      html += `<span class="star-icon${i < count ? ' is-filled' : ''}${extraClass ? ' ' + extraClass : ''}">${getIcon('star')}</span>`;
    }
    return html;
  }

  function focusSoon(selector) {
    requestAnimationFrame(() => {
      const el = document.querySelector(selector);
      if (el && !el.disabled) el.focus({ preventScroll: true });
    });
  }

  function isEditable() {
    return ui.screen === 'game' && ui.phase === 'playing' && !ui.melted && !ui.paused && !ui.activeModalType;
  }

  function currentOrder() {
    return ui.currentOrderId ? ORDER_BY_ID[ui.currentOrderId] : null;
  }

  function currentShift() {
    return SHIFT_BY_ID[ui.shiftId] || null;
  }

  function getStoryOrders() {
    return ORDERS_BY_SHIFT[ui.shiftId] || [];
  }

  /* ── Save data ─────────────────────────────────────────────────── */
  function loadSave() {
    const base = { ...SAVE_DEFAULT, solvedWords: {}, shifts: {} };
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      return {
        version: 1,
        coins: Number.isFinite(Number(parsed.coins)) ? Math.max(0, Number(parsed.coins)) : 0,
        solvedWords: parsed.solvedWords && typeof parsed.solvedWords === 'object' ? parsed.solvedWords : {},
        shifts: parsed.shifts && typeof parsed.shifts === 'object' ? parsed.shifts : {},
        rushBest: Number.isFinite(Number(parsed.rushBest)) ? Math.max(0, Number(parsed.rushBest)) : 0,
        muted: !!parsed.muted,
      };
    } catch (_) {
      return base;
    }
  }

  function persist() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (_) {
      /* Storage can be blocked in sandboxed previews; the game still works for this session. */
    }
  }

  function hasProgress() {
    return Object.keys(save.shifts).some((id) => save.shifts[id] && save.shifts[id].completed) ||
      Object.keys(save.solvedWords).length > 0 || save.rushBest > 0;
  }

  function isShiftCompleted(shiftId) {
    return !!(save.shifts[shiftId] && save.shifts[shiftId].completed);
  }

  function isShiftUnlocked(shiftId) {
    if (shiftId === 'rush') return isShiftCompleted('twist');
    const index = SHIFT_INDEX[shiftId];
    if (index == null) return false;
    if (index === 0) return true;
    return isShiftCompleted(SHIFTS[index - 1].id);
  }

  function getMintedCount() {
    return ORDERS.reduce((total, order) => total + (save.solvedWords[order.id] ? 1 : 0), 0);
  }

  function getStarTotal() {
    return SHIFTS.reduce((total, shift) => total + ((save.shifts[shift.id] && save.shifts[shift.id].bestStars) || 0), 0);
  }

  function recordShiftResult(shiftId, result) {
    const prev = save.shifts[shiftId] || { completed: false, bestStars: 0, bestCoins: 0, plays: 0 };
    save.shifts[shiftId] = {
      completed: prev.completed || !!result.completed,
      bestStars: Math.max(prev.bestStars || 0, result.stars || 0),
      bestCoins: Math.max(prev.bestCoins || 0, result.coins || 0),
      plays: (prev.plays || 0) + 1,
    };
    persist();
  }

  /* ── Audio button, speech, toasts ──────────────────────────────── */
  function syncSoundButton() {
    const muted = !!save.muted;
    audio.setMuted(muted);
    els.soundIcon.innerHTML = getIcon(muted ? 'soundOff' : 'soundOn');
    els.soundBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    els.soundBtn.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
    els.soundBtn.title = muted ? 'Unmute sound' : 'Mute sound';
  }

  function toggleSound() {
    save.muted = !save.muted;
    persist();
    syncSoundButton();
    if (!save.muted) audio.select();
  }

  function refreshSpeech() {
    if (!('speechSynthesis' in window)) {
      speechVoices = [];
      speechAvailable = false;
      return;
    }
    try {
      speechVoices = window.speechSynthesis.getVoices() || [];
      speechAvailable = speechVoices.some((voice) => /^ar\b|^ar[-_]/i.test(voice.lang || ''));
    } catch (_) {
      speechVoices = [];
      speechAvailable = false;
    }
  }

  function speakWord(text) {
    if (!('speechSynthesis' in window)) {
      toast('Speech is not available in this browser.');
      return;
    }
    refreshSpeech();
    if (!speechAvailable) {
      toast('No Arabic voice is installed on this device.');
      return;
    }
    try {
      const utterance = new window.SpeechSynthesisUtterance(text);
      const voice = speechVoices.find((v) => /^ar\b|^ar[-_]/i.test(v.lang || ''));
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = 'ar-SA';
      }
      utterance.rate = 0.72;
      utterance.pitch = 1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch (_) {
      toast('Speech is not available right now.');
    }
  }

  function toast(message, duration = 2300) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    els.toastRegion.appendChild(el);
    window.setTimeout(() => {
      el.classList.add('is-out');
      window.setTimeout(() => el.remove(), 260);
    }, duration);
  }

  /* ── Derived HUD values ────────────────────────────────────────── */
  const FLOW_MAX_STORY = 5;
  const FLOW_MAX_RUSH = 9;

  function currentFlow() {
    const cap = ui.rush ? FLOW_MAX_RUSH : FLOW_MAX_STORY;
    return Math.min(1 + ui.streak, cap);
  }

  function getDiscoveredPatterns() {
    const set = new Set();
    ORDERS.forEach((order) => {
      if (save.solvedWords[order.id]) set.add(order.patternId);
    });
    return set;
  }

  /* ── DOM cache ─────────────────────────────────────────────────── */
  function cacheEls() {
    const ids = [
      'flowChip', 'flowIcon', 'flowValue', 'gearsChip', 'gearsValue', 'timerChip', 'timerIcon', 'timerValue',
      'coinsChip', 'coinIcon', 'coinsValue', 'codexBtn', 'codexIcon', 'soundBtn', 'soundIcon', 'pauseBtn', 'pauseIcon',
      'mapScreen', 'continueBtn', 'continueLabel', 'continueIcon', 'heroChartBtn', 'heroChartIcon', 'howToBtn', 'howToIcon', 'heroStats', 'shiftGrid',
      'gameScreen', 'shiftBanner', 'ticket', 'machine', 'machineStatus', 'moldRack', 'pressShell', 'gaugeDial',
      'pressMoldName', 'pressWord', 'livePreview', 'steamBurst', 'foundryNote', 'slugTray', 'slugHelp', 'meltBtn',
      'meltIcon', 'resetBtn', 'resetIcon', 'forgeBtn', 'mintReveal', 'familyPanel', 'familyCount', 'familyLead',
      'familyTree', 'familyFoot', 'rushPanel', 'rushScore', 'rushRing', 'rushTimeBig', 'rushBest', 'rushMinted',
      'rushFlow', 'rushRecent', 'tipIcon', 'tipText', 'toastRegion', 'modalRoot', 'dragGhost', 'brandBtn',
      'chartBtn', 'chartIcon', 'installBtn', 'installIcon',
      'chartScreen', 'chartStats', 'chartToolbar', 'chartRootGroup', 'chartSearchIcon', 'chartSearchInput',
      'chartGameOnlyBtn', 'chartFilterIcon', 'chartQuizBtn', 'chartQuizIcon', 'chartDensityBtn', 'chartLegend',
      'chartBody', 'chartInspector', 'inspectorWord', 'inspectorMeta', 'inspectorGloss', 'inspectorNote',
      'inspectorHearBtn', 'inspectorHearIcon', 'inspectorCloseBtn', 'inspectorCloseIcon',
      'bottomNav', 'bnavMapIcon', 'bnavPlayIcon', 'bnavChartIcon', 'bnavCodexIcon',
    ];
    els = {};
    ids.forEach((id) => { els[id] = document.getElementById(id); });
  }

  function initStaticIcons() {
    els.flowIcon.innerHTML = getIcon('flow');
    els.coinIcon.innerHTML = getIcon('coin');
    els.timerIcon.innerHTML = getIcon('clock');
    els.codexIcon.innerHTML = getIcon('book');
    els.chartIcon.innerHTML = getIcon('chart');
    els.installIcon.innerHTML = getIcon('download');
    els.heroChartIcon.innerHTML = getIcon('chart');
    els.pauseIcon.innerHTML = getIcon('pause');
    els.howToIcon.innerHTML = getIcon('pattern');
    els.resetIcon.innerHTML = getIcon('reset');
    els.meltIcon.innerHTML = getIcon('melt');
    els.tipIcon.innerHTML = getIcon('hint');
    els.chartSearchIcon.innerHTML = getIcon('search');
    els.chartFilterIcon.innerHTML = getIcon('pattern');
    els.chartQuizIcon.innerHTML = getIcon('eyeOff');
    els.inspectorHearIcon.innerHTML = getIcon('soundOn');
    els.inspectorCloseIcon.innerHTML = getIcon('close');
    els.bnavMapIcon.innerHTML = getIcon('map');
    els.bnavPlayIcon.innerHTML = getIcon('forge');
    els.bnavChartIcon.innerHTML = getIcon('chart');
    els.bnavCodexIcon.innerHTML = getIcon('book');
    syncSoundButton();
  }

  function bumpChip(el) {
    if (!el) return;
    el.classList.remove('is-bumped');
    void el.offsetWidth;
    el.classList.add('is-bumped');
    window.setTimeout(() => el.classList.remove('is-bumped'), 460);
  }

  function updateHudVisibility() {
    const showGameHud = ui.screen === 'game';
    els.flowChip.hidden = !showGameHud;
    els.gearsChip.hidden = !showGameHud || ui.rush;
    els.timerChip.hidden = !showGameHud || !ui.rush;
    if (els.chartBtn) els.chartBtn.classList.toggle('is-active', ui.screen === 'chart');
    syncBottomNav();
  }

  function syncBottomNav() {
    if (!els.bottomNav) return;
    els.bottomNav.querySelectorAll('.bottom-nav-btn').forEach((btn) => {
      const target = btn.dataset.nav;
      const active = (target === 'map' && ui.screen === 'map') ||
        (target === 'play' && ui.screen === 'game') ||
        (target === 'chart' && ui.screen === 'chart');
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });
  }

  function renderHUD(opts = {}) {
    els.flowValue.textContent = `×${currentFlow()}`;
    els.coinsValue.textContent = String(save.coins);

    let gearsHtml = '';
    for (let i = 0; i < 3; i++) {
      const lost = i >= ui.gears;
      const losing = opts.losingGear === i ? ' is-losing' : '';
      gearsHtml += `<span class="gear-dot${lost ? ' is-lost' : ''}${losing}">${getIcon('gear')}</span>`;
    }
    els.gearsValue.innerHTML = gearsHtml;
    els.gearsValue.setAttribute('aria-label', `${ui.gears} of 3 gears left`);

    const inGame = ui.screen === 'game';
    els.flowChip.classList.toggle('is-hot', inGame && ui.streak > 0 && ui.phase === 'playing');
    if (opts.bumpFlow) bumpChip(els.flowChip);
    if (opts.bumpCoins) bumpChip(els.coinsChip);
  }

  /* ── Map screen ────────────────────────────────────────────────── */
  function getNextTarget() {
    for (const shift of SHIFTS) {
      if (isShiftUnlocked(shift.id) && !isShiftCompleted(shift.id)) {
        return { kind: shift.kind, id: shift.id };
      }
    }
    return { kind: 'rush', id: 'rush' };
  }

  function moldChipsForShift(shift) {
    if (shift.kind === 'twist') {
      const ids = [];
      ORDERS_BY_SHIFT[shift.id].forEach((o) => { if (!ids.includes(o.patternId)) ids.push(o.patternId); });
      const chips = ids.map((pid) => `<span class="mold-chip" lang="ar" dir="rtl">${PATTERNS[pid].name}</span>`);
      chips.push('<span class="mold-chip"><span class="mold-chip-tag">MELT</span> <span lang="ar" dir="rtl">أَذِبْ</span></span>');
      return chips.join('');
    }
    return shift.newPatterns.map((pid) => `<span class="mold-chip" lang="ar" dir="rtl">${PATTERNS[pid].name}</span>`).join('');
  }

  function shiftCardHTML(shift, nextTarget) {
    const unlocked = isShiftUnlocked(shift.id);
    const completed = isShiftCompleted(shift.id);
    const stats = save.shifts[shift.id] || {};
    const bestStars = stats.bestStars || 0;
    const isNext = unlocked && !completed && nextTarget.id === shift.id;
    const isTwist = shift.kind === 'twist';

    let ribbon = '';
    if (!unlocked) ribbon = '<span class="shift-card-ribbon">Locked</span>';
    else if (completed) ribbon = '<span class="shift-card-ribbon is-done">Done</span>';
    else if (isNext) ribbon = '<span class="shift-card-ribbon is-next">Next</span>';

    let status = `${shift.orderCount || 5} rounds · Ready`;
    if (!unlocked) {
      const prev = SHIFTS[SHIFT_INDEX[shift.id] - 1];
      status = prev ? `Finish “${prev.title}” to unlock` : 'Locked';
    } else if (completed) {
      status = `Best ${bestStars}/3 stars · ${shift.orderCount || 5} rounds`;
    } else if (isNext) {
      status = `Next up · ${shift.orderCount || 5} rounds`;
    }

    const classes = ['shift-card'];
    if (isTwist) classes.push('shift-card--twist');
    if (!unlocked) classes.push('is-locked');
    if (isNext) classes.push('is-current');
    const aria = `${shift.title}, shift ${shift.number}. ${unlocked ? (completed ? `Completed, best ${bestStars} of 3 stars.` : 'Unlocked.') : 'Locked.'}`;
    const roots = shift.roots.map((r) => `<span class="root-pill" lang="ar" dir="rtl">${rootDisplay(r)}</span>`).join('');
    const stars = starsHTML(bestStars);

    return `<button class="${classes.join(' ')}" type="button" data-shift-id="${shift.id}" ${unlocked ? '' : 'disabled'} aria-label="${esc(aria)}">
      <span class="shift-card-top">
        <span class="shift-badge"><span class="shift-badge-kicker">${isTwist ? 'Twist shift' : 'Shift'}</span><strong>${shift.number}</strong></span>
        ${ribbon}
        <span class="shift-card-stars" aria-hidden="true">${stars}</span>
      </span>
      <span class="shift-card-roots">${roots}</span>
      <span class="shift-card-title">${esc(shift.title)}</span>
      <span class="shift-card-blurb">${esc(shift.blurb)}</span>
      <span class="shift-card-molds">${moldChipsForShift(shift)}</span>
      <span class="shift-card-foot">
        <span class="shift-card-status">${esc(status)}</span>
        <span class="shift-card-go" aria-hidden="true">${getIcon('arrowRight')}</span>
      </span>
    </button>`;
  }

  function rushCardHTML(nextTarget) {
    const unlocked = isShiftUnlocked('rush');
    const hasBest = save.rushBest > 0;
    const isNext = unlocked && nextTarget.id === 'rush' && !hasBest;
    let ribbon = '';
    if (!unlocked) ribbon = '<span class="shift-card-ribbon">Locked</span>';
    else if (isNext) ribbon = '<span class="shift-card-ribbon is-next">New</span>';
    else if (hasBest) ribbon = '<span class="shift-card-ribbon is-done">Record</span>';

    const status = !unlocked ? 'Finish The Melt to unlock' : hasBest ? `Best ${save.rushBest} coins` : 'No record yet';
    const classes = ['shift-card', 'shift-card--rush'];
    if (!unlocked) classes.push('is-locked');
    if (isNext) classes.push('is-current');
    const aria = `Rush Hour, sixty seconds. ${!unlocked ? 'Locked — finish The Melt to unlock.' : hasBest ? `Unlocked. Best ${save.rushBest} coins.` : 'Unlocked.'}`;

    return `<button class="${classes.join(' ')}" type="button" data-shift-id="rush" ${unlocked ? '' : 'disabled'} aria-label="${esc(aria)}">
      <span class="shift-card-top">
        <span class="shift-badge"><span class="shift-badge-kicker">Bonus shift</span><strong>60s</strong></span>
        ${ribbon}
      </span>
      <span class="shift-card-title">Rush Hour</span>
      <span class="shift-card-blurb">${esc(RUSH.blurb)} Wrong turns cost 3 seconds instead of a gear — mint as many words as you can before the furnace cools.</span>
      <span class="shift-card-molds">
        <span class="mold-chip">Every mold you know</span>
        <span class="mold-chip">Flow up to ×${FLOW_MAX_RUSH}</span>
      </span>
      <span class="shift-card-foot">
        <span class="shift-card-status">${esc(status)}</span>
        <span class="shift-card-go" aria-hidden="true">${getIcon('arrowRight')}</span>
      </span>
    </button>`;
  }

  function renderMap() {
    const minted = getMintedCount();
    els.heroStats.innerHTML = `
      <div class="stat-card"><span class="stat-value">${minted} / ${TOTAL_ORDERS}</span><span class="stat-label">Words minted</span></div>
      <div class="stat-card"><span class="stat-value">${getStarTotal()} / ${SHIFTS.length * 3}</span><span class="stat-label">Brass stars</span></div>
      <div class="stat-card"><span class="stat-value">${save.rushBest || '—'}</span><span class="stat-label">Rush best</span></div>`;

    const target = getNextTarget();
    const allShiftsDone = SHIFTS.every((s) => isShiftCompleted(s.id));
    els.continueLabel.textContent = !hasProgress() ? 'Start forging' : (target.kind === 'rush' && allShiftsDone ? 'Enter Rush Hour' : 'Continue forging');
    els.continueIcon.innerHTML = getIcon(hasProgress() ? 'play' : 'arrowRight');

    els.shiftGrid.innerHTML = SHIFTS.map((shift) => shiftCardHTML(shift, target)).join('') + rushCardHTML(target);
  }

  /* ── Screen switching ──────────────────────────────────────────── */
  function clearGameTimers() {
    if (ui.revealTimer) { clearTimeout(ui.revealTimer); ui.revealTimer = null; }
    if (ui.advanceTimer) { clearTimeout(ui.advanceTimer); ui.advanceTimer = null; }
    if (ui.pendingFailTimer) { clearTimeout(ui.pendingFailTimer); ui.pendingFailTimer = null; }
    ui.advancePending = false;
  }

  function rotateTip() {
    if (!TIPS.length) return;
    const order = currentOrder();
    let index = 0;
    if (order) {
      const shift = SHIFT_BY_ID[order.shiftId];
      index = (SHIFT_INDEX[order.shiftId] || 0) + ui.orderIndex;
      if (shift && shift.kind === 'twist') index = TIPS.length - 1 - (ui.orderIndex % 2);
    }
    els.tipText.textContent = TIPS[Math.abs(index) % TIPS.length];
  }

  function showMap() {
    clearGameTimers();
    stopDrag();
    hideMintReveal();
    ui.rushRunning = false;
    ui.rush = false;
    ui.paused = false;
    ui.phase = 'idle';
    ui.screen = 'map';
    ui.currentOrderId = null;
    els.gameScreen.hidden = true;
    els.chartScreen.hidden = true;
    els.mapScreen.hidden = false;
    els.pauseBtn.hidden = true;
    updateHudVisibility();
    renderMap();
    renderHUD();
    try { if (location.hash === '#chart') history.replaceState(null, '', '#map'); } catch (_) { /* ignore */ }
    window.scrollTo(0, 0);
  }

  function showChart(opts = {}) {
    clearGameTimers();
    stopDrag();
    hideMintReveal();
    if (ui.activeModalType) closeModal({ silent: true });
    ui.rushRunning = false;
    ui.rush = false;
    ui.paused = false;
    ui.phase = 'idle';
    ui.screen = 'chart';
    ui.currentOrderId = null;
    if (opts.tab) ui.chartTab = opts.tab;
    els.mapScreen.hidden = true;
    els.gameScreen.hidden = true;
    els.chartScreen.hidden = false;
    els.pauseBtn.hidden = true;
    updateHudVisibility();
    renderHUD();
    renderChart();
    try { history.replaceState(null, '', '#chart'); } catch (_) { /* ignore */ }
    window.scrollTo(0, 0);
  }

  /* ── Starting shifts ───────────────────────────────────────────── */
  function resetRunState() {
    clearGameTimers();
    stopDrag();
    hideMintReveal();
    if (ui.activeModalType) closeModal({ silent: true });
    els.ticket.classList.remove('is-celebrating');
    ui.paused = false;
    ui.phase = 'playing';
    ui.gears = 3;
    ui.streak = 0;
    ui.bestStreak = 0;
    ui.coinsEarned = 0;
    ui.hintsUsed = 0;
    ui.freshSolvedIds = [];
    ui.runSolvedIds = [];
    ui.lastSolvedOrderId = null;
    ui.currentOrderId = null;
    ui.orderIndex = 0;
    ui.moldOptions = [];
    ui.selectedMoldId = null;
    ui.slugs = [];
    ui.placements = [null, null, null];
    ui.selectedSlugId = null;
    ui.melted = false;
    ui.hintShown = false;
    ui.lastFeedback = '';
    ui.lastFeedbackKind = null;
    ui.jammedKind = null;
    ui.jammedSlots = [];
    ui.justFilledSlot = null;
    ui.justReturnedSlugId = null;
    ui.rushScore = 0;
    ui.rushMinted = 0;
    ui.rushRecent = [];
  }

  function startShift(shiftId, opts = {}) {
    if (shiftId === 'rush') { startRush(opts); return; }
    const shift = SHIFT_BY_ID[shiftId];
    if (!shift || !isShiftUnlocked(shiftId)) return;

    resetRunState();
    ui.screen = 'game';
    ui.rush = false;
    ui.rushRunning = false;
    ui.shiftId = shiftId;
    els.mapScreen.hidden = true;
    els.chartScreen.hidden = true;
    els.gameScreen.hidden = false;
    els.pauseBtn.hidden = false;
    els.familyPanel.hidden = false;
    els.rushPanel.hidden = true;
    els.rushPanel.classList.remove('is-low');
    updateHudVisibility();
    renderHUD();
    rotateTip();
    window.scrollTo(0, 0);

    const orders = getStoryOrders();
    loadOrder(orders[0], 0);
    audio.select();

    if (opts.skipIntro) {
      focusSoon('.mold-card:not(:disabled)');
    } else {
      openIntroModal(shift);
    }
  }

  function pickRushOrder() {
    let pool = CORE_ORDERS.filter((o) => o.id !== ui.currentOrderId);
    if (!pool.length) pool = CORE_ORDERS.slice();
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function startRush(opts = {}) {
    if (!isShiftUnlocked('rush')) return;
    resetRunState();
    ui.screen = 'game';
    ui.rush = true;
    ui.rushRunning = true;
    ui.shiftId = 'rush';
    ui.rushRemaining = RUSH.seconds * 1000;
    lastRushWholeSecond = null;
    lastRushLabel = '';
    els.mapScreen.hidden = true;
    els.chartScreen.hidden = true;
    els.gameScreen.hidden = false;
    els.pauseBtn.hidden = false;
    els.familyPanel.hidden = true;
    els.rushPanel.hidden = false;
    els.rushPanel.classList.remove('is-low');
    updateHudVisibility();
    renderHUD();
    updateRushTimerUI(true);
    renderRushPanel();
    rotateTip();
    window.scrollTo(0, 0);
    loadNextRushOrder(true);
    audio.select();
    lastTick = performance.now();
    if (rushRAF) cancelAnimationFrame(rushRAF);
    rushRAF = requestAnimationFrame(rushFrame);
  }

  function loadOrder(order, index) {
    if (ui.advanceTimer) { clearTimeout(ui.advanceTimer); ui.advanceTimer = null; }
    if (ui.revealTimer) { clearTimeout(ui.revealTimer); ui.revealTimer = null; }
    ui.advancePending = false;
    hideMintReveal();

    ui.currentOrderId = order.id;
    ui.orderIndex = index;
    ui.moldOptions = shuffle([order.patternId, ...order.distractors.map((d) => d.id)]);
    ui.selectedMoldId = null;
    const letters = order.slugLetters || Array.from(order.root);
    ui.slugs = shuffle(letters.map((letter, i) => ({ id: `s${i}`, letter, homeIndex: i })));
    ui.placements = [null, null, null];
    ui.selectedSlugId = null;
    ui.melted = false;
    ui.phase = 'playing';
    ui.hintShown = false;
    ui.lastFeedback = '';
    ui.lastFeedbackKind = null;
    ui.jammedKind = null;
    ui.jammedSlots = [];
    ui.justFilledSlot = null;
    ui.justReturnedSlugId = null;
    ui.lastSolvedOrderId = null;

    els.ticket.classList.remove('is-celebrating');
    renderBanner();
    renderTicket();
    renderFamily();
    renderMachine();
    rotateTip();
    if (ui.rush) renderRushPanel();
  }

  function loadNextRushOrder(focusMold) {
    if (!ui.rush || !ui.rushRunning) return;
    const order = pickRushOrder();
    loadOrder(order, ui.rushMinted);
    if (focusMold) focusSoon('.mold-card:not(:disabled)');
  }

  /* ── Shift banner & ticket ─────────────────────────────────────── */
  function renderBanner() {
    if (ui.rush) {
      els.shiftBanner.innerHTML = `<div class="shift-banner-main">
          <span class="shift-kicker">Bonus shift</span>
          <span class="shift-title-wrap"><span class="shift-name">Rush Hour</span></span>
        </div>
        <div class="shift-banner-progress"><span class="progress-label">Minted ${ui.rushMinted} · Flow ×${currentFlow()}</span></div>`;
      return;
    }
    const shift = currentShift();
    if (!shift) return;
    const orders = getStoryOrders();
    const pips = orders.map((_, i) => {
      const cls = i === ui.orderIndex ? ' is-current' : (i < ui.orderIndex ? ' is-done' : '');
      return `<span class="order-pip${cls}"></span>`;
    }).join('');
    const roots = (shift.roots || []).map((r) => `<span class="root-badge"><span class="root-badge-kicker">Root</span><span class="root-badge-letters" lang="ar" dir="rtl">${rootDisplay(r)}</span></span>`).join('');
    const kicker = shift.kind === 'twist' ? 'Twist shift' : `Shift ${shift.number}`;
    els.shiftBanner.innerHTML = `<div class="shift-banner-main">
        <span class="shift-kicker">${kicker}</span>
        <span class="shift-title-wrap"><span class="shift-name">${esc(shift.title)}</span></span>
        <div class="root-badges">${roots}</div>
      </div>
      <div class="shift-banner-progress">
        <span class="progress-label">Order ${Math.min(ui.orderIndex + 1, orders.length)} of ${orders.length}</span>
        <div class="order-pips" role="img" aria-label="Order ${Math.min(ui.orderIndex + 1, orders.length)} of ${orders.length}">${pips}</div>
      </div>`;
  }

  function renderTicket() {
    const order = currentOrder();
    if (!order) return;
    const shift = currentShift();
    const orders = getStoryOrders();
    const total = orders.length;
    const meta = ui.rush
      ? '<span class="ticket-number">Rush order</span><span>Fresh commission</span>'
      : `<span class="ticket-number">№ ${pad2(ui.orderIndex + 1)} / ${pad2(total)}</span><span>Commission ticket</span><span>· ${esc(shift ? shift.title : '')}</span>`;

    let hintHtml = '';
    if (!ui.rush && ui.hintShown) {
      let hintText = esc(order.hint);
      if (order.meltHint) hintText += `<br><strong>Melt tip:</strong> ${esc(order.meltHint)}`;
      hintHtml = `<p class="ticket-hint" id="ticketHint" tabindex="-1"><strong>Foundry hint:</strong> ${hintText}</p>`;
    }

    const hintSide = ui.rush
      ? '<div class="ticket-side is-hidden"></div>'
      : `<div class="ticket-side${ui.hintShown ? ' is-hidden' : ''}">
          <button class="btn btn-hint" id="hintBtn" type="button" title="Show a free hint for this ticket">${getIcon('hint')}<span>Hint</span></button>
        </div>`;

    const celebrating = ui.phase === 'celebrating' && !ui.rush;
    els.ticket.classList.toggle('is-celebrating', celebrating);
    els.ticket.innerHTML = `
      <div class="ticket-icon" aria-hidden="true">${getIcon(order.icon)}</div>
      <div class="ticket-body">
        <div class="ticket-meta">${meta}</div>
        <h2 class="ticket-clue">${esc(order.clue)}</h2>
        ${hintHtml}
        <p class="ticket-reaction">${esc(order.reaction)}</p>
      </div>
      ${hintSide}`;
  }

  /* ── Word family tree & rush ledger ────────────────────────────── */
  function renderFamily() {
    if (ui.rush) return;
    const shift = currentShift();
    if (!shift) return;
    const orders = getStoryOrders();
    const groups = [];
    const byRoot = {};
    orders.forEach((order, i) => {
      if (!byRoot[order.root]) {
        byRoot[order.root] = { root: order.root, items: [] };
        groups.push(byRoot[order.root]);
      }
      byRoot[order.root].items.push({ order, index: i });
    });

    const solvedInShift = orders.filter((o) => save.solvedWords[o.id]).length;
    els.familyCount.textContent = `${solvedInShift} / ${orders.length}`;
    els.familyLead.textContent = shift.kind === 'twist'
      ? 'Each melted word grows a new leaf on its root’s family tree — even a weak or doubled root can take root here.'
      : 'Each minted word becomes a leaf on its root’s family tree. Watch the family branch out as you fill the shift.';

    els.familyTree.innerHTML = groups.map((group) => {
      const compact = group.items.length === 1 ? ' is-compact' : '';
      const leaves = group.items.map(({ order, index }) => {
        if (save.solvedWords[order.id]) {
          const fresh = order.id === ui.lastSolvedOrderId ? ' is-fresh' : '';
          return `<div class="word-leaf is-solved${fresh}">
              <span class="leaf-dot" aria-hidden="true"></span>
              <div class="leaf-copy">
                <span class="leaf-word" lang="ar" dir="rtl">${esc(order.word)}</span>
                <span class="leaf-gloss">${esc(order.gloss)}</span>
              </div>
              <span class="leaf-pattern" lang="ar" dir="rtl">${PATTERNS[order.patternId].name}</span>
            </div>`;
        }
        return `<div class="word-leaf is-unsolved">
            <span class="leaf-dot" aria-hidden="true"></span>
            <div class="leaf-copy">
              <span class="leaf-unsolved-mark"><span class="leaf-bud" aria-hidden="true">${group.items.length > 1 ? index + 1 : '·'}</span><span>${esc(order.gloss)} — not yet minted</span></span>
            </div>
          </div>`;
      }).join('');
      return `<section class="root-tree${compact}" aria-label="Root ${rootDisplay(group.root)} word family">
          <div class="root-hub">
            <span class="root-hub-kicker">Root</span>
            <span class="root-hub-letters" lang="ar" dir="rtl">${rootDisplay(group.root)}</span>
          </div>
          <div class="root-stem" aria-hidden="true"></div>
          <div class="word-leaves">${leaves}</div>
        </section>`;
    }).join('');

    const minted = getMintedCount();
    const pct = Math.round((minted / TOTAL_ORDERS) * 100);
    els.familyFoot.innerHTML = `
      <div class="collection-meter"><span>Whole foundry collection</span><strong>${minted} / ${TOTAL_ORDERS}</strong></div>
      <div class="meter" role="progressbar" aria-label="Words minted across the foundry" aria-valuemin="0" aria-valuemax="${TOTAL_ORDERS}" aria-valuenow="${minted}"><i style="width:${pct}%"></i></div>`;
  }

  function renderRushPanel() {
    if (!ui.rush) return;
    els.rushScore.textContent = String(ui.rushScore);
    els.rushBest.textContent = String(Math.max(save.rushBest, ui.rushScore));
    els.rushMinted.textContent = String(ui.rushMinted);
    els.rushFlow.textContent = `×${currentFlow()}`;
    els.rushRecent.innerHTML = ui.rushRecent.slice(0, 12).map((entry, i) => {
      const fresh = i === 0 ? ' style="border-color: var(--brass-dark); background: var(--brass-pale);"' : '';
      return `<li${fresh}><span class="recent-word" lang="ar" dir="rtl">${esc(entry.word)}</span><span class="recent-gloss">${esc(entry.gloss)}</span><span class="recent-gain">+${entry.gain}</span></li>`;
    }).join('');
    renderBanner();
  }

  /* ── Rush clock ────────────────────────────────────────────────── */
  function updateRushTimerUI() {
    if (!ui.rush) return;
    const total = RUSH.seconds * 1000;
    const remaining = Math.max(0, Math.min(total, ui.rushRemaining));
    const frac = remaining / total;
    els.rushRing.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - frac));
    const low = remaining <= 10000;
    els.rushPanel.classList.toggle('is-low', low);
    els.timerChip.classList.toggle('is-danger', low);
    const label = formatTime(remaining);
    if (label !== lastRushLabel) {
      lastRushLabel = label;
      els.timerValue.textContent = label;
      els.rushTimeBig.textContent = label;
    }
  }

  function rushFrame(now) {
    if (!ui.rushRunning) { rushRAF = 0; return; }
    const dt = Math.min(Math.max(0, now - lastTick), 250);
    lastTick = now;
    if (!ui.paused && !ui.activeModalType) {
      ui.rushRemaining -= dt;
      if (ui.rushRemaining <= 0) {
        ui.rushRemaining = 0;
        updateRushTimerUI();
        finishRush();
        return;
      }
      updateRushTimerUI();
      const sec = Math.ceil(ui.rushRemaining / 1000);
      if (sec !== lastRushWholeSecond) {
        lastRushWholeSecond = sec;
        if (sec > 0 && sec <= 10) audio.tick();
      }
    }
    rushRAF = requestAnimationFrame(rushFrame);
  }

  function finishRush() {
    if (!ui.rush) return;
    if (!ui.rushRunning && ui.phase === 'done') return;
    ui.rushRunning = false;
    if (rushRAF) { cancelAnimationFrame(rushRAF); rushRAF = 0; }
    if (ui.advanceTimer) { clearTimeout(ui.advanceTimer); ui.advanceTimer = null; }
    if (ui.revealTimer) { clearTimeout(ui.revealTimer); ui.revealTimer = null; }
    ui.advancePending = false;
    ui.phase = 'done';
    ui.selectedSlugId = null;
    stopDrag();
    const score = ui.rushScore;
    const newBest = score > save.rushBest;
    if (newBest) save.rushBest = score;
    recordShiftResult('rush', { completed: true, stars: 0, coins: score });
    persist();
    renderMachine();
    audio.timeUp();
    if (newBest && score > 0) {
      window.setTimeout(() => { if (ui.screen === 'game' && ui.rush) audio.win(); }, 500);
    }
    openRushSummaryModal({ score, minted: ui.rushMinted, newBest });
  }

  /* ── Machine state helpers ─────────────────────────────────────── */
  function slugById(id) {
    for (const slug of ui.slugs) if (slug.id === id) return slug;
    return null;
  }

  function slotOf(slugId) { return ui.placements.indexOf(slugId); }

  function allPlaced() { return ui.placements.every(Boolean); }

  function placedLetters() {
    return ui.placements.map((id) => {
      const slug = slugById(id);
      return slug ? slug.letter : '';
    });
  }

  function assembledNaive() {
    const pattern = PATTERNS[ui.selectedMoldId];
    if (!pattern || !allPlaced()) return '';
    return assembleWord(pattern, placedLetters());
  }

  function isMeltReady() {
    const order = currentOrder();
    if (!order || !order.naiveWord || ui.rush || ui.melted) return false;
    if (!ui.selectedMoldId || ui.selectedMoldId !== order.patternId || !allPlaced()) return false;
    return assembledNaive() === normalizeAr(order.naiveWord);
  }

  function clearErrorState() {
    ui.lastFeedbackKind = null;
    ui.lastFeedback = '';
    ui.jammedKind = null;
    ui.jammedSlots = [];
  }

  function computeStatus() {
    if (!ui.rush && ui.phase === 'celebrating') return { text: 'Word minted!', cls: ' is-ready' };
    if (ui.rush && ui.phase === 'celebrating') return { text: 'Minted! Next ticket coming up…', cls: ' is-ready' };
    if (ui.phase === 'failing') return { text: 'The press has stalled…', cls: ' is-warn' };
    if (ui.phase === 'done') return { text: ui.rush ? 'Time is up!' : 'Shift complete', cls: '' };
    if (!ui.selectedMoldId) return { text: 'Choose a mold', cls: '' };
    if (ui.lastFeedbackKind === 'error') {
      return { text: ui.rush ? 'Press jammed — 3 seconds lost' : 'Press jammed — adjust and retry', cls: ' is-warn' };
    }
    if (ui.melted) return { text: 'Melted and stable — pull the lever!', cls: ' is-ready' };
    if (isMeltReady()) return { text: 'Unstable! Pull أَذِبْ / MELT first', cls: ' is-melt' };
    if (!allPlaced()) return { text: 'Fit the root letters', cls: '' };
    return { text: 'Ready to forge — pull the lever', cls: ' is-ready' };
  }

  function gaugeAngle() {
    const order = currentOrder();
    if (order && !ui.rush && ui.phase === 'celebrating') return '86deg';
    if (ui.phase === 'failing' || ui.phase === 'done') return '-74deg';
    if (ui.lastFeedbackKind === 'error') return '-46deg';
    if (!ui.selectedMoldId) return '-72deg';
    if (ui.melted) return '68deg';
    if (isMeltReady()) return '36deg';
    if (!allPlaced()) return '-16deg';
    return '52deg';
  }

  /* ── Machine rendering ─────────────────────────────────────────── */
  function renderMolds() {
    const locked = ui.phase !== 'playing' || ui.melted;
    els.moldRack.innerHTML = ui.moldOptions.map((pid, i) => {
      const pattern = PATTERNS[pid];
      const selected = ui.selectedMoldId === pid;
      const jammed = ui.lastFeedbackKind === 'error' && ui.jammedKind === 'mold' && selected;
      const cls = `mold-card${selected ? ' is-selected' : ''}${jammed ? ' is-jammed' : ''}`;
      return `<button class="${cls}" type="button" data-mold-id="${pid}" aria-pressed="${selected ? 'true' : 'false'}" ${locked ? 'disabled' : ''}>
          <span class="mold-card-tab">${MOLD_TABS[i]}</span>
          <span class="mold-pattern" lang="ar" dir="rtl">${pattern.name}</span>
          <span class="mold-card-hint">${esc(pattern.meaning)}</span>
        </button>`;
    }).join('');
  }

  function renderPress() {
    const order = currentOrder();
    const pattern = ui.selectedMoldId ? PATTERNS[ui.selectedMoldId] : null;
    const celebrating = ui.phase === 'celebrating';
    const showFinal = !!order && (celebrating || ui.melted);

    els.pressMoldName.textContent = pattern ? pattern.name : '';

    let wordHtml = '';
    if (showFinal) {
      wordHtml = `<span class="melted-word" lang="ar" dir="rtl">${esc(order.word)}</span>`;
    } else if (!pattern) {
      wordHtml = SLOT_ROLES.map((role, index) => `<button class="press-socket" type="button" data-slot="${index}" disabled aria-label="Pattern socket ${role} — choose a mold first"><span class="socket-role" aria-hidden="true">${role}</span></button>`).join('');
    } else {
      const canEdit = ui.phase === 'playing';
      wordHtml = pattern.tokens.map((token) => {
        if (token.type === 'fixed') {
          return `<span class="press-token is-fixed" aria-hidden="true">${esc(token.text)}</span>`;
        }
        const slotIndex = token.index;
        const slug = slugById(ui.placements[slotIndex]);
        const letter = slug ? slug.letter : '';
        const role = SLOT_ROLES[slotIndex];
        const isJammed = ui.lastFeedbackKind === 'error' && ui.jammedKind === 'root' && ui.jammedSlots.includes(slotIndex);
        const cls = `press-socket${slug ? ' is-filled' : ''}${isJammed ? ' is-jammed' : ''}${ui.justFilledSlot === slotIndex ? ' just-filled' : ''}`;
        let aria;
        if (slug) aria = `Socket ${role}, holds root letter ${letter}. Activate to return it to the tray.`;
        else if (ui.selectedSlugId) aria = `Socket ${role}, empty. Activate to place the selected letter here.`;
        else aria = `Socket ${role}, empty. Select a root slug first.`;
        return `<button class="${cls}" type="button" data-slot="${slotIndex}" aria-label="${esc(aria)}" ${canEdit ? '' : 'disabled'}>
            <span class="socket-role" aria-hidden="true">${role}</span>
            <span class="socket-glyph" lang="ar" dir="rtl">${esc(letter)}</span>
          </button>`;
      }).join('');
    }
    ui.justFilledSlot = null;

    els.pressWord.className = `press-word${ui.selectedSlugId ? ' has-selection' : ''}${showFinal ? ' is-melted' : ''}`;
    els.pressWord.innerHTML = wordHtml;

    // Live preview beneath the press.
    let previewHtml = '';
    let previewCls = 'live-preview';
    if (celebrating && order) {
      previewHtml = `<span class="preview-tag">Minted</span><span class="preview-word" lang="ar" dir="rtl">${esc(order.word)}</span><span>— ${esc(order.gloss)}</span>`;
    } else if (ui.melted && order) {
      previewCls += ' is-melted-preview';
      previewHtml = `<span class="preview-tag">Melted</span><span class="preview-word" lang="ar" dir="rtl">${esc(order.word)}</span><span>— pull the lever to mint it.</span>`;
    } else if (!pattern) {
      previewHtml = '<span class="preview-tag">Press idle</span><span>Pick the mold whose job matches the ticket.</span>';
    } else if (allPlaced() && order) {
      const naive = assembledNaive();
      if (order.naiveWord) {
        previewHtml = `<span class="preview-tag">Naive shape</span><span class="preview-word" lang="ar" dir="rtl">${esc(naive)}</span><span>— is the metal stable?</span>`;
      } else {
        previewHtml = `<span class="preview-tag">Press preview</span><span class="preview-word" lang="ar" dir="rtl">${esc(naive)}</span><span>— pull the lever to forge.</span>`;
      }
    } else {
      const filled = ui.placements.filter(Boolean).length;
      const remaining = 3 - filled;
      const guide = remaining === 1 ? 'One more socket to fill.' : `Fill ${remaining === 3 ? 'all three sockets' : remaining + ' more sockets'} to see the word take shape.`;
      previewHtml = `<span class="preview-tag">Preview</span><span>${guide}</span>`;
    }
    els.livePreview.className = previewCls;
    els.livePreview.innerHTML = previewHtml;

    els.gaugeDial.style.setProperty('--needle', gaugeAngle());
  }

  function renderSlugs() {
    const locked = ui.phase !== 'playing' || ui.melted;
    const justReturned = ui.justReturnedSlugId;
    ui.justReturnedSlugId = null;
    els.slugTray.innerHTML = ui.slugs.map((slug) => {
      if (slotOf(slug.id) !== -1) return '<div class="slug-well is-empty" aria-hidden="true"></div>';
      const selected = ui.selectedSlugId === slug.id;
      const cls = `slug${selected ? ' is-selected' : ''}${justReturned === slug.id ? ' just-returned' : ''}`;
      const aria = `Root letter ${slug.letter}. ${selected ? 'Selected — now choose its socket.' : 'Select to place in a socket.'}`;
      return `<div class="slug-well">
          <button class="${cls}" type="button" data-slug-id="${slug.id}" aria-pressed="${selected ? 'true' : 'false'}" aria-label="${esc(aria)}" ${locked ? 'disabled' : ''}>
            <span class="slug-letter" lang="ar" dir="rtl">${esc(slug.letter)}</span>
          </button>
        </div>`;
    }).join('');
  }

  function renderNote() {
    let kind = ui.lastFeedbackKind;
    let html = ui.lastFeedback || '';
    const order = currentOrder();
    if (!html && ui.phase === 'playing' && isMeltReady() && order && order.meltHint) {
      kind = 'melt';
      html = `<strong>Unstable metal!</strong> ${esc(order.meltHint)}`;
    }
    if (!html) {
      els.foundryNote.hidden = true;
      els.foundryNote.className = 'foundry-note';
      els.foundryNote.innerHTML = '';
      return;
    }
    let cls = '';
    let icon = 'steam';
    if (kind === 'error') { cls = ' is-error'; icon = 'alert'; }
    else if (kind === 'melt') { cls = ' is-melt'; icon = 'melt'; }
    else if (kind === 'success') { cls = ' is-success'; icon = 'check'; }
    els.foundryNote.className = `foundry-note${cls}`;
    els.foundryNote.innerHTML = `<span class="note-icon" aria-hidden="true">${getIcon(icon)}</span><span class="note-text">${html}</span>`;
    els.foundryNote.hidden = false;
  }

  function renderControls() {
    const order = currentOrder();
    const playing = ui.phase === 'playing';
    const armed = isMeltReady();

    const showMelt = !ui.rush && !!(order && order.naiveWord);
    els.meltBtn.hidden = !showMelt;
    if (showMelt) {
      els.meltBtn.className = `btn btn-melt${ui.melted ? ' is-done' : (armed && playing ? ' is-armed' : '')}`;
      els.meltBtn.disabled = !playing || ui.melted;
      els.meltBtn.setAttribute('aria-label', ui.melted
        ? 'Melted — the word is stable and ready to forge'
        : armed ? 'Melt the word — stabilize the weak or doubled letters before forging'
          : 'Melt lever — it glows when the mold and root form an unstable word');
    }

    els.resetBtn.disabled = !playing || ui.melted || (!ui.placements.some(Boolean) && !ui.selectedSlugId);
    els.forgeBtn.disabled = !(playing && ui.selectedMoldId && allPlaced());

    if (ui.melted) els.slugHelp.textContent = 'The letters have melted into their final shape.';
    else if (ui.selectedSlugId) els.slugHelp.textContent = 'Now tap the socket where this letter belongs — or drag it there.';
    else els.slugHelp.textContent = 'Drag a slug into its socket — or tap a slug, then tap a socket.';
  }

  function renderMachine() {
    renderMolds();
    renderPress();
    renderSlugs();
    renderControls();
    const status = computeStatus();
    els.machineStatus.className = `machine-status${status.cls}`;
    els.machineStatus.textContent = status.text;
    renderNote();
  }

  /* ── Placement & controls ──────────────────────────────────────── */
  function focusAfterPlacement() {
    if (!isEditable()) return;
    if (allPlaced()) { focusSoon('#forgeBtn:not(:disabled)'); return; }
    const firstSlug = els.slugTray.querySelector('.slug:not(:disabled)');
    if (firstSlug) { focusSoon(`.slug[data-slug-id="${firstSlug.dataset.slugId}"]`); return; }
    const emptySlot = ui.placements.findIndex((p) => !p);
    if (emptySlot !== -1) focusSoon(`.press-socket[data-slot="${emptySlot}"]:not(:disabled)`);
  }

  function placeSlugInSocket(slugId, slot, opts = {}) {
    if (!isEditable()) return;
    if (!slugById(slugId) || slot < 0 || slot > 2) return;
    const fromSlot = ui.placements.indexOf(slugId);
    if (fromSlot === slot) return;
    const occupant = ui.placements[slot];
    if (fromSlot !== -1) {
      // Swap with whatever sat in the target socket (or simply move).
      ui.placements[fromSlot] = occupant || null;
      ui.placements[slot] = slugId;
      ui.justReturnedSlugId = null;
    } else {
      if (occupant) ui.justReturnedSlugId = occupant;
      ui.placements[slot] = slugId;
    }
    ui.selectedSlugId = null;
    ui.justFilledSlot = slot;
    clearErrorState();
    audio.place();
    haptic('place');
    renderMachine();
    if (opts.focus === 'flow') focusAfterPlacement();
    else if (opts.focusSelector) focusSoon(opts.focusSelector);
  }

  function returnSlugToTray(slugId, opts = {}) {
    if (!isEditable()) return;
    const slot = ui.placements.indexOf(slugId);
    if (slot === -1) return;
    ui.placements[slot] = null;
    ui.selectedSlugId = null;
    ui.justReturnedSlugId = slugId;
    ui.justFilledSlot = null;
    clearErrorState();
    audio.returnSlug();
    renderMachine();
    if (opts.focusSlug) focusSoon(`.slug[data-slug-id="${slugId}"]`);
  }

  function onMoldClick(pid) {
    if (blockedByDrag() || !isEditable()) return;
    if (!PATTERNS[pid] || !ui.moldOptions.includes(pid)) return;
    if (ui.selectedMoldId === pid) return;
    ui.selectedMoldId = pid;
    ui.selectedSlugId = null;
    ui.justFilledSlot = null;
    clearErrorState();
    audio.select();
    renderMachine();
    if (allPlaced()) focusSoon('#forgeBtn:not(:disabled)');
    else focusSoon('#slugTray .slug:not(:disabled)');
  }

  function onSlugClick(slugId) {
    if (blockedByDrag() || !isEditable()) return;
    if (!slugById(slugId) || slotOf(slugId) !== -1) return;
    if (ui.selectedSlugId === slugId) {
      ui.selectedSlugId = null;
      audio.returnSlug();
      renderMachine();
      focusSoon(`.slug[data-slug-id="${slugId}"]`);
      return;
    }
    ui.selectedSlugId = slugId;
    audio.pick();
    renderMachine();
    const emptySlot = ui.placements.findIndex((p) => !p);
    if (emptySlot !== -1) focusSoon(`.press-socket[data-slot="${emptySlot}"]:not(:disabled)`);
    else focusSoon(`.slug[data-slug-id="${slugId}"]`);
  }

  function onSocketClick(slot) {
    if (blockedByDrag() || !isEditable()) return;
    if (!Number.isInteger(slot) || slot < 0 || slot > 2) return;
    const existing = ui.placements[slot];
    if (existing) { returnSlugToTray(existing, { focusSlug: true }); return; }
    if (!ui.selectedSlugId) {
      toast('Tap a root slug first, then tap its socket.');
      return;
    }
    placeSlugInSocket(ui.selectedSlugId, slot, { focus: 'flow' });
  }

  function onReset() {
    if (blockedByDrag() || !isEditable()) return;
    if (!ui.placements.some(Boolean) && !ui.selectedSlugId) return;
    ui.placements = [null, null, null];
    ui.selectedSlugId = null;
    ui.justFilledSlot = null;
    ui.justReturnedSlugId = null;
    clearErrorState();
    audio.returnSlug();
    renderMachine();
    focusSoon('#slugTray .slug:not(:disabled)');
  }

  function onMelt() {
    if (blockedByDrag() || !isEditable()) return;
    const order = currentOrder();
    if (!order || !order.naiveWord) return;
    if (!isMeltReady()) {
      audio.tick();
      toast('Nothing to melt yet — the metal is stable.');
      return;
    }
    ui.melted = true;
    ui.selectedSlugId = null;
    ui.justFilledSlot = null;
    ui.justReturnedSlugId = null;
    clearErrorState();
    ui.lastFeedbackKind = 'melt';
    ui.lastFeedback = `The letters settled: <strong lang="ar" dir="rtl">${esc(order.naiveWord)}</strong> melted into <strong lang="ar" dir="rtl">${esc(order.word)}</strong>. Pull the lever to mint it.`;
    audio.melt();
    haptic('melt');
    steamBurst();
    renderMachine();
    focusSoon('#forgeBtn:not(:disabled)');
  }

  function canPullLever() {
    return ui.screen === 'game' && ui.phase === 'playing' && !ui.paused && !ui.activeModalType;
  }

  function onForge() {
    if (blockedByDrag() || !canPullLever()) return;
    const order = currentOrder();
    if (!order) return;
    const pattern = ui.selectedMoldId ? PATTERNS[ui.selectedMoldId] : null;
    if (!pattern || !allPlaced()) return;

    const letters = placedLetters();
    const naive = assembleWord(pattern, letters);

    if (ui.selectedMoldId !== order.patternId) {
      const distractor = order.distractors.find((d) => d.id === ui.selectedMoldId);
      const feedback = distractor
        ? distractor.feedback
        : `${pattern.name} does not fit this ticket. ${pattern.longMeaning}.`;
      registerFail('mold', esc(feedback), []);
      return;
    }

    if (ui.melted) { handleSuccess(); return; }

    if (order.naiveWord && naive === normalizeAr(order.naiveWord)) {
      ui.lastFeedbackKind = 'melt';
      ui.lastFeedback = `<strong>Not yet — the metal is unstable!</strong> ${esc(order.meltHint)}`;
      audio.tick();
      renderMachine();
      focusSoon('#meltBtn:not(:disabled)');
      return;
    }

    if (naive !== normalizeAr(order.word)) {
      const wrongSlots = [0, 1, 2].filter((i) => {
        const slug = slugById(ui.placements[i]);
        return !slug || slug.homeIndex !== i;
      });
      const feedback = `The mold <strong lang="ar" dir="rtl">${pattern.name}</strong> is right, but the root letters are out of order. Each root letter belongs in its own socket: first in <strong lang="ar" dir="rtl">ف</strong>, second in <strong lang="ar" dir="rtl">ع</strong>, third in <strong lang="ar" dir="rtl">ل</strong>.`;
      registerFail('root', feedback, wrongSlots);
      return;
    }

    handleSuccess();
  }

  function onHint() {
    if (ui.rush || !isEditable() || ui.hintShown) return;
    ui.hintShown = true;
    ui.hintsUsed += 1;
    audio.select();
    renderTicket();
    focusSoon('#ticketHint');
  }

  /* ── Validation outcomes ───────────────────────────────────────── */
  function registerFail(kind, feedbackHtml, wrongSlots) {
    if (ui.phase !== 'playing') return;
    ui.streak = 0;
    ui.selectedSlugId = null;
    ui.lastFeedbackKind = 'error';
    ui.jammedKind = kind;
    ui.jammedSlots = Array.isArray(wrongSlots) ? wrongSlots.slice() : [];

    if (ui.rush) {
      ui.rushRemaining = Math.max(0, ui.rushRemaining - RUSH_PENALTY_MS);
      ui.lastFeedback = `${feedbackHtml} <strong>−3 seconds.</strong>`;
      audio.wrong();
      haptic('wrong');
      updateRushTimerUI();
      bumpChip(els.timerChip);
      renderHUD();
      renderRushPanel();
      renderMachine();
      if (ui.rushRemaining <= 0) { finishRush(); return; }
      if (kind === 'mold') focusSoon(`.mold-card[data-mold-id="${ui.selectedMoldId}"]`);
      else if (ui.jammedSlots.length) focusSoon(`.press-socket[data-slot="${ui.jammedSlots[0]}"]:not(:disabled)`);
      return;
    }

    ui.lastFeedback = feedbackHtml;
    const lostIndex = ui.gears - 1;
    ui.gears = Math.max(0, ui.gears - 1);
    audio.wrong();
    haptic('wrong');
    bumpChip(els.gearsChip);
    renderHUD({ losingGear: lostIndex });

    if (ui.gears <= 0) {
      stallShift();
      return;
    }

    renderMachine();
    if (kind === 'mold') focusSoon(`.mold-card[data-mold-id="${ui.selectedMoldId}"]`);
    else if (ui.jammedSlots.length) focusSoon(`.press-socket[data-slot="${ui.jammedSlots[0]}"]:not(:disabled)`);
    else focusSoon('#forgeBtn:not(:disabled)');
  }

  function stallShift() {
    if (ui.phase === 'failing' || ui.phase === 'done') return;
    ui.phase = 'failing';
    ui.selectedSlugId = null;
    stopDrag();
    const shift = currentShift();
    if (shift) recordShiftResult(shift.id, { completed: false, stars: 0, coins: ui.coinsEarned });
    renderMachine();
    window.setTimeout(() => { if (ui.screen === 'game' && !ui.rush) audio.fail(); }, 240);
    if (ui.pendingFailTimer) clearTimeout(ui.pendingFailTimer);
    ui.pendingFailTimer = window.setTimeout(() => {
      ui.pendingFailTimer = null;
      if (ui.screen === 'game' && ui.phase === 'failing' && !ui.rush) openFailModal();
    }, 950);
  }

  function handleSuccess() {
    const order = currentOrder();
    if (!order) return;
    const wasFresh = !save.solvedWords[order.id];
    if (wasFresh) {
      save.solvedWords[order.id] = true;
      ui.freshSolvedIds.push(order.id);
    }
    if (!ui.runSolvedIds.includes(order.id)) ui.runSolvedIds.push(order.id);

    const flow = currentFlow();
    const earned = 10 * flow;
    save.coins += earned;
    ui.coinsEarned += earned;
    ui.streak += 1;
    ui.bestStreak = Math.max(ui.bestStreak, ui.streak);
    ui.lastSolvedOrderId = order.id;
    ui.selectedSlugId = null;
    ui.jammedKind = null;
    ui.jammedSlots = [];
    ui.lastFeedbackKind = 'success';
    ui.lastFeedback = `<strong>Minted!</strong> <strong lang="ar" dir="rtl">${esc(order.word)}</strong> — ${esc(order.gloss)}. +${earned} coins at Flow ×${flow}.`;
    ui.phase = 'celebrating';

    if (ui.rush) {
      ui.rushScore += earned;
      ui.rushMinted += 1;
      ui.rushRecent.unshift({ word: order.word, gloss: order.gloss, gain: earned, flow });
      if (ui.rushRecent.length > 30) ui.rushRecent.length = 30;
    }
    persist();

    audio.success();
    haptic('success');
    steamBurst();
    renderHUD({ bumpFlow: true, bumpCoins: true });

    if (ui.rush) {
      renderRushPanel();
      renderMachine();
      flyCoin(els.pressShell, els.coinsChip);
      scheduleAdvance(CELEBRATION.rushResume);
    } else {
      els.ticket.classList.add('is-celebrating');
      const side = els.ticket.querySelector('.ticket-side');
      if (side) side.classList.add('is-hidden');
      renderFamily();
      renderMachine();
      scheduleReveal(order, earned, flow, wasFresh);
    }
  }

  /* ── Celebration, reveal & advancing ───────────────────────────── */
  function hideMintReveal() {
    if (!els.mintReveal) return;
    els.mintReveal.hidden = true;
    els.mintReveal.innerHTML = '';
  }

  function openMintReveal(order, earned, flow, wasFresh) {
    const pattern = PATTERNS[order.patternId];
    const isLast = ui.orderIndex + 1 >= getStoryOrders().length;
    const duration = CELEBRATION.storyAuto - CELEBRATION.revealDelay;
    const kicker = wasFresh ? 'New leaf on the family tree' : 'Re-minted for practice';
    const nextLabel = isLast ? 'Finish shift' : 'Next order';
    els.mintReveal.innerHTML = `<div class="mint-card">
        <span class="mint-stamp">Minted</span>
        <span class="mint-kicker">${kicker}</span>
        <div class="mint-word" lang="ar" dir="rtl">${esc(order.word)}</div>
        <div class="mint-gloss">${esc(order.gloss)}</div>
        <div class="mint-meta">
          <span class="mint-chip"><span lang="ar" dir="rtl">${pattern.name}</span> · ${esc(pattern.meaning)}</span>
          <span class="mint-chip">Root <span lang="ar" dir="rtl">${rootDisplay(order.root)}</span></span>
          <span class="mint-chip is-gain">${getIcon('coin')} +${earned} coins · Flow ×${flow}</span>
        </div>
        <div class="mint-actions">
          <button class="btn btn-hear" type="button" data-mint-action="hear">${getIcon('soundOn')} Hear it</button>
          <button class="btn btn-next" type="button" data-mint-action="next">${nextLabel} ${getIcon('arrowRight')}</button>
        </div>
        <div class="mint-auto" aria-hidden="true"><i style="animation-duration:${duration}ms"></i></div>
      </div>`;
    els.mintReveal.hidden = false;
    focusSoon('#mintReveal [data-mint-action="next"]');
    window.setTimeout(() => {
      if (!els.mintReveal.hidden) flyCoin(els.mintReveal.querySelector('.mint-chip.is-gain'), els.coinsChip);
    }, 150);
  }

  function scheduleReveal(order, earned, flow, wasFresh) {
    if (ui.revealTimer) clearTimeout(ui.revealTimer);
    ui.revealTimer = window.setTimeout(() => {
      ui.revealTimer = null;
      if (ui.screen !== 'game' || ui.rush || ui.phase !== 'celebrating') return;
      if (ui.paused || ui.activeModalType) { scheduleReveal(order, earned, flow, wasFresh); return; }
      openMintReveal(order, earned, flow, wasFresh);
      scheduleAdvance(CELEBRATION.storyAuto - CELEBRATION.revealDelay);
    }, CELEBRATION.revealDelay);
  }

  function scheduleAdvance(delay) {
    ui.advancePending = true;
    if (ui.advanceTimer) clearTimeout(ui.advanceTimer);
    const tick = () => {
      if (!ui.advancePending) return;
      if (ui.screen !== 'game' || ui.phase !== 'celebrating') { ui.advancePending = false; return; }
      if (ui.paused || ui.activeModalType) {
        ui.advanceTimer = window.setTimeout(tick, 250);
        return;
      }
      ui.advanceTimer = null;
      ui.advancePending = false;
      advanceAfterCelebration();
    };
    ui.advanceTimer = window.setTimeout(tick, delay);
  }

  function advanceNow() {
    if (!ui.advancePending || ui.screen !== 'game' || ui.phase !== 'celebrating') return;
    if (ui.paused || ui.activeModalType) return;
    ui.advancePending = false;
    if (ui.advanceTimer) { clearTimeout(ui.advanceTimer); ui.advanceTimer = null; }
    advanceAfterCelebration();
  }

  function advanceAfterCelebration() {
    if (ui.screen !== 'game') return;
    if (ui.rush) {
      if (ui.rushRunning) loadNextRushOrder(true);
      return;
    }
    hideMintReveal();
    const orders = getStoryOrders();
    if (ui.orderIndex + 1 >= orders.length) { completeShift(); return; }
    loadOrder(orders[ui.orderIndex + 1], ui.orderIndex + 1);
    focusSoon('.mold-card:not(:disabled)');
  }

  function completeShift() {
    const shift = currentShift();
    if (!shift) return;
    clearGameTimers();
    hideMintReveal();
    stopDrag();
    const stars = Math.max(0, Math.min(3, ui.gears));
    const coins = ui.coinsEarned;
    recordShiftResult(shift.id, { completed: true, stars, coins });
    ui.phase = 'done';
    ui.selectedSlugId = null;
    els.ticket.classList.remove('is-celebrating');
    renderMachine();
    renderHUD();
    renderFamily();
    audio.win();
    openSummaryModal(shift, { stars, coins });
  }

  /* ── Small visual effects ──────────────────────────────────────── */
  let steamTimer = null;
  function steamBurst() {
    if (!els.steamBurst) return;
    els.steamBurst.classList.remove('is-active');
    void els.steamBurst.offsetWidth;
    els.steamBurst.classList.add('is-active');
    if (steamTimer) clearTimeout(steamTimer);
    steamTimer = window.setTimeout(() => {
      steamTimer = null;
      if (els.steamBurst) els.steamBurst.classList.remove('is-active');
    }, 1050);
  }

  function flyCoin(fromEl, toEl) {
    if (!fromEl || !toEl) return;
    const a = fromEl.getBoundingClientRect();
    const b = toEl.getBoundingClientRect();
    if (!a.width || !b.width) return;
    const coin = document.createElement('div');
    coin.className = 'coin-fly';
    coin.innerHTML = getIcon('coin');
    const startX = a.left + a.width / 2;
    const startY = a.top + a.height / 2;
    coin.style.left = `${startX - 14}px`;
    coin.style.top = `${startY - 14}px`;
    document.body.appendChild(coin);
    const dx = (b.left + b.width / 2) - startX;
    const dy = (b.top + b.height / 2) - startY;
    requestAnimationFrame(() => {
      coin.style.transform = `translate(${dx}px, ${dy}px) scale(0.62)`;
      coin.style.opacity = '0.2';
    });
    window.setTimeout(() => coin.remove(), 820);
  }

  /* ── Pointer drag (mouse + touch) ──────────────────────────────── */
  let suppressTimer = null;

  function blockedByDrag() { return suppressClick; }

  function setSuppressClick() {
    suppressClick = true;
    if (suppressTimer) clearTimeout(suppressTimer);
    suppressTimer = window.setTimeout(() => {
      suppressTimer = null;
      suppressClick = false;
    }, 150);
  }

  function moveGhost(x, y) {
    els.dragGhost.style.left = `${x}px`;
    els.dragGhost.style.top = `${y}px`;
  }

  function hitTest(x, y) {
    const el = document.elementFromPoint(x, y);
    if (!el) return { slot: null, tray: false };
    const socket = el.closest('.press-socket');
    if (socket && els.pressWord.contains(socket) && !socket.disabled) {
      return { slot: Number(socket.dataset.slot), tray: false };
    }
    if (el.closest('#slugTray')) return { slot: null, tray: true };
    return { slot: null, tray: false };
  }

  function clearDropHighlights() {
    els.pressWord.querySelectorAll('.press-socket.is-drop-target').forEach((node) => node.classList.remove('is-drop-target'));
    els.slugTray.classList.remove('is-drop-target');
    els.dragGhost.classList.remove('is-over-slot');
  }

  function beginDragCandidate(e, slugId, fromSlot, originEl) {
    if (ui.drag) return;
    const slug = slugById(slugId);
    if (!slug) return;
    ui.drag = {
      pointerId: e.pointerId,
      slugId,
      letter: slug.letter,
      fromSlot,
      originEl,
      startX: e.clientX,
      startY: e.clientY,
      active: false,
      overSlot: null,
      overTray: false,
    };
    try { originEl.setPointerCapture(e.pointerId); } catch (_) { /* not fatal */ }
    window.addEventListener('pointermove', onDragMove, { passive: false });
    window.addEventListener('pointerup', onDragEnd);
    window.addEventListener('pointercancel', onDragCancel);
  }

  function activateDrag(drag) {
    drag.active = true;
    if (ui.selectedSlugId) {
      ui.selectedSlugId = null;
      els.slugTray.querySelectorAll('.slug.is-selected').forEach((el) => {
        el.classList.remove('is-selected');
        el.setAttribute('aria-pressed', 'false');
      });
      els.pressWord.classList.remove('has-selection');
    }
    els.dragGhost.textContent = drag.letter;
    els.dragGhost.hidden = false;
    els.dragGhost.classList.remove('is-over-slot');
    drag.originEl.classList.add('is-dragging');
    audio.pick();
  }

  function onDragMove(e) {
    const drag = ui.drag;
    if (!drag || e.pointerId !== drag.pointerId) return;
    if (!drag.active) {
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      const threshold = e.pointerType === 'touch' ? 9 : 5;
      if (Math.hypot(dx, dy) < threshold) return;
      if (!isEditable()) { stopDrag(); return; }
      activateDrag(drag);
    }
    e.preventDefault();
    moveGhost(e.clientX, e.clientY);
    const hit = hitTest(e.clientX, e.clientY);
    if (hit.slot !== drag.overSlot || hit.tray !== drag.overTray) {
      drag.overSlot = hit.slot;
      drag.overTray = hit.tray;
      clearDropHighlights();
      if (hit.slot != null) {
        const socket = els.pressWord.querySelector(`.press-socket[data-slot="${hit.slot}"]`);
        if (socket) socket.classList.add('is-drop-target');
        els.dragGhost.classList.add('is-over-slot');
      } else if (hit.tray) {
        els.slugTray.classList.add('is-drop-target');
        els.dragGhost.classList.add('is-over-slot');
      }
    }
  }

  function onDragEnd(e) {
    const drag = ui.drag;
    if (!drag || e.pointerId !== drag.pointerId) return;
    if (!drag.active) { stopDrag(); return; }
    e.preventDefault();
    const hit = hitTest(e.clientX, e.clientY);
    const slugId = drag.slugId;
    const fromSlot = drag.fromSlot;
    setSuppressClick();
    stopDrag();
    if (ui.phase !== 'playing' || ui.melted) { renderMachine(); return; }
    if (hit.slot != null) {
      placeSlugInSocket(slugId, hit.slot, {});
    } else if (hit.tray || fromSlot != null) {
      // Dropping on the tray — or anywhere outside a socket — returns the slug safely.
      if (fromSlot != null) returnSlugToTray(slugId, {});
      else { audio.returnSlug(); renderMachine(); }
    } else {
      audio.returnSlug();
      renderMachine();
    }
  }

  function onDragCancel(e) {
    const drag = ui.drag;
    if (!drag) return;
    if (e && drag.pointerId !== undefined && e.pointerId !== drag.pointerId) return;
    const wasActive = drag.active;
    stopDrag();
    if (wasActive) setSuppressClick();
    if (ui.screen === 'game') renderMachine();
  }

  function stopDrag() {
    const drag = ui.drag;
    window.removeEventListener('pointermove', onDragMove);
    window.removeEventListener('pointerup', onDragEnd);
    window.removeEventListener('pointercancel', onDragCancel);
    clearDropHighlights();
    if (drag && drag.originEl) drag.originEl.classList.remove('is-dragging');
    ui.drag = null;
    if (els.dragGhost) {
      els.dragGhost.hidden = true;
      els.dragGhost.textContent = '';
    }
  }

  function onSlugTrayPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!isEditable()) return;
    const slugEl = e.target.closest('.slug');
    if (!slugEl || slugEl.disabled || !els.slugTray.contains(slugEl)) return;
    beginDragCandidate(e, slugEl.dataset.slugId, null, slugEl);
  }

  function onPressShellPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!isEditable()) return;
    const socket = e.target.closest('.press-socket.is-filled');
    if (!socket || socket.disabled || !els.pressWord.contains(socket)) return;
    const slot = Number(socket.dataset.slot);
    const slugId = ui.placements[slot];
    if (!slugId) return;
    beginDragCandidate(e, slugId, slot, socket);
  }

  /* ── Modal framework ───────────────────────────────────────────── */
  function modalShell(className, innerHtml, closeable) {
    return `<div class="modal-backdrop" data-modal-backdrop>
        <div class="modal ${className}" role="dialog" aria-modal="true" aria-labelledby="modalTitle" tabindex="-1">
          ${closeable ? `<button class="modal-close" type="button" data-modal-close aria-label="Close dialog">${getIcon('close')}</button>` : ''}
          ${innerHtml}
        </div>
      </div>`;
  }

  function openModal(opts) {
    const alreadyOpen = !!ui.activeModalType;
    if (!alreadyOpen) {
      ui.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    ui.activeModalType = opts.type || 'dialog';
    ui.modalCloseable = opts.closeable !== false;
    ui.modalActions = opts.actions || {};
    ui.modalOnClose = typeof opts.onClose === 'function' ? opts.onClose : null;
    ui.modalFocusSelector = opts.focusSelector || null;
    els.modalRoot.innerHTML = modalShell(opts.className || '', opts.html || '', ui.modalCloseable);
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      const modal = els.modalRoot.querySelector('.modal');
      if (!modal) return;
      const target = ui.modalFocusSelector ? modal.querySelector(ui.modalFocusSelector) : null;
      if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
      else modal.focus({ preventScroll: true });
    });
  }

  function closeModal(opts = {}) {
    const onClose = ui.modalOnClose;
    const lastFocus = ui.lastFocus;
    const wasOpen = !!ui.activeModalType;
    ui.activeModalType = null;
    ui.modalCloseable = true;
    ui.modalActions = {};
    ui.modalOnClose = null;
    ui.modalFocusSelector = null;
    els.modalRoot.innerHTML = '';
    document.body.classList.remove('modal-open');
    if (!wasOpen || opts.silent) return;
    if (lastFocus && document.contains(lastFocus) && typeof lastFocus.focus === 'function' && lastFocus.offsetParent !== null) {
      requestAnimationFrame(() => {
        if (!ui.activeModalType && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
      });
    }
    if (onClose) onClose();
  }

  function onModalRootClick(e) {
    const closeBtn = e.target.closest('[data-modal-close]');
    if (closeBtn) {
      if (ui.modalCloseable) { audio.click(); closeModal(); }
      return;
    }
    const actionBtn = e.target.closest('[data-modal-action]');
    if (actionBtn) {
      const fn = ui.modalActions && ui.modalActions[actionBtn.dataset.modalAction];
      if (typeof fn === 'function') { audio.click(); fn(); }
      return;
    }
    const backdrop = e.target.closest('[data-modal-backdrop]');
    if (backdrop && e.target === backdrop) {
      if (ui.modalCloseable) closeModal();
    }
  }

  function onDocumentKeyDown(e) {
    if (e.key === 'Escape') {
      if (ui.activeModalType) {
        if (ui.modalCloseable) { e.preventDefault(); closeModal(); }
        return;
      }
      if (ui.screen === 'chart' && ui.inspected) {
        e.preventDefault();
        closeInspector();
        return;
      }
      if (ui.screen === 'game' && ui.phase !== 'done' && ui.phase !== 'failing') {
        e.preventDefault();
        openPauseModal();
      }
      return;
    }
    if (e.key === 'Tab' && ui.activeModalType) {
      const modal = els.modalRoot.querySelector('.modal');
      if (!modal) return;
      const focusables = Array.from(modal.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter((node) => node.offsetParent !== null);
      if (!focusables.length) { e.preventDefault(); modal.focus(); return; }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || active === modal || !modal.contains(active)) { e.preventDefault(); last.focus(); }
      } else if (active === last || !modal.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  /* ── Shared modal pieces ───────────────────────────────────────── */
  function twistExplainerHTML() {
    return `<div class="twist-explainer">
        <div class="twist-explainer-copy">
          <div class="twist-explainer-title">${getIcon('melt')} The Melt lever</div>
          <p>Weak and doubled roots refuse to sit still in a plain mold. When the <strong>أَذِبْ / MELT</strong> button glows, press it before forging — the letters melt from an unstable shape into the form people really say.</p>
        </div>
        <div class="melt-demo" aria-label="Example: قاول melts into قائل">
          <span class="melt-demo-word is-naive" lang="ar" dir="rtl">قَاوِل</span>
          <span class="melt-demo-arrow">melts into</span>
          <span class="melt-demo-word is-final" lang="ar" dir="rtl">قَائِل</span>
        </div>
      </div>`;
  }

  /* ── Intro modal ───────────────────────────────────────────────── */
  function openIntroModal(shift) {
    const isTwist = shift.kind === 'twist';
    const orders = ORDERS_BY_SHIFT[shift.id] || [];
    const roots = (shift.roots || []).map((r) => `<span class="intro-root-pill" lang="ar" dir="rtl">${rootDisplay(r)}</span>`).join('');

    let body = '';
    if (isTwist) {
      body = twistExplainerHTML();
      const used = [];
      orders.forEach((o) => { if (!used.includes(o.patternId)) used.push(o.patternId); });
      const chips = used.map((pid) => `<span class="mold-chip" lang="ar" dir="rtl">${PATTERNS[pid].name}</span>`).join('');
      body += `<div class="modal-section-label">Molds on the rack for this shift</div><div class="shift-card-molds">${chips}</div>`;
    } else {
      const molds = shift.newPatterns.map((pid) => {
        const p = PATTERNS[pid];
        return `<div class="new-mold">
            <span class="new-mold-pattern" lang="ar" dir="rtl">${p.name}</span>
            <span class="new-mold-body">
              <span class="new-mold-form">${esc(p.form)}</span>
              <span class="new-mold-meaning">${esc(p.meaning)} — ${esc(p.longMeaning)}</span>
              <span class="new-mold-example">e.g. <span lang="ar" dir="rtl">${p.example}</span> — ${esc(p.exampleGloss)}</span>
            </span>
          </div>`;
      }).join('');
      const label = shift.newPatterns.length === 1 ? 'New mold on the rack' : 'New molds on the rack';
      body = `<div class="modal-section-label">${label}</div><div class="new-molds-grid">${molds}</div>`;
    }

    const html = `<div class="modal-head">
        <p class="eyebrow"><span class="eyebrow-line"></span> ${isTwist ? 'Twist shift' : `Shift ${shift.number}`} · Foundry floor</p>
        <h2 class="modal-title" id="modalTitle">${esc(shift.title)}</h2>
        <p class="modal-lead">${esc(shift.blurb)}</p>
      </div>
      <div class="intro-roots"><span class="intro-roots-label">Roots on the tickets</span>${roots}</div>
      ${body}
      <div class="modal-actions">
        <button class="btn btn-ghost" type="button" data-modal-action="leave">${getIcon('map')} Back to map</button>
        <button class="btn btn-primary" type="button" data-modal-action="begin">${isTwist ? 'Face the melt' : 'Light the furnace'} ${getIcon('arrowRight')}</button>
      </div>`;

    let started = false;
    openModal({
      type: 'intro',
      html,
      className: 'modal--intro',
      closeable: true,
      focusSelector: '[data-modal-action="begin"]',
      actions: {
        begin: () => {
          started = true;
          closeModal();
          focusSoon('.mold-card:not(:disabled)');
        },
        leave: () => {
          started = true;
          closeModal();
          showMap();
        },
      },
      onClose: () => { if (!started) showMap(); },
    });
  }

  /* ── Pause modal ───────────────────────────────────────────────── */
  function openPauseModal() {
    if (ui.screen !== 'game' || ui.phase === 'done' || ui.phase === 'failing' || ui.activeModalType) return;
    ui.paused = true;
    const shift = currentShift();
    const title = ui.rush ? 'Rush Hour' : (shift ? `Shift ${shift.number} · ${shift.title}` : 'Shift');
    const statusChip = ui.rush
      ? `<span class="pause-chip">${getIcon('clock')} ${formatTime(ui.rushRemaining)} left</span>`
      : `<span class="pause-chip">${getIcon('gear')} ${ui.gears}/3 gears</span>`;
    const html = `<div class="modal-head">
        <p class="eyebrow"><span class="eyebrow-line"></span> Furnace on hold</p>
        <h2 class="modal-title" id="modalTitle">Take a breath</h2>
        <p class="modal-lead">${ui.rush
          ? 'The Rush Hour clock is frozen while the furnace rests. Resume when your fingers are ready.'
          : 'The press is quiet and your place is kept. Resume when you are ready to keep forging.'}</p>
      </div>
      <div class="pause-meta">
        <span class="pause-chip">${esc(title)}</span>
        ${statusChip}
        <span class="pause-chip">${getIcon('coin')} ${save.coins} coins banked</span>
      </div>
      <div class="pause-actions">
        <button class="btn btn-primary" type="button" data-modal-action="resume">${getIcon('play')} Resume</button>
        <button class="btn btn-ghost" type="button" data-modal-action="restart">${getIcon('reset')} ${ui.rush ? 'Restart Rush Hour' : 'Restart this shift'}</button>
        <button class="btn btn-danger" type="button" data-modal-action="leave">${getIcon('map')} Quit to the map</button>
      </div>`;

    let navigated = false;
    openModal({
      type: 'pause',
      html,
      className: 'modal--narrow',
      closeable: true,
      focusSelector: '[data-modal-action="resume"]',
      actions: {
        resume: () => { closeModal(); },
        restart: () => {
          navigated = true;
          const wasRush = ui.rush;
          const shiftId = ui.shiftId;
          closeModal();
          if (wasRush) startRush(); else startShift(shiftId, { skipIntro: true });
        },
        leave: () => {
          navigated = true;
          closeModal();
          showMap();
        },
      },
      onClose: () => {
        ui.paused = false;
        lastTick = performance.now();
      },
    });
  }

  /* ── Pattern Codex ─────────────────────────────────────────────── */
  function codexRowHTML(pid, discovered, fresh) {
    const p = PATTERNS[pid];
    if (!discovered) {
      return `<div class="codex-row">
          <span class="codex-pattern" aria-hidden="true">؟</span>
          <span class="codex-body">
            <span class="codex-meaning">Undiscovered mold</span>
            <span class="codex-example">Mint a word with this mold to record it in the codex.</span>
          </span>
        </div>`;
    }
    return `<div class="codex-row${fresh ? ' is-new' : ''}">
        <span class="codex-pattern" lang="ar" dir="rtl">${p.name}</span>
        <span class="codex-body">
          <span class="codex-meaning">${esc(p.meaning)} — ${esc(p.longMeaning)}</span>
          <span class="codex-example">Example: <span lang="ar" dir="rtl">${p.example}</span> — ${esc(p.exampleGloss)}</span>
        </span>
        <span class="codex-form">${esc(p.form)}</span>
      </div>`;
  }

  function openCodexModal() {
    const discovered = getDiscoveredPatterns();
    const freshPatterns = new Set(ui.freshSolvedIds.map((id) => ORDER_BY_ID[id] && ORDER_BY_ID[id].patternId).filter(Boolean));
    const rows = PATTERN_ORDER.map((pid) => codexRowHTML(pid, discovered.has(pid), freshPatterns.has(pid))).join('');
    const remaining = PATTERN_ORDER.length - discovered.size;
    const upcoming = remaining > 0
      ? `<div class="codex-upcoming">${getIcon('lock')}<span>${remaining} more mold${remaining === 1 ? '' : 's'} still waiting in the foundry. Complete more shifts to bring ${remaining === 1 ? 'it' : 'them'} to the rack.</span></div>`
      : '';
    const html = `<div class="modal-head">
        <p class="eyebrow"><span class="eyebrow-line"></span> Foundry records</p>
        <h2 class="modal-title" id="modalTitle">Pattern Codex</h2>
        <p class="modal-lead">${discovered.size} of ${PATTERN_ORDER.length} molds recorded. Each mold carves a root into a different job — doer, place, instrument, receiver, or action. Mint at least one word with a mold to reveal it here.</p>
      </div>
      <div class="codex-list">${rows}</div>
      ${upcoming}
      <div class="modal-actions">
        <button class="btn btn-primary" type="button" data-modal-action="close">Close codex ${getIcon('check')}</button>
      </div>`;
    openModal({
      type: 'codex',
      html,
      className: 'modal--wide',
      closeable: true,
      focusSelector: '[data-modal-action="close"]',
      actions: { close: () => closeModal() },
    });
  }

  /* ── How-to-play ───────────────────────────────────────────────── */
  function openHowToModal() {
    const html = `<div class="modal-head">
        <p class="eyebrow"><span class="eyebrow-line"></span> Apprentice handbook</p>
        <h2 class="modal-title" id="modalTitle">From ticket to minted word</h2>
        <p class="modal-lead">The Root Foundry is a word-minting puzzle: every Arabic word is built from a three-letter root pressed through a pattern mold. Read the order, choose the mold, fit the root, and pull the lever.</p>
      </div>
      <div class="how-steps">
        <div class="how-step">
          <div class="how-step-top"><span class="step-num">1</span><h4>Read the ticket</h4></div>
          <p>Each commission describes the word by the job it does — a doer, a place, an instrument, a receiver, or an action.</p>
        </div>
        <div class="how-step">
          <div class="how-step-top"><span class="step-num">2</span><h4>Choose a mold</h4></div>
          <p>Three pattern molds sit on the rack. Pick the one whose shape and job fit the ticket. A wrong mold costs a brass gear.</p>
        </div>
        <div class="how-step">
          <div class="how-step-top"><span class="step-num">3</span><h4>Fit the root &amp; forge</h4></div>
          <p>Drag the root slugs into their sockets — or tap a slug, then tap a socket. First root letter in ف, second in ع, third in ل. Then pull the lever!</p>
        </div>
      </div>
      ${twistExplainerHTML()}
      <div class="modal-section-label">Good to know</div>
      <div class="howto-grid">
        <div class="howto-card">
          <h3>${getIcon('gear')} Gears &amp; stars</h3>
          <p>You carry three brass gears into every shift. A wrong mold or a misplaced root slug costs one. Finish the shift with your gears intact to earn up to three stars.</p>
        </div>
        <div class="howto-card">
          <h3>${getIcon('flow')} Flow &amp; coins</h3>
          <p>Every minted word pays 10 coins × your flow. Mint words in a row without a mistake to raise the flow; a mistake resets it to ×1. Rush Hour flow climbs as high as ×9.</p>
        </div>
        <div class="howto-card">
          <h3>${getIcon('hint')} Hints &amp; Codex</h3>
          <p>Stuck? The Hint button on the ticket is always free. The Pattern Codex in the top bar records every mold you have minted with.</p>
        </div>
        <div class="howto-card is-twist">
          <h3>${getIcon('clock')} Rush Hour</h3>
          <p>Finish The Melt to unlock Rush Hour: sixty seconds of shuffled tickets from every family. Wrong turns cost 3 seconds instead of gears.</p>
        </div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-primary" type="button" data-modal-action="close">To the foundry floor ${getIcon('arrowRight')}</button>
      </div>`;
    openModal({
      type: 'howto',
      html,
      className: 'modal--wide',
      closeable: true,
      focusSelector: '[data-modal-action="close"]',
      actions: { close: () => closeModal() },
    });
  }

  /* ── Shift summary ─────────────────────────────────────────────── */
  function summaryStarsHTML(count) {
    const label = count > 0 ? `${count} of 3 brass stars earned` : 'No stars earned';
    let inner = '';
    for (let i = 0; i < 3; i++) {
      inner += `<span class="summary-star${i < count ? ' is-filled' : ''}">${getIcon('star')}</span>`;
    }
    return `<div class="summary-stars" role="img" aria-label="${label}">${inner}</div>`;
  }

  function openSummaryModal(shift, result) {
    const stars = result.stars;
    const orders = getStoryOrders();
    const fresh = new Set(ui.freshSolvedIds);
    const isTwist = shift.kind === 'twist';
    const title = isTwist ? 'The Melt is mastered!' : 'Shift complete!';
    let lead;
    if (stars === 3) lead = isTwist ? 'Not a gear lost while bending weak and doubled roots to your will.' : 'A flawless run — not a single brass gear lost.';
    else if (stars === 2) lead = 'One gear slipped, but every word still came out shining.';
    else lead = 'A hard-won shift. Replay it whenever you want to chase all three stars.';

    const chips = orders.map((o) => `<span class="summary-word-chip${fresh.has(o.id) ? ' is-fresh' : ''}"><span lang="ar" dir="rtl">${esc(o.word)}</span> ${esc(o.gloss)}</span>`).join('');

    const nextShift = SHIFTS[SHIFT_INDEX[shift.id] + 1] || null;
    let note;
    if (isTwist) {
      note = '<strong>Rush Hour is unlocked!</strong> Sixty seconds, shuffled tickets, and a ledger waiting for your name.';
    } else if (nextShift) {
      note = nextShift.kind === 'twist'
        ? '<strong>Next up: The Melt</strong> — where weak and doubled roots learn to change shape.'
        : `<strong>Next up: Shift ${nextShift.number} · ${esc(nextShift.title)}</strong> is now open on the foundry floor.`;
    } else {
      note = '<strong>Every shift is complete!</strong> Replay any shift to sharpen your stars, or chase a Rush Hour record.';
    }
    if (ui.hintsUsed > 0) note += ` Hints used: ${ui.hintsUsed} — free, as always.`;

    const nextLabel = isTwist ? 'Try Rush Hour' : (nextShift ? `Next: ${esc(nextShift.title)}` : 'Back to map');
    const html = `<div class="modal-head summary-head">
        <p class="eyebrow"><span class="eyebrow-line"></span> ${isTwist ? 'Twist shift complete' : `Shift ${shift.number} complete`} · ${esc(shift.title)}</p>
        <h2 class="modal-title" id="modalTitle">${title}</h2>
        ${summaryStarsHTML(stars)}
        <p class="modal-lead">${lead}</p>
      </div>
      <div class="summary-grid">
        <div class="summary-stat"><strong>${orders.length}</strong><span>Words minted</span></div>
        <div class="summary-stat"><strong>${stars}/3</strong><span>Brass stars</span></div>
        <div class="summary-stat"><strong>+${result.coins}</strong><span>Coins earned</span></div>
      </div>
      <div class="modal-section-label">Words from this shift</div>
      <div class="summary-words">${chips}</div>
      <p class="summary-note">${note}</p>
      <div class="modal-actions summary-actions">
        <button class="btn btn-ghost" type="button" data-modal-action="map">${getIcon('map')} Back to map</button>
        <button class="btn btn-primary" type="button" data-modal-action="next">${nextLabel} ${getIcon('arrowRight')}</button>
      </div>`;

    let navigated = false;
    openModal({
      type: 'summary',
      html,
      closeable: true,
      focusSelector: '[data-modal-action="next"]',
      actions: {
        next: () => {
          navigated = true;
          closeModal();
          if (isTwist || !nextShift) { if (isTwist) startRush(); else showMap(); }
          else startShift(nextShift.id);
        },
        map: () => {
          navigated = true;
          closeModal();
          showMap();
        },
      },
      onClose: () => { if (!navigated) showMap(); },
    });
  }

  /* ── Failed shift ──────────────────────────────────────────────── */
  function openFailModal() {
    const shift = currentShift();
    if (!shift) return;
    const order = currentOrder();
    const solved = ui.runSolvedIds.map((id) => ORDER_BY_ID[id]).filter(Boolean);
    const chips = solved.map((o) => `<span class="summary-word-chip is-fresh"><span lang="ar" dir="rtl">${esc(o.word)}</span> ${esc(o.gloss)}</span>`).join('');
    const wordsSection = solved.length
      ? `<div class="modal-section-label">Words you minted this run</div><div class="summary-words">${chips}</div>`
      : '';
    const clue = order ? ` on order ${ui.orderIndex + 1} — “${esc(order.clue)}”` : '';
    const tip = order ? `<strong>Hint for next time:</strong> ${esc(order.hint)}` : '';
    const bank = ui.coinsEarned > 0 ? ` Your ${ui.coinsEarned} coins are already banked.` : '';
    const html = `<div class="modal-head summary-head">
        <p class="eyebrow"><span class="eyebrow-line"></span> Shift ${shift.number} · ${esc(shift.title)}</p>
        <h2 class="modal-title" id="modalTitle">The press has stalled</h2>
        ${summaryStarsHTML(0)}
        <p class="modal-lead">You ran out of brass gears${clue}. Every foundry hand drops a gear or two before the brass runs smooth — read the ticket’s hint and try again.</p>
      </div>
      <div class="summary-grid">
        <div class="summary-stat"><strong>${solved.length}</strong><span>Words minted</span></div>
        <div class="summary-stat"><strong>0/3</strong><span>Gears left</span></div>
        <div class="summary-stat"><strong>+${ui.coinsEarned}</strong><span>Coins banked</span></div>
      </div>
      ${wordsSection}
      <p class="summary-note is-error">${tip}${bank}</p>
      <div class="modal-actions summary-actions">
        <button class="btn btn-ghost" type="button" data-modal-action="map">${getIcon('map')} Back to map</button>
        <button class="btn btn-primary" type="button" data-modal-action="retry">${getIcon('reset')} Try this shift again</button>
      </div>`;

    let navigated = false;
    const shiftId = shift.id;
    openModal({
      type: 'fail',
      html,
      closeable: true,
      focusSelector: '[data-modal-action="retry"]',
      actions: {
        retry: () => {
          navigated = true;
          closeModal();
          startShift(shiftId, { skipIntro: true });
        },
        map: () => {
          navigated = true;
          closeModal();
          showMap();
        },
      },
      onClose: () => { if (!navigated) showMap(); },
    });
  }

  /* ── Rush summary ──────────────────────────────────────────────── */
  function openRushSummaryModal(result) {
    const { score, minted, newBest } = result;
    const counts = new Map();
    ui.rushRecent.forEach((entry) => {
      const existing = counts.get(entry.word);
      if (existing) existing.count += 1;
      else counts.set(entry.word, { word: entry.word, gloss: entry.gloss, count: 1 });
    });
    const words = Array.from(counts.values());
    const chips = words.map((w) => `<span class="summary-word-chip is-fresh"><span lang="ar" dir="rtl">${esc(w.word)}</span> ${esc(w.gloss)}${w.count > 1 ? ` ×${w.count}` : ''}</span>`).join('');
    const wordsSection = words.length
      ? `<div class="modal-section-label">Words minted this run</div><div class="summary-words">${chips}</div>`
      : '';

    const title = (newBest && score > 0) ? 'A new foundry record!' : (score > 0 ? 'The furnace cools!' : 'Not a single spark!');
    let lead;
    if (newBest && score > 0) lead = `You beat your old mark and set a new ledger best — ${score} coins in sixty seconds.`;
    else if (score > 0) lead = `Your best stands at ${save.rushBest} coins and you banked ${score} more. So close — one more run?`;
    else lead = 'Pick a mold, fit the root, pull the lever — speed comes with practice. The clock only starts when you do.';

    const note = score > 0
      ? `<strong>+${score} coins</strong> were banked into your foundry purse. Wrong turns cost 3 seconds — slow is smooth, and smooth is fast.`
      : 'No coins this run, but the furnace is still warm. Remember: wrong turns cost 3 seconds instead of gears.';

    const html = `<div class="modal-head summary-head">
        <p class="eyebrow"><span class="eyebrow-line"></span> Rush Hour · Sixty seconds</p>
        <h2 class="modal-title" id="modalTitle">${title}</h2>
        <div class="summary-stars summary-stars--rush" aria-hidden="true"><span class="summary-star is-rush">${getIcon('trophy')}</span></div>
        <p class="modal-lead">${lead}</p>
      </div>
      <div class="summary-grid">
        <div class="summary-stat"><strong>${score}</strong><span>Rush score</span></div>
        <div class="summary-stat"><strong>${minted}</strong><span>Words minted</span></div>
        <div class="summary-stat"><strong>${save.rushBest}</strong><span>Ledger best</span></div>
      </div>
      ${wordsSection}
      <p class="summary-note">${note}</p>
      <div class="modal-actions summary-actions">
        <button class="btn btn-ghost" type="button" data-modal-action="map">${getIcon('map')} Back to map</button>
        <button class="btn btn-primary" type="button" data-modal-action="again">${getIcon('play')} Rush again</button>
      </div>`;

    let navigated = false;
    openModal({
      type: 'rush-summary',
      html,
      closeable: true,
      focusSelector: '[data-modal-action="again"]',
      actions: {
        again: () => {
          navigated = true;
          closeModal();
          startRush();
        },
        map: () => {
          navigated = true;
          closeModal();
          showMap();
        },
      },
      onClose: () => { if (!navigated) showMap(); },
    });
  }

  /* ── Full-Size Sarf Pattern Chart ──────────────────────────────── */
  function stripHarakat(str) {
    return String(str || '').replace(/[\u064b-\u065f\u0670]/g, '').toLowerCase();
  }

  function chartMatchesQuery(text) {
    const q = (ui.chartSearch || '').trim().toLowerCase();
    if (!q) return true;
    const hay = String(text || '').toLowerCase();
    return hay.includes(q) || stripHarakat(hay).includes(stripHarakat(q));
  }

  function cellButtonHTML(opts) {
    const { key, word, gloss, pid, metaTitle, note, rootLabel } = opts;
    if (!word) return '<td class="sarf-td is-empty"><span class="sarf-empty" aria-label="Not commonly formed">—</span></td>';
    const discovered = getDiscoveredPatterns();
    const isGame = !!pid;
    const isCodex = pid ? discovered.has(pid) : false;
    const isVeiled = ui.chartQuiz && !ui.chartRevealed.has(key);
    const matchesSearch = ui.chartSearch.trim() ? chartMatchesQuery(`${word} ${gloss || ''} ${metaTitle || ''}`) : true;
    const dimForGame = ui.chartGameOnly && !isGame;
    const cls = [
      'sarf-cell-btn',
      isCodex ? 'is-codex' : (isGame ? 'is-game' : ''),
      isVeiled ? 'is-veiled' : '',
      !matchesSearch || dimForGame ? 'is-dimmed' : '',
      ui.inspected && ui.inspected.key === key ? 'is-active' : '',
    ].filter(Boolean).join(' ');
    const badge = isCodex
      ? '<span class="sarf-badge is-codex" title="Discovered in Codex">★</span>'
      : (isGame ? '<span class="sarf-badge is-game" title="Playable game mold">◆</span>' : '');
    const dataAttrs = [
      `data-sarf-key="${esc(key)}"`,
      `data-word="${esc(word)}"`,
      `data-gloss="${esc(gloss || '')}"`,
      `data-meta="${esc(metaTitle || '')}"`,
      `data-note="${esc(note || '')}"`,
      `data-root="${esc(rootLabel || '')}"`,
      `data-pid="${esc(pid || '')}"`,
    ].join(' ');
    return `<td class="sarf-td"><button type="button" class="${cls}" ${dataAttrs}>
        ${badge}
        <span class="sarf-ar" lang="ar" dir="rtl">${esc(word)}</span>
        ${gloss ? `<span class="sarf-gloss">${esc(gloss)}</span>` : ''}
      </button></td>`;
  }

  function renderChartStats() {
    if (!SARF) return;
    const discovered = getDiscoveredPatterns();
    els.chartStats.innerHTML = `
      <div class="stat-card"><span class="stat-value">10</span><span class="stat-label">Verb Forms</span></div>
      <div class="stat-card"><span class="stat-value">14</span><span class="stat-label">Pronouns</span></div>
      <div class="stat-card"><span class="stat-value">6</span><span class="stat-label">Form I Doors</span></div>
      <div class="stat-card"><span class="stat-value">${discovered.size}/${PATTERN_ORDER.length}</span><span class="stat-label">Codex Molds</span></div>`;
  }

  function renderChartRoots() {
    if (!SARF) return;
    if (ui.chartTab === 'nouns') {
      els.chartRootGroup.innerHTML = '<span class="chart-root-label">Showing all Form I doors, derived nouns &amp; weak-root rules</span>';
      return;
    }
    const list = ui.chartTab === 'matrix' ? SARF.MATRIX_ROOTS : SARF.CONJ_ROOTS;
    const active = ui.chartTab === 'matrix' ? ui.chartMatrixRoot : ui.chartConjRoot;
    els.chartRootGroup.innerHTML = `<span class="chart-root-label">Root:</span>` + list.map((r) => {
      const cls = `chart-root-pill${r.id === active ? ' is-active' : ''}`;
      return `<button type="button" class="${cls}" data-chart-root="${r.id}" aria-pressed="${r.id === active ? 'true' : 'false'}" title="${esc(r.subtitle)}">
          <span class="root-ar" lang="ar" dir="rtl">${esc(r.label)}</span>
          <span class="root-sub">${esc(r.subtitle)}</span>
        </button>`;
    }).join('');
  }

  function renderMatrixTable() {
    if (!SARF) return '';
    const rootId = ui.chartMatrixRoot;
    const rootMeta = SARF.MATRIX_ROOTS.find((r) => r.id === rootId) || SARF.MATRIX_ROOTS[0];
    const data = SARF.FORMS_MATRIX[rootId] || SARF.FORMS_MATRIX.f3l;
    const q = (ui.chartSearch || '').trim();

    const headCols = SARF.MATRIX_COLUMNS.map((c) => `<th><span class="th-en">${esc(c.label)}</span><span class="th-ar" lang="ar" dir="rtl">${esc(c.ar)}</span></th>`).join('');
    const rows = SARF.FORMS_META.map((fm) => {
      const rowData = data[fm.id] || {};
      const cellsText = SARF.MATRIX_COLUMNS.map((col) => {
        const entry = rowData[col.key];
        return entry ? `${entry.w} ${entry.g || ''}` : '';
      }).join(' ');
      if (q && !chartMatchesQuery(`${fm.roman} ${fm.arName} ${fm.nuance} ${cellsText}`)) return '';
      if (ui.chartGameOnly && !fm.patternIds.length) return '';

      const cells = SARF.MATRIX_COLUMNS.map((col) => {
        const entry = rowData[col.key];
        if (!entry) return cellButtonHTML({ key: `m-${rootId}-${fm.id}-${col.key}`, word: null });
        const note = entry.pid && PATTERNS[entry.pid]
          ? `${PATTERNS[entry.pid].longMeaning}.`
          : `${fm.roman} (${fm.arName}) — ${fm.nuance}.`;
        return cellButtonHTML({
          key: `m-${rootId}-${fm.id}-${col.key}`,
          word: entry.w,
          gloss: entry.g,
          pid: entry.pid || null,
          metaTitle: `${fm.roman} · ${col.label} (${col.ar})`,
          note,
          rootLabel: rootMeta.label,
        });
      }).join('');

      return `<tr>
          <th scope="row" class="sarf-sticky-col">
            <span class="form-badge">${esc(fm.roman)}</span>
            <span class="form-ar" lang="ar" dir="rtl">${esc(fm.arName)}</span>
            <span class="form-nuance">${esc(fm.nuance)}</span>
          </th>
          ${cells}
        </tr>`;
    }).filter(Boolean).join('');

    if (!rows) {
      return '<div class="chart-empty">No verb forms match your filter. Try clearing search or turning off <strong>Game molds</strong>.</div>';
    }

    const footnote = rootId === 'f3l'
      ? '* Form I present middle vowel varies across the 6 classical doors (يَفْعُلُ / يَفْعِلُ / يَفْعَلُ). Switch to the <strong>Doors, Nouns &amp; Rules</strong> tab to see all 6.'
      : 'Cells marked — are rare or not classically used for this root (e.g. passive forms of intransitive Form VII &amp; IX verbs).';

    return `<div class="sarf-table-wrap${ui.chartCompact ? ' is-compact' : ''}">
        <table class="sarf-table sarf-table--matrix">
          <thead>
            <tr>
              <th class="sarf-sticky-col"><span class="th-en">Form</span><span class="th-ar" lang="ar" dir="rtl">الوَزْن</span></th>
              ${headCols}
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <p class="chart-footnote">${footnote}</p>`;
  }

  function renderConjTable() {
    if (!SARF) return '';
    const rootId = ui.chartConjRoot;
    const rootMeta = SARF.CONJ_ROOTS.find((r) => r.id === rootId) || SARF.CONJ_ROOTS[0];
    const table = SARF.CONJUGATIONS[rootId] || SARF.CONJUGATIONS.f3l;
    const q = (ui.chartSearch || '').trim();

    const headCols = SARF.CONJ_COLUMNS.map((c) => `<th><span class="th-en">${esc(c.label)}</span><span class="th-ar" lang="ar" dir="rtl">${esc(c.ar)}</span></th>`).join('');
    let lastGroup = '';
    const rows = SARF.PRONOUNS.map((p) => {
      const rowData = table[p.key] || {};
      const cellsText = SARF.CONJ_COLUMNS.map((col) => rowData[col.key] || '').join(' ');
      if (q && !chartMatchesQuery(`${p.ar} ${p.en} ${p.group} ${cellsText}`)) return '';

      let groupHeader = '';
      if (p.group !== lastGroup) {
        lastGroup = p.group;
        groupHeader = `<tr class="sarf-group-row"><td colspan="${SARF.CONJ_COLUMNS.length + 1}">${esc(p.group)}</td></tr>`;
      }

      const cells = SARF.CONJ_COLUMNS.map((col) => {
        const w = rowData[col.key];
        return cellButtonHTML({
          key: `c-${rootId}-${p.key}-${col.key}`,
          word: w,
          gloss: '',
          pid: (col.key === 'past' && p.key === '3ms' && rootId === 'f3l') ? 'fa3ala' : null,
          metaTitle: `${p.en} (${p.ar}) · ${col.label}`,
          note: `${rootMeta.subtitle} — ${col.ar}`,
          rootLabel: rootMeta.label,
        });
      }).join('');

      return `${groupHeader}<tr>
          <th scope="row" class="sarf-sticky-col sarf-pronoun-col">
            <span class="pronoun-ar" lang="ar" dir="rtl">${esc(p.ar)}</span>
            <span class="pronoun-en">${esc(p.en)}</span>
          </th>
          ${cells}
        </tr>`;
    }).filter(Boolean).join('');

    if (!rows) return '<div class="chart-empty">No pronouns match your search.</div>';

    return `<div class="sarf-table-wrap${ui.chartCompact ? ' is-compact' : ''}">
        <table class="sarf-table sarf-table--conj">
          <thead>
            <tr>
              <th class="sarf-sticky-col"><span class="th-en">Pronoun</span><span class="th-ar" lang="ar" dir="rtl">الضَّمِير</span></th>
              ${headCols}
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <p class="chart-footnote">Full 14-person paradigm (singular, dual, plural; masculine &amp; feminine). Imperative forms exist for 2nd-person pronouns (<span lang="ar" dir="rtl">المُخَاطَب</span>).</p>`;
  }

  function renderNounsAndRules() {
    if (!SARF) return '';
    const q = (ui.chartSearch || '').trim();
    const discovered = getDiscoveredPatterns();

    // 1. Six Classical Form I Doors
    const doors = SARF.FORM_I_DOORS.filter((d) => !q || chartMatchesQuery(`${d.name} ${d.vowels} ${d.pattern} ${d.example} ${d.ex2} ${d.gloss}`)).map((d) => `
      <article class="sarf-card door-card">
        <div class="sarf-card-head">
          <span class="form-badge">Door ${d.num}</span>
          <span class="sarf-freq">${esc(d.freq)}</span>
        </div>
        <button type="button" class="sarf-card-main" data-sarf-key="door-${d.num}" data-word="${esc(d.pattern)}" data-gloss="${esc(d.vowels)}" data-meta="Form I Door ${d.num} · ${esc(d.name)}" data-note="Imperative: ${esc(d.imperative)} · Examples: ${esc(d.example)}, ${esc(d.ex2)} (${esc(d.gloss)})" data-root="ف ع ل" data-pid="">
          <span class="door-pattern" lang="ar" dir="rtl">${esc(d.pattern)}</span>
          <span class="door-name" lang="ar" dir="rtl">${esc(d.name)}</span>
          <span class="door-vowels">${esc(d.vowels)} · Imp: <span lang="ar" dir="rtl">${esc(d.imperative)}</span></span>
          <span class="door-examples"><span lang="ar" dir="rtl">${esc(d.example)}</span> · <span lang="ar" dir="rtl">${esc(d.ex2)}</span></span>
          <span class="door-gloss">${esc(d.gloss)}</span>
        </button>
      </article>`).join('');

    // 2. Derived Nouns grouped by category
    const groups = [];
    const byCat = {};
    SARF.DERIVED_NOUNS.forEach((n) => {
      if (ui.chartGameOnly && !n.pid) return;
      if (q && !chartMatchesQuery(`${n.category} ${n.pattern} ${n.role} ${n.example} ${n.gloss}`)) return;
      if (!byCat[n.category]) { byCat[n.category] = { name: n.category, items: [] }; groups.push(byCat[n.category]); }
      byCat[n.category].items.push(n);
    });
    const nounsHtml = groups.map((g) => `
      <div class="sarf-subgroup">
        <h3 class="sarf-subgroup-title">${esc(g.name)}</h3>
        <div class="sarf-noun-grid">
          ${g.items.map((n, idx) => {
            const isCodex = n.pid ? discovered.has(n.pid) : false;
            const isGame = !!n.pid;
            const key = `noun-${n.pattern}-${idx}`;
            const veiled = ui.chartQuiz && !ui.chartRevealed.has(key);
            const cls = `sarf-noun-card${isCodex ? ' is-codex' : (isGame ? ' is-game' : '')}${veiled ? ' is-veiled' : ''}`;
            return `<button type="button" class="${cls}" data-sarf-key="${esc(key)}" data-word="${esc(n.pattern)}" data-gloss="${esc(n.role)}" data-meta="${esc(g.name)}" data-note="Examples: ${esc(n.example)} (${esc(n.gloss)})" data-root="" data-pid="${esc(n.pid || '')}">
                ${isCodex ? '<span class="sarf-badge is-codex">★</span>' : (isGame ? '<span class="sarf-badge is-game">◆</span>' : '')}
                <span class="noun-pattern sarf-ar" lang="ar" dir="rtl">${esc(n.pattern)}</span>
                <span class="noun-role">${esc(n.role)}</span>
                <span class="noun-example"><span lang="ar" dir="rtl">${esc(n.example)}</span> · ${esc(n.gloss)}</span>
              </button>`;
          }).join('')}
        </div>
      </div>`).join('');

    // 3. Weak & Geminate Rules (الإعلال والإدغام)
    const weakRows = SARF.WEAK_RULES.filter((r) => (!ui.chartGameOnly || r.inGame) && (!q || chartMatchesQuery(`${r.type} ${r.root} ${r.mold} ${r.naive} ${r.final} ${r.gloss} ${r.rule}`))).map((r, i) => `
      <button type="button" class="weak-card${r.inGame ? ' is-game' : ''}" data-sarf-key="weak-${i}" data-word="${esc(r.final)}" data-gloss="${esc(r.gloss)}" data-meta="${esc(r.type)} · ${esc(r.mold)}" data-note="${esc(r.naive)} → ${esc(r.final)}. ${esc(r.rule)}" data-root="${esc(r.root)}" data-pid="">
        <span class="weak-type">${esc(r.type)}</span>
        <span class="weak-transform">
          <span class="weak-naive" lang="ar" dir="rtl">${esc(r.naive)}</span>
          <span class="weak-arrow">→</span>
          <span class="weak-final" lang="ar" dir="rtl">${esc(r.final)}</span>
        </span>
        <span class="weak-meta">Root <strong lang="ar" dir="rtl">${esc(r.root)}</strong> · Mold <strong lang="ar" dir="rtl">${esc(r.mold)}</strong> · ${esc(r.gloss)}</span>
        <span class="weak-rule">${esc(r.rule)}</span>
      </button>`).join('');

    return `
      <section class="sarf-section">
        <div class="sarf-section-head">
          <h2>The 6 Classical Form I Doors</h2>
          <span class="sarf-section-ar" lang="ar" dir="rtl">الأَبْوَاب السِّتَّة</span>
        </div>
        <p class="sarf-section-lead">Form I verbs vary their middle vowel between past and present tense. These 6 doors cover every possible Form I vowel combination in Arabic.</p>
        <div class="sarf-door-grid">${doors || '<div class="chart-empty">No doors match your search.</div>'}</div>
      </section>

      <section class="sarf-section">
        <div class="sarf-section-head">
          <h2>Derived Nouns, Masdars &amp; Plurals</h2>
          <span class="sarf-section-ar" lang="ar" dir="rtl">المُشْتَقَّات وَالجُمُوع</span>
        </div>
        ${nounsHtml || '<div class="chart-empty">No noun patterns match your filter.</div>'}
      </section>

      <section class="sarf-section">
        <div class="sarf-section-head">
          <h2>Weak &amp; Doubled Root Rules (The Melt)</h2>
          <span class="sarf-section-ar" lang="ar" dir="rtl">الإِعْلَال وَالإِدْغَام</span>
        </div>
        <p class="sarf-section-lead">When weak letters (<span lang="ar" dir="rtl">و / ي</span>) or identical doubled letters sit inside a mold, Arabic phonology melts them into smooth, pronounceable shapes.</p>
        <div class="sarf-weak-grid">${weakRows || '<div class="chart-empty">No rules match your filter.</div>'}</div>
      </section>`;
  }

  function renderChart() {
    if (!SARF) return;
    renderChartStats();
    renderChartRoots();
    els.chartScreen.querySelectorAll('.chart-tab').forEach((tab) => {
      const active = tab.dataset.chartTab === ui.chartTab;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    els.chartGameOnlyBtn.classList.toggle('is-active', ui.chartGameOnly);
    els.chartGameOnlyBtn.setAttribute('aria-pressed', ui.chartGameOnly ? 'true' : 'false');
    els.chartQuizBtn.classList.toggle('is-active', ui.chartQuiz);
    els.chartQuizBtn.setAttribute('aria-pressed', ui.chartQuiz ? 'true' : 'false');
    els.chartQuizIcon.innerHTML = getIcon(ui.chartQuiz ? 'eye' : 'eyeOff');
    els.chartDensityBtn.classList.toggle('is-active', ui.chartCompact);
    els.chartDensityBtn.setAttribute('aria-pressed', ui.chartCompact ? 'true' : 'false');
    els.chartDensityBtn.hidden = ui.chartTab === 'nouns';

    if (ui.chartTab === 'matrix') els.chartBody.innerHTML = renderMatrixTable();
    else if (ui.chartTab === 'conjugation') els.chartBody.innerHTML = renderConjTable();
    else els.chartBody.innerHTML = renderNounsAndRules();

    renderInspector();
  }

  function renderInspector() {
    const item = ui.inspected;
    if (!item || ui.screen !== 'chart') {
      els.chartInspector.hidden = true;
      return;
    }
    const discovered = getDiscoveredPatterns();
    const isCodex = item.pid ? discovered.has(item.pid) : false;
    els.inspectorWord.textContent = item.word;
    let badges = `<span>${esc(item.meta || 'Sarf Pattern')}</span>`;
    if (item.root) badges += ` · <span>Root <strong lang="ar" dir="rtl">${esc(item.root)}</strong></span>`;
    if (isCodex) badges += ' <span class="inspector-badge is-codex">★ In Codex</span>';
    else if (item.pid) badges += ' <span class="inspector-badge is-game">◆ Playable mold</span>';
    els.inspectorMeta.innerHTML = badges;
    els.inspectorGloss.textContent = item.gloss || '';
    els.inspectorNote.textContent = item.note || '';
    els.chartInspector.hidden = false;
  }

  function closeInspector() {
    ui.inspected = null;
    if (els.chartInspector) els.chartInspector.hidden = true;
    els.chartBody.querySelectorAll('.is-active').forEach((el) => el.classList.remove('is-active'));
  }

  /* ── PWA: service worker, install prompt & connectivity ────────── */
  function setupPWA() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      ui.deferredInstallPrompt = e;
      if (els.installBtn) els.installBtn.hidden = false;
    });

    window.addEventListener('appinstalled', () => {
      ui.deferredInstallPrompt = null;
      if (els.installBtn) els.installBtn.hidden = true;
      toast('The Root Foundry is installed on your device!');
    });

    window.addEventListener('offline', () => toast('You are offline — the game & Sarf chart still work.'));
    window.addEventListener('online', () => toast('Back online.'));

    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').then((reg) => {
          reg.addEventListener('updatefound', () => {
            const worker = reg.installing;
            if (!worker) return;
            worker.addEventListener('statechange', () => {
              if (worker.state === 'installed' && navigator.serviceWorker.controller) {
                toast('New version cached — reload when ready for the update.', 4000);
              }
            });
          });
        }).catch(() => { /* SW registration skipped silently on unsupported setups */ });
      });
    }
  }

  async function triggerInstall() {
    if (ui.deferredInstallPrompt) {
      ui.deferredInstallPrompt.prompt();
      try {
        const res = await ui.deferredInstallPrompt.userChoice;
        if (res && res.outcome === 'accepted') toast('Installing The Root Foundry…');
      } catch (_) { /* ignore */ }
      ui.deferredInstallPrompt = null;
      if (els.installBtn) els.installBtn.hidden = true;
      return;
    }
    const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    if (isIOS) toast('In Safari, tap Share → “Add to Home Screen”.', 3600);
    else toast('Use your browser menu to install this app to your device.', 3000);
  }

  /* ── Event wiring & boot ───────────────────────────────────────── */
  function bindEvents() {
    els.brandBtn.addEventListener('click', () => {
      audio.click();
      // A dialog always takes priority: the crest dismisses it (resume, or leave intro/summary).
      if (ui.activeModalType) { closeModal(); return; }
      if (ui.screen === 'game' && ui.phase !== 'done' && ui.phase !== 'failing') { openPauseModal(); return; }
      if (ui.screen !== 'map') showMap();
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    els.continueBtn.addEventListener('click', () => {
      const target = getNextTarget();
      audio.select();
      if (target.kind === 'rush') startRush(); else startShift(target.id);
    });

    els.heroChartBtn.addEventListener('click', () => { audio.click(); showChart(); });
    els.chartBtn.addEventListener('click', () => { audio.click(); if (ui.screen === 'chart') showMap(); else showChart(); });
    els.installBtn.addEventListener('click', () => { audio.click(); triggerInstall(); });
    els.howToBtn.addEventListener('click', () => { audio.click(); openHowToModal(); });
    els.codexBtn.addEventListener('click', () => { audio.click(); openCodexModal(); });
    els.soundBtn.addEventListener('click', () => { toggleSound(); audio.click(); });
    els.pauseBtn.addEventListener('click', () => { audio.click(); openPauseModal(); });

    // Mobile bottom navigation
    els.bottomNav.addEventListener('click', (e) => {
      const btn = e.target.closest('.bottom-nav-btn');
      if (!btn) return;
      audio.click();
      haptic('tap');
      const target = btn.dataset.nav;
      if (target === 'map') {
        if (ui.screen === 'game' && ui.phase !== 'done' && ui.phase !== 'failing') openPauseModal();
        else showMap();
      } else if (target === 'play') {
        if (ui.screen === 'game') return;
        const next = getNextTarget();
        if (next.kind === 'rush') startRush(); else startShift(next.id);
      } else if (target === 'chart') {
        showChart();
      } else if (target === 'codex') {
        openCodexModal();
      }
    });

    // Full Sarf Chart controls
    els.chartScreen.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-chart-tab]');
      if (tab) {
        audio.click();
        haptic('tap');
        ui.chartTab = tab.dataset.chartTab;
        ui.inspected = null;
        renderChart();
        return;
      }
      const rootBtn = e.target.closest('[data-chart-root]');
      if (rootBtn) {
        audio.select();
        haptic('tap');
        if (ui.chartTab === 'matrix') ui.chartMatrixRoot = rootBtn.dataset.chartRoot;
        else ui.chartConjRoot = rootBtn.dataset.chartRoot;
        ui.chartRevealed.clear();
        ui.inspected = null;
        renderChart();
        return;
      }
      const cell = e.target.closest('[data-sarf-key]');
      if (cell) {
        const key = cell.dataset.sarfKey;
        if (ui.chartQuiz && !ui.chartRevealed.has(key)) {
          ui.chartRevealed.add(key);
          cell.classList.remove('is-veiled');
          audio.pick();
          haptic('tap');
        } else {
          audio.click();
          haptic('tap');
        }
        ui.inspected = {
          key,
          word: cell.dataset.word,
          gloss: cell.dataset.gloss,
          meta: cell.dataset.meta,
          note: cell.dataset.note,
          root: cell.dataset.root,
          pid: cell.dataset.pid || null,
        };
        els.chartBody.querySelectorAll('.is-active').forEach((el) => el.classList.remove('is-active'));
        cell.classList.add('is-active');
        renderInspector();
      }
    });

    els.chartSearchInput.addEventListener('input', (e) => {
      ui.chartSearch = e.target.value || '';
      if (ui.chartTab === 'matrix') els.chartBody.innerHTML = renderMatrixTable();
      else if (ui.chartTab === 'conjugation') els.chartBody.innerHTML = renderConjTable();
      else els.chartBody.innerHTML = renderNounsAndRules();
    });

    els.chartGameOnlyBtn.addEventListener('click', () => {
      audio.click();
      ui.chartGameOnly = !ui.chartGameOnly;
      renderChart();
    });

    els.chartQuizBtn.addEventListener('click', () => {
      audio.click();
      ui.chartQuiz = !ui.chartQuiz;
      if (!ui.chartQuiz) ui.chartRevealed.clear();
      else {
        ui.chartRevealed.clear();
        toast('Study veil ON — tap any hidden cell to reveal it.');
      }
      renderChart();
    });

    els.chartDensityBtn.addEventListener('click', () => {
      audio.click();
      ui.chartCompact = !ui.chartCompact;
      renderChart();
    });

    els.inspectorHearBtn.addEventListener('click', () => {
      audio.click();
      if (ui.inspected && ui.inspected.word) speakWord(ui.inspected.word);
    });

    els.inspectorCloseBtn.addEventListener('click', () => {
      audio.click();
      closeInspector();
    });

    els.shiftGrid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-shift-id]');
      if (!card || card.disabled) return;
      const id = card.dataset.shiftId;
      if (id === 'rush') startRush(); else startShift(id);
    });

    els.ticket.addEventListener('click', (e) => {
      if (e.target.closest('#hintBtn')) onHint();
    });

    els.moldRack.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mold-id]');
      if (!btn || btn.disabled) return;
      onMoldClick(btn.dataset.moldId);
    });

    els.pressShell.addEventListener('pointerdown', onPressShellPointerDown);
    els.pressShell.addEventListener('click', (e) => {
      const socket = e.target.closest('.press-socket');
      if (!socket || socket.disabled || !els.pressWord.contains(socket)) return;
      onSocketClick(Number(socket.dataset.slot));
    });

    els.slugTray.addEventListener('pointerdown', onSlugTrayPointerDown);
    els.slugTray.addEventListener('click', (e) => {
      const slug = e.target.closest('.slug');
      if (!slug || slug.disabled) return;
      onSlugClick(slug.dataset.slugId);
    });

    els.meltBtn.addEventListener('click', onMelt);
    els.resetBtn.addEventListener('click', onReset);
    els.forgeBtn.addEventListener('click', onForge);

    els.mintReveal.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mint-action]');
      if (!btn) return;
      const order = currentOrder();
      if (btn.dataset.mintAction === 'hear') {
        audio.click();
        if (order) speakWord(order.word);
      } else if (btn.dataset.mintAction === 'next') {
        audio.click();
        advanceNow();
      }
    });

    els.modalRoot.addEventListener('click', onModalRootClick);
    document.addEventListener('keydown', onDocumentKeyDown);
    window.addEventListener('voiceschanged', refreshSpeech);
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.addEventListener('voiceschanged', refreshSpeech); } catch (_) { /* older engines */ }
    }
  }

  function boot() {
    cacheEls();
    initStaticIcons();
    bindEvents();
    refreshSpeech();
    setupPWA();
    els.pauseBtn.hidden = true;
    renderHUD();
    if (location.hash === '#chart') {
      showChart();
    } else {
      ui.screen = 'map';
      ui.phase = 'idle';
      els.mapScreen.hidden = false;
      els.gameScreen.hidden = true;
      els.chartScreen.hidden = true;
      updateHudVisibility();
      renderMap();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
