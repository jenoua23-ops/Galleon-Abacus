/* =========================================================
   GALLEON ABACUS — PHASE 1 FOUNDATION SCRIPT
   Pure Vanilla JavaScript (No Frameworks)
   ========================================================= */

"use strict";

/**
 * 6 Level Placeholder Configurations
 * Phase 1 keeps all 6 levels unlocked so every placeholder screen
 * and responsive rod layout can be inspected and verified.
 */
const LEVELS = [
  {
    id: 1,
    code: "01",
    title: "Harbor Tally",
    difficulty: "Novice",
    rodCount: 3,
    target: 12,
    objective: "Placeholder: Count 12 harbor crates onto the 3-rod deck abacus.",
    placeholderNote: "Phase 2 will add tutorial prompts & cargo sprite icons."
  },
  {
    id: 2,
    code: "02",
    title: "Quartermaster's Ledger",
    difficulty: "Sailor",
    rodCount: 4,
    target: 47,
    objective: "Placeholder: Balance 47 supply barrels using upper and lower beads.",
    placeholderNote: "Phase 2 will introduce move-limit par targets."
  },
  {
    id: 3,
    code: "03",
    title: "Spice Manifest",
    difficulty: "Navigator",
    rodCount: 4,
    target: 168,
    objective: "Placeholder: Record 168 spice chests across the 4-rod cargo ledger.",
    placeholderNote: "Phase 2 will add multi-step manifest additions."
  },
  {
    id: 4,
    code: "04",
    title: "Crosswind Cargo",
    difficulty: "First Mate",
    rodCount: 5,
    target: 1205,
    objective: "Placeholder: Log 1,205 nautical knots and rations across 5 rods.",
    placeholderNote: "Phase 2 will add storm-shift bead constraints."
  },
  {
    id: 5,
    code: "05",
    title: "Captain's Lockbox",
    difficulty: "Quartermaster",
    rodCount: 5,
    target: 4639,
    objective: "Placeholder: Dial 4,639 doubloons to inspect the 5-rod lockbox.",
    placeholderNote: "Phase 2 will add locked-rod puzzle twists."
  },
  {
    id: 6,
    code: "06",
    title: "Armada Balance",
    difficulty: "Captain",
    rodCount: 6,
    target: 25840,
    objective: "Placeholder: Total 25,840 fleet supplies across all 6 rods.",
    placeholderNote: "Phase 2 will add timed armada finale rules."
  }
];

/** Application State (session-only in Phase 1) */
const state = {
  currentScreen: "title",
  currentLevelIndex: 0,
  rods: [], // [{ upper: 0 | 1, lower: 0..4 }, ...] ordered left-to-right (highest to 1s)
  moves: 0,
  soundEnabled: false,
  verifiedLevels: new Set(),
  feedbackTimer: null
};

/** Cached DOM References */
const dom = {};

function cacheDom() {
  dom.screens = {
    title: document.getElementById("screen-title"),
    levels: document.getElementById("screen-levels"),
    game: document.getElementById("screen-game")
  };

  dom.modals = {
    help: document.getElementById("modal-help"),
    pause: document.getElementById("modal-pause"),
    complete: document.getElementById("modal-complete")
  };

  // Title controls
  dom.btnPlay = document.getElementById("btn-play");
  dom.btnQuickStart = document.getElementById("btn-quick-start");
  dom.btnTitleHelp = document.getElementById("btn-title-help");

  // Level select controls
  dom.btnLevelsBack = document.getElementById("btn-levels-back");
  dom.btnLevelsHelp = document.getElementById("btn-levels-help");
  dom.levelsProgress = document.getElementById("levels-progress");
  dom.levelGrid = document.getElementById("level-grid");

  // Game HUD & board
  dom.btnGameLevels = document.getElementById("btn-game-levels");
  dom.hudLevelCode = document.getElementById("hud-level-code");
  dom.gameLevelTitle = document.getElementById("game-level-title");
  dom.hudTarget = document.getElementById("hud-target");
  dom.hudCurrent = document.getElementById("hud-current");
  dom.statCurrentPill = document.getElementById("stat-current-pill");
  dom.hudMoves = document.getElementById("hud-moves");
  dom.btnSoundToggle = document.getElementById("btn-sound-toggle");
  dom.soundIcon = document.getElementById("sound-icon");
  dom.btnPause = document.getElementById("btn-pause");

  dom.gameObjectiveText = document.getElementById("game-objective-text");
  dom.gameRodMeta = document.getElementById("game-rod-meta");
  dom.abacusRods = document.getElementById("abacus-rods");
  dom.gameFeedback = document.getElementById("game-feedback");
  dom.controlsPhaseNote = document.getElementById("controls-phase-note");

  // Bottom controls
  dom.btnPrevLevel = document.getElementById("btn-prev-level");
  dom.btnNextLevel = document.getElementById("btn-next-level");
  dom.btnReset = document.getElementById("btn-reset");
  dom.btnVerify = document.getElementById("btn-verify");

  // Pause modal controls
  dom.btnPauseResume = document.getElementById("btn-pause-resume");
  dom.btnPauseRestart = document.getElementById("btn-pause-restart");
  dom.btnPauseHelp = document.getElementById("btn-pause-help");
  dom.btnPauseLevels = document.getElementById("btn-pause-levels");
  dom.btnPauseHome = document.getElementById("btn-pause-home");

  // Complete modal controls
  dom.completeLevelLabel = document.getElementById("complete-level-label");
  dom.completeTarget = document.getElementById("complete-target");
  dom.completeMoves = document.getElementById("complete-moves");
  dom.btnCompleteNext = document.getElementById("btn-complete-next");
  dom.btnCompleteReplay = document.getElementById("btn-complete-replay");
  dom.btnCompleteChart = document.getElementById("btn-complete-chart");
}

/* =========================================================
   HELPERS
   ========================================================= */
function formatNumber(num) {
  return num.toLocaleString("en-US");
}

function getPlaceLabel(power) {
  if (power === 0) return "1s";
  if (power === 1) return "10s";
  if (power === 2) return "100s";
  if (power === 3) return "1k";
  if (power === 4) return "10k";
  if (power === 5) return "100k";
  return `10^${power}`;
}

function getRodDigit(rodState) {
  return rodState.upper * 5 + rodState.lower;
}

function calculateTotal() {
  const count = state.rods.length;
  let total = 0;
  for (let i = 0; i < count; i++) {
    const power = count - 1 - i;
    total += getRodDigit(state.rods[i]) * Math.pow(10, power);
  }
  return total;
}

function getCurrentLevel() {
  return LEVELS[state.currentLevelIndex];
}

function showFeedback(message, isSuccess = false) {
  if (state.feedbackTimer) {
    clearTimeout(state.feedbackTimer);
    state.feedbackTimer = null;
  }
  dom.gameFeedback.textContent = message;
  dom.gameFeedback.classList.toggle("is-success", isSuccess);
  dom.gameFeedback.hidden = false;

  state.feedbackTimer = setTimeout(() => {
    dom.gameFeedback.hidden = true;
    state.feedbackTimer = null;
  }, 3600);
}

function clearFeedback() {
  if (state.feedbackTimer) {
    clearTimeout(state.feedbackTimer);
    state.feedbackTimer = null;
  }
  dom.gameFeedback.hidden = true;
  dom.gameFeedback.classList.remove("is-success");
}

/* =========================================================
   SCREEN & MODAL NAVIGATION
   ========================================================= */
function showScreen(name) {
  closeAllModals();
  clearFeedback();

  Object.entries(dom.screens).forEach(([key, el]) => {
    el.classList.toggle("active", key === name);
  });
  state.currentScreen = name;

  if (name === "levels") {
    renderLevelGrid();
  }

  window.scrollTo({ top: 0, behavior: "instant" });
}

function openModal(name) {
  const modal = dom.modals[name];
  if (!modal) return;
  modal.hidden = false;

  const firstButton = modal.querySelector("button:not(.btn-close), .btn-close");
  if (firstButton) {
    firstButton.focus();
  }
}

function closeModal(name) {
  const modal = dom.modals[name];
  if (modal) {
    modal.hidden = true;
  }
}

function closeAllModals() {
  Object.values(dom.modals).forEach((modal) => {
    modal.hidden = true;
  });
}

function getOpenModalName() {
  const entry = Object.entries(dom.modals).find(([, el]) => !el.hidden);
  return entry ? entry[0] : null;
}

/* =========================================================
   LEVEL SELECT RENDERING
   ========================================================= */
function renderLevelGrid() {
  const verifiedCount = state.verifiedLevels.size;
  dom.levelsProgress.textContent = `${verifiedCount} / ${LEVELS.length} Placeholders Verified`;

  const fragment = document.createDocumentFragment();

  LEVELS.forEach((level, index) => {
    const isVerified = state.verifiedLevels.has(level.id);

    const card = document.createElement("article");
    card.className = `level-card${isVerified ? " is-verified" : ""}`;
    card.setAttribute("role", "listitem");

    const head = document.createElement("div");
    head.className = "level-card-head";

    const badge = document.createElement("span");
    badge.className = "level-num-badge";
    badge.textContent = level.code;

    const status = document.createElement("span");
    status.className = "level-status-pill";
    status.textContent = isVerified ? "Verified" : "Placeholder";

    head.append(badge, status);

    const title = document.createElement("h3");
    title.className = "level-card-title";
    title.textContent = level.title;

    const desc = document.createElement("p");
    desc.className = "level-card-desc";
    desc.textContent = level.objective;

    const meta = document.createElement("div");
    meta.className = "level-card-meta";

    const diffChip = document.createElement("span");
    diffChip.className = "meta-chip";
    diffChip.textContent = level.difficulty;

    const rodChip = document.createElement("span");
    rodChip.className = "meta-chip";
    rodChip.textContent = `${level.rodCount} Rods`;

    const targetChip = document.createElement("span");
    targetChip.className = "meta-chip";
    targetChip.textContent = `Target: ${formatNumber(level.target)}`;

    meta.append(diffChip, rodChip, targetChip);

    const foot = document.createElement("div");
    foot.className = "level-card-foot";

    const stars = document.createElement("span");
    stars.className = "level-stars";
    stars.setAttribute("aria-label", isVerified ? "1 placeholder star earned" : "No stars earned yet");
    stars.textContent = isVerified ? "★☆☆" : "☆☆☆";

    const openBtn = document.createElement("button");
    openBtn.className = "btn btn-primary btn-open-level";
    openBtn.type = "button";
    openBtn.textContent = isVerified ? "Replay" : "Open Level";
    openBtn.addEventListener("click", () => startLevel(index));

    foot.append(stars, openBtn);
    card.append(head, title, desc, meta, foot);
    fragment.appendChild(card);
  });

  dom.levelGrid.innerHTML = "";
  dom.levelGrid.appendChild(fragment);
}

/* =========================================================
   GAME LEVEL & ABACUS BOARD
   ========================================================= */
function startLevel(index) {
  const safeIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.currentLevelIndex = safeIndex;
  const level = getCurrentLevel();

  state.rods = Array.from({ length: level.rodCount }, () => ({ upper: 0, lower: 0 }));
  state.moves = 0;

  dom.hudLevelCode.textContent = `LVL ${level.code} • ${level.difficulty.toUpperCase()}`;
  dom.gameLevelTitle.textContent = level.title;
  dom.hudTarget.textContent = formatNumber(level.target);
  dom.gameObjectiveText.textContent = level.objective;
  dom.gameRodMeta.textContent = `${level.rodCount} Rods • Base-10`;
  dom.controlsPhaseNote.textContent = level.placeholderNote;

  dom.btnPrevLevel.disabled = safeIndex === 0;
  dom.btnNextLevel.disabled = safeIndex === LEVELS.length - 1;

  renderAbacusBoard();
  updateHud();
  showScreen("game");
}

function resetBeads() {
  const level = getCurrentLevel();
  state.rods = Array.from({ length: level.rodCount }, () => ({ upper: 0, lower: 0 }));
  state.moves = 0;
  clearFeedback();
  syncAbacusDom();
  updateHud();
  showFeedback("Beads cleared back to harbor zero.");
}

function renderAbacusBoard() {
  const fragment = document.createDocumentFragment();
  const count = state.rods.length;

  for (let rodIdx = 0; rodIdx < count; rodIdx++) {
    const power = count - 1 - rodIdx;
    const placeLabel = getPlaceLabel(power);

    const rodEl = document.createElement("div");
    rodEl.className = "abacus-rod";
    rodEl.dataset.rodIndex = String(rodIdx);

    const labelEl = document.createElement("span");
    labelEl.className = "rod-place-label";
    labelEl.textContent = placeLabel;

    const shaftWrap = document.createElement("div");
    shaftWrap.className = "rod-shaft-wrap";

    // Upper deck (1 bead worth 5x place value)
    const upperDeck = document.createElement("div");
    upperDeck.className = "rod-upper-deck";

    const upperBead = document.createElement("button");
    upperBead.type = "button";
    upperBead.className = "bead bead-upper";
    upperBead.dataset.rodIndex = String(rodIdx);
    upperBead.dataset.deck = "upper";
    upperBead.setAttribute("aria-label", `${placeLabel} rod upper bead, worth ${formatNumber(5 * Math.pow(10, power))}`);
    upperBead.setAttribute("aria-pressed", "false");
    upperBead.addEventListener("click", () => toggleUpperBead(rodIdx));
    upperDeck.appendChild(upperBead);

    // Center dividing brass beam
    const beam = document.createElement("div");
    beam.className = "rod-beam";
    if (power % 3 === 0) {
      const dot = document.createElement("span");
      dot.className = "rod-beam-dot";
      dot.setAttribute("aria-hidden", "true");
      beam.appendChild(dot);
    }

    // Lower deck (4 beads worth 1x place value each)
    const lowerDeck = document.createElement("div");
    lowerDeck.className = "rod-lower-deck";

    for (let beadIdx = 0; beadIdx < 4; beadIdx++) {
      const lowerBead = document.createElement("button");
      lowerBead.type = "button";
      lowerBead.className = "bead bead-lower";
      lowerBead.dataset.rodIndex = String(rodIdx);
      lowerBead.dataset.deck = "lower";
      lowerBead.dataset.beadIndex = String(beadIdx);
      lowerBead.setAttribute(
        "aria-label",
        `${placeLabel} rod lower bead ${beadIdx + 1}, worth ${formatNumber(Math.pow(10, power))}`
      );
      lowerBead.setAttribute("aria-pressed", "false");
      lowerBead.addEventListener("click", () => toggleLowerBead(rodIdx, beadIdx));
      lowerDeck.appendChild(lowerBead);
    }

    shaftWrap.append(upperDeck, beam, lowerDeck);

    const readout = document.createElement("span");
    readout.className = "rod-value-readout";
    readout.dataset.readoutFor = String(rodIdx);
    readout.textContent = "0";

    rodEl.append(labelEl, shaftWrap, readout);
    fragment.appendChild(rodEl);
  }

  dom.abacusRods.innerHTML = "";
  dom.abacusRods.appendChild(fragment);
  syncAbacusDom();
}

function syncAbacusDom() {
  state.rods.forEach((rodState, rodIdx) => {
    const rodEl = dom.abacusRods.querySelector(`.abacus-rod[data-rod-index="${rodIdx}"]`);
    if (!rodEl) return;

    const upperBead = rodEl.querySelector('.bead-upper');
    if (upperBead) {
      const isActive = rodState.upper === 1;
      upperBead.classList.toggle("is-active", isActive);
      upperBead.setAttribute("aria-pressed", String(isActive));
    }

    const lowerBeads = rodEl.querySelectorAll('.bead-lower');
    lowerBeads.forEach((beadEl, beadIdx) => {
      const isActive = beadIdx < rodState.lower;
      beadEl.classList.toggle("is-active", isActive);
      beadEl.setAttribute("aria-pressed", String(isActive));
    });

    const readout = rodEl.querySelector(".rod-value-readout");
    if (readout) {
      readout.textContent = String(getRodDigit(rodState));
    }
  });
}

function updateHud() {
  const level = getCurrentLevel();
  const total = calculateTotal();
  const isMatch = total === level.target;

  dom.hudCurrent.textContent = formatNumber(total);
  dom.hudMoves.textContent = String(state.moves);
  dom.statCurrentPill.classList.toggle("is-match", isMatch);
}

function toggleUpperBead(rodIdx) {
  const rod = state.rods[rodIdx];
  if (!rod) return;

  rod.upper = rod.upper === 1 ? 0 : 1;
  state.moves += 1;

  syncAbacusDom();
  updateHud();
  checkLiveMatchHint();
}

function toggleLowerBead(rodIdx, beadIdx) {
  const rod = state.rods[rodIdx];
  if (!rod) return;

  // Classic soroban sliding rule:
  // If clicking an inactive bead, push it and beads above it up toward the beam.
  // If clicking an active bead, drop it and beads below it back down.
  const isCurrentlyActive = beadIdx < rod.lower;
  const nextLower = isCurrentlyActive ? beadIdx : beadIdx + 1;

  if (nextLower === rod.lower) return;

  rod.lower = nextLower;
  state.moves += 1;

  syncAbacusDom();
  updateHud();
  checkLiveMatchHint();
}

function checkLiveMatchHint() {
  const level = getCurrentLevel();
  if (calculateTotal() === level.target) {
    showFeedback(`Exact match (${formatNumber(level.target)})! Press "Verify Manifest" to complete.`, true);
  } else if (!dom.gameFeedback.hidden && dom.gameFeedback.classList.contains("is-success")) {
    clearFeedback();
  }
}

function verifyManifest() {
  const level = getCurrentLevel();
  const total = calculateTotal();

  if (total === level.target) {
    state.verifiedLevels.add(level.id);
    dom.completeLevelLabel.textContent = `Level ${level.code} • ${level.title}`;
    dom.completeTarget.textContent = formatNumber(level.target);
    dom.completeMoves.textContent = String(state.moves);
    dom.btnCompleteNext.textContent =
      state.currentLevelIndex < LEVELS.length - 1 ? "Next Level" : "Back to Chart";
    openModal("complete");
  } else {
    const diff = level.target - total;
    const direction = diff > 0 ? "add" : "remove";
    showFeedback(
      `Current total is ${formatNumber(total)} — ${direction} ${formatNumber(Math.abs(diff))} to match ${formatNumber(level.target)}.`
    );
  }
}

function toggleSoundStub() {
  state.soundEnabled = !state.soundEnabled;
  dom.btnSoundToggle.setAttribute("aria-pressed", String(state.soundEnabled));
  dom.soundIcon.innerHTML = state.soundEnabled ? "&#128266;" : "&#128264;";
  if (state.currentScreen === "game") {
    showFeedback(
      state.soundEnabled
        ? "Audio toggled ON (sound effects planned for Phase 2)."
        : "Audio toggled OFF."
    );
  }
}

/* =========================================================
   EVENT BINDING
   ========================================================= */
function bindEvents() {
  // Title Screen
  dom.btnPlay.addEventListener("click", () => showScreen("levels"));
  dom.btnQuickStart.addEventListener("click", () => startLevel(0));
  dom.btnTitleHelp.addEventListener("click", () => openModal("help"));

  // Level Select Screen
  dom.btnLevelsBack.addEventListener("click", () => showScreen("title"));
  dom.btnLevelsHelp.addEventListener("click", () => openModal("help"));

  // Game HUD & Bottom Controls
  dom.btnGameLevels.addEventListener("click", () => showScreen("levels"));
  dom.btnSoundToggle.addEventListener("click", toggleSoundStub);
  dom.btnPause.addEventListener("click", () => openModal("pause"));

  dom.btnPrevLevel.addEventListener("click", () => {
    if (state.currentLevelIndex > 0) {
      startLevel(state.currentLevelIndex - 1);
    }
  });
  dom.btnNextLevel.addEventListener("click", () => {
    if (state.currentLevelIndex < LEVELS.length - 1) {
      startLevel(state.currentLevelIndex + 1);
    }
  });
  dom.btnReset.addEventListener("click", resetBeads);
  dom.btnVerify.addEventListener("click", verifyManifest);

  // Pause Modal
  dom.btnPauseResume.addEventListener("click", () => closeModal("pause"));
  dom.btnPauseRestart.addEventListener("click", () => {
    closeModal("pause");
    resetBeads();
  });
  dom.btnPauseHelp.addEventListener("click", () => {
    closeModal("pause");
    openModal("help");
  });
  dom.btnPauseLevels.addEventListener("click", () => showScreen("levels"));
  dom.btnPauseHome.addEventListener("click", () => showScreen("title"));

  // Complete Modal
  dom.btnCompleteNext.addEventListener("click", () => {
    closeModal("complete");
    if (state.currentLevelIndex < LEVELS.length - 1) {
      startLevel(state.currentLevelIndex + 1);
    } else {
      showScreen("levels");
    }
  });
  dom.btnCompleteReplay.addEventListener("click", () => {
    closeModal("complete");
    resetBeads();
  });
  dom.btnCompleteChart.addEventListener("click", () => showScreen("levels"));

  // Generic modal close buttons & backdrop click
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeModal(btn.dataset.closeModal);
    });
  });

  Object.entries(dom.modals).forEach(([name, backdrop]) => {
    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) {
        closeModal(name);
      }
    });
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (event) => {
    const openModalName = getOpenModalName();

    if (event.key === "Escape") {
      if (openModalName) {
        closeModal(openModalName);
      } else if (state.currentScreen === "game") {
        openModal("pause");
      }
      return;
    }

    if (openModalName) return;

    if (event.key.toLowerCase() === "r" && state.currentScreen === "game") {
      resetBeads();
    }
  });
}

/* =========================================================
   INITIALIZATION
   ========================================================= */
function init() {
  cacheDom();
  renderLevelGrid();
  bindEvents();
}

document.addEventListener("DOMContentLoaded", init);
