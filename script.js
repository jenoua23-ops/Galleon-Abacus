/* =========================================================
   GALLEON ABACUS — PHASE 2: PIRATE MAIN MENU & SETTINGS
   Pure Vanilla JavaScript (No Frameworks)
   ========================================================= */

"use strict";

const STORAGE_KEY = "galleon_abacus_settings_v1";
const PROGRESS_STORAGE_KEY = "galleon_abacus_progress_v1";
const AUDIO_CONTEXT_STATE = {
  context: null,
  masterGain: null,
  musicGain: null,
  musicTimer: null,
  musicStep: 0
};

const DIR_VECTORS = {
  N: { dr: -1, dc: 0, arrow: "↑" },
  E: { dr: 0, dc: 1, arrow: "→" },
  S: { dr: 1, dc: 0, arrow: "↓" },
  W: { dr: 0, dc: -1, arrow: "←" }
};

/** Exact 90-degree flat-mirror reflection tables (screen coords: +r = S, +c = E) */
const REFLECT_MAP = {
  "/": { E: "N", N: "E", W: "S", S: "W" },
  "\\": { E: "S", S: "E", W: "N", N: "W" }
};

/**
 * 10 Level Configurations (Abacus Target + Rotating Mirror Optics)
 * Each mirror starts misaligned so rotating mirrors 90° reflects the sunbeam
 * around reef crates to light the target beacon.
 */
const LEVELS = [
  {
    id: 1,
    code: "01",
    title: "Harbor Tally",
    difficulty: "Novice",
    rodCount: 3,
    target: 12,
    timerSeconds: 300,
    objective: "Count 12 crates on the abacus and rotate the mirrors to light the beacon.",
    placeholderNote: "Rotate mirrors 90° to guide the sunbeam.",
    optics: {
      rows: 3,
      cols: 5,
      source: { r: 0, c: 0, dir: "E" },
      target: { r: 2, c: 4 },
      obstacles: [{ r: 2, c: 2 }],
      mirrors: [
        { r: 0, c: 3, initial: "/", solution: "\\" },
        { r: 2, c: 3, initial: "/", solution: "\\" }
      ]
    }
  },
  {
    id: 2,
    code: "02",
    title: "Quartermaster's Ledger",
    difficulty: "Sailor",
    rodCount: 4,
    target: 47,
    timerSeconds: 285,
    objective: "Count 47 supply barrels and bounce the lantern beam past the reef crates.",
    placeholderNote: "Watch for crate and wall collisions.",
    optics: {
      rows: 3,
      cols: 5,
      source: { r: 2, c: 0, dir: "E" },
      target: { r: 0, c: 4 },
      obstacles: [{ r: 0, c: 1 }, { r: 1, c: 4 }],
      mirrors: [
        { r: 2, c: 2, initial: "\\", solution: "/" },
        { r: 0, c: 2, initial: "\\", solution: "/" }
      ]
    }
  },
  {
    id: 3,
    code: "03",
    title: "Spice Manifest",
    difficulty: "Navigator",
    rodCount: 4,
    target: 168,
    timerSeconds: 270,
    objective: "Log 168 spice chests and align all 3 brass mirrors to the lower beacon.",
    placeholderNote: "3-mirror S-bend reflection.",
    optics: {
      rows: 4,
      cols: 5,
      source: { r: 0, c: 0, dir: "E" },
      target: { r: 3, c: 1 },
      obstacles: [{ r: 1, c: 1 }, { r: 1, c: 3 }],
      mirrors: [
        { r: 0, c: 4, initial: "/", solution: "\\" },
        { r: 2, c: 4, initial: "\\", solution: "/" },
        { r: 2, c: 1, initial: "\\", solution: "/" }
      ]
    }
  },
  {
    id: 4,
    code: "04",
    title: "Crosswind Cargo",
    difficulty: "First Mate",
    rodCount: 5,
    target: 1205,
    timerSeconds: 255,
    objective: "Log 1,205 knots and route the north lantern beam through 4 rotating mirrors.",
    placeholderNote: "4-mirror zigzag navigation.",
    optics: {
      rows: 4,
      cols: 5,
      source: { r: 3, c: 0, dir: "N" },
      target: { r: 0, c: 4 },
      obstacles: [{ r: 3, c: 1 }, { r: 2, c: 3 }],
      mirrors: [
        { r: 1, c: 0, initial: "\\", solution: "/" },
        { r: 1, c: 2, initial: "/", solution: "\\" },
        { r: 3, c: 2, initial: "/", solution: "\\" },
        { r: 3, c: 4, initial: "\\", solution: "/" }
      ]
    }
  },
  {
    id: 5,
    code: "05",
    title: "Captain's Lockbox",
    difficulty: "Quartermaster",
    rodCount: 5,
    target: 4639,
    timerSeconds: 240,
    objective: "Dial 4,639 doubloons and weave the sunbeam around 3 guarded crates.",
    placeholderNote: "6×4 mirror chamber with tight turns.",
    optics: {
      rows: 4,
      cols: 6,
      source: { r: 0, c: 0, dir: "S" },
      target: { r: 3, c: 5 },
      obstacles: [{ r: 0, c: 2 }, { r: 1, c: 4 }, { r: 3, c: 3 }],
      mirrors: [
        { r: 2, c: 0, initial: "/", solution: "\\" },
        { r: 2, c: 3, initial: "\\", solution: "/" },
        { r: 0, c: 3, initial: "\\", solution: "/" },
        { r: 0, c: 5, initial: "/", solution: "\\" }
      ]
    }
  },
  {
    id: 6,
    code: "06",
    title: "Armada Balance",
    difficulty: "Captain",
    rodCount: 6,
    target: 25840,
    timerSeconds: 225,
    objective: "Total 25,840 fleet supplies and align all 5 mirrors across the grand deck.",
    placeholderNote: "Finale 5-mirror reflection course.",
    optics: {
      rows: 4,
      cols: 6,
      source: { r: 0, c: 1, dir: "S" },
      target: { r: 0, c: 5 },
      obstacles: [{ r: 1, c: 5 }, { r: 2, c: 2 }, { r: 2, c: 5 }],
      mirrors: [
        { r: 3, c: 1, initial: "/", solution: "\\" },
        { r: 3, c: 4, initial: "\\", solution: "/" },
        { r: 1, c: 4, initial: "/", solution: "\\" },
        { r: 1, c: 2, initial: "/", solution: "\\" },
        { r: 0, c: 2, initial: "\\", solution: "/" }
      ]
    }
  },
  {
    id: 7,
    code: "07",
    title: "Stormglass Route",
    difficulty: "Captain",
    rodCount: 6,
    target: 38124,
    timerSeconds: 210,
    objective: "Count 38,124 stormglass crates and route the beam through 6 turns.",
    placeholderNote: "6-mirror stormglass zigzag.",
    optics: {
      rows: 4,
      cols: 6,
      source: { r: 3, c: 0, dir: "E" },
      target: { r: 3, c: 5 },
      obstacles: [{ r: 1, c: 3 }],
      mirrors: [
        { r: 3, c: 1, initial: "\\", solution: "/" },
        { r: 0, c: 1, initial: "\\", solution: "/" },
        { r: 0, c: 4, initial: "/", solution: "\\" },
        { r: 2, c: 4, initial: "\\", solution: "/" },
        { r: 2, c: 2, initial: "\\", solution: "/" },
        { r: 3, c: 2, initial: "/", solution: "\\" }
      ]
    }
  },
  {
    id: 8,
    code: "08",
    title: "Tidewake Chamber",
    difficulty: "Captain",
    rodCount: 6,
    target: 72563,
    timerSeconds: 195,
    objective: "Log 72,563 tidewake barrels and weave the beam through 4 mirrors.",
    placeholderNote: "Long south-to-north return.",
    optics: {
      rows: 5,
      cols: 6,
      source: { r: 0, c: 0, dir: "S" },
      target: { r: 4, c: 5 },
      obstacles: [{ r: 1, c: 3 }, { r: 3, c: 2 }],
      mirrors: [
        { r: 2, c: 0, initial: "/", solution: "\\" },
        { r: 2, c: 2, initial: "\\", solution: "/" },
        { r: 0, c: 2, initial: "\\", solution: "/" },
        { r: 0, c: 5, initial: "/", solution: "\\" }
      ]
    }
  },
  {
    id: 9,
    code: "09",
    title: "Atlas Vault",
    difficulty: "Admiral",
    rodCount: 6,
    target: 142907,
    timerSeconds: 180,
    objective: "Total 142,907 atlas coins and solve the 5-mirror return course.",
    placeholderNote: "North launch with a double return.",
    optics: {
      rows: 5,
      cols: 7,
      source: { r: 4, c: 0, dir: "N" },
      target: { r: 0, c: 6 },
      obstacles: [{ r: 2, c: 2 }, { r: 3, c: 4 }, { r: 4, c: 5 }],
      mirrors: [
        { r: 1, c: 0, initial: "\\", solution: "/" },
        { r: 1, c: 3, initial: "/", solution: "\\" },
        { r: 4, c: 3, initial: "\\", solution: "/" },
        { r: 4, c: 1, initial: "/", solution: "\\" },
        { r: 0, c: 1, initial: "\\", solution: "/" }
      ]
    }
  },
  {
    id: 10,
    code: "10",
    title: "Final Armada",
    difficulty: "Admiral",
    rodCount: 6,
    target: 506321,
    timerSeconds: 165,
    objective: "Balance 506,321 final fleet supplies across the 6-mirror grand course.",
    placeholderNote: "Finale 6-mirror grand course.",
    optics: {
      rows: 5,
      cols: 7,
      source: { r: 0, c: 0, dir: "E" },
      target: { r: 4, c: 0 },
      obstacles: [],
      mirrors: [
        { r: 0, c: 2, initial: "/", solution: "\\" },
        { r: 4, c: 2, initial: "/", solution: "\\" },
        { r: 4, c: 4, initial: "\\", solution: "/" },
        { r: 1, c: 4, initial: "/", solution: "\\" },
        { r: 1, c: 1, initial: "\\", solution: "/" },
        { r: 4, c: 1, initial: "\\", solution: "/" }
      ]
    }
  },
  {
    id: 11,
    code: "11",
    title: "Moonlit Current",
    difficulty: "Admiral",
    rodCount: 6,
    target: 102345,
    timerSeconds: 120,
    objective: "Count 102,345 moonlit crates and guide the beam to the southeast beacon.",
    placeholderNote: "3-mirror southeast return.",
    optics: {
      rows: 5,
      cols: 7,
      source: { r: 0, c: 0, dir: "E" },
      target: { r: 4, c: 6 },
      obstacles: [{ r: 4, c: 2 }, { r: 4, c: 4 }, { r: 4, c: 3 }],
      mirrors: [
        { r: 0, c: 5, initial: "/", solution: "\\" },
        { r: 3, c: 6, initial: "/", solution: "\\" },
        { r: 3, c: 5, initial: "/", solution: "\\" }
      ]
    }
  },
  {
    id: 12,
    code: "12",
    title: "Coral Compass",
    difficulty: "Admiral",
    rodCount: 6,
    target: 204678,
    timerSeconds: 110,
    objective: "Log 204,678 coral barrels and weave the northbound beam through 4 mirrors.",
    placeholderNote: "4-mirror northbound weave.",
    optics: {
      rows: 5,
      cols: 7,
      source: { r: 4, c: 0, dir: "N" },
      target: { r: 0, c: 6 },
      obstacles: [{ r: 4, c: 5 }, { r: 3, c: 3 }, { r: 1, c: 3 }],
      mirrors: [
        { r: 2, c: 5, initial: "/", solution: "\\" },
        { r: 3, c: 5, initial: "/", solution: "\\" },
        { r: 3, c: 6, initial: "\\", solution: "/" },
        { r: 2, c: 0, initial: "\\", solution: "/" }
      ]
    }
  },
  {
    id: 13,
    code: "13",
    title: "Duskwater Gate",
    difficulty: "Admiral",
    rodCount: 6,
    target: 315789,
    timerSeconds: 100,
    objective: "Total 315,789 duskwater coins and route the west beam to the southwest gate.",
    placeholderNote: "4-mirror west-to-south route.",
    optics: {
      rows: 5,
      cols: 7,
      source: { r: 0, c: 6, dir: "W" },
      target: { r: 4, c: 0 },
      obstacles: [{ r: 3, c: 5 }, { r: 2, c: 2 }, { r: 3, c: 0 }],
      mirrors: [
        { r: 4, c: 1, initial: "\\", solution: "/" },
        { r: 1, c: 0, initial: "/", solution: "\\" },
        { r: 0, c: 0, initial: "\\", solution: "/" },
        { r: 1, c: 1, initial: "/", solution: "\\" }
      ]
    }
  },
  {
    id: 14,
    code: "14",
    title: "Starboard Vault",
    difficulty: "Admiral",
    rodCount: 6,
    target: 426901,
    timerSeconds: 90,
    objective: "Balance 426,901 starboard doubloons across a 5-mirror return course.",
    placeholderNote: "5-mirror northwestern return.",
    optics: {
      rows: 5,
      cols: 7,
      source: { r: 4, c: 6, dir: "N" },
      target: { r: 0, c: 0 },
      obstacles: [{ r: 2, c: 0 }, { r: 1, c: 2 }, { r: 4, c: 5 }],
      mirrors: [
        { r: 3, c: 4, initial: "\\", solution: "/" },
        { r: 2, c: 2, initial: "\\", solution: "/" },
        { r: 2, c: 6, initial: "/", solution: "\\" },
        { r: 0, c: 4, initial: "/", solution: "\\" },
        { r: 3, c: 2, initial: "/", solution: "\\" }
      ]
    }
  },
  {
    id: 15,
    code: "15",
    title: "Blackwake Ledger",
    difficulty: "Admiral",
    rodCount: 6,
    target: 537012,
    timerSeconds: 80,
    objective: "Count 537,012 blackwake barrels and descend through 5 mirrors.",
    placeholderNote: "5-mirror southbound chamber.",
    optics: {
      rows: 5,
      cols: 7,
      source: { r: 0, c: 0, dir: "S" },
      target: { r: 4, c: 6 },
      obstacles: [{ r: 0, c: 4 }, { r: 0, c: 6 }, { r: 4, c: 0 }],
      mirrors: [
        { r: 3, c: 5, initial: "\\", solution: "/" },
        { r: 4, c: 2, initial: "/", solution: "\\" },
        { r: 3, c: 0, initial: "/", solution: "\\" },
        { r: 1, c: 2, initial: "\\", solution: "/" },
        { r: 1, c: 5, initial: "/", solution: "\\" }
      ]
    }
  },
  {
    id: 16,
    code: "16",
    title: "Lantern Reef",
    difficulty: "Admiral",
    rodCount: 6,
    target: 648123,
    timerSeconds: 70,
    objective: "Log 648,123 lantern reef crates and cross the 5-mirror western course.",
    placeholderNote: "5-mirror western crossing.",
    optics: {
      rows: 5,
      cols: 7,
      source: { r: 4, c: 6, dir: "W" },
      target: { r: 0, c: 0 },
      obstacles: [{ r: 2, c: 6 }, { r: 2, c: 1 }, { r: 4, c: 3 }],
      mirrors: [
        { r: 2, c: 3, initial: "/", solution: "\\" },
        { r: 1, c: 3, initial: "/", solution: "\\" },
        { r: 1, c: 0, initial: "/", solution: "\\" },
        { r: 2, c: 4, initial: "/", solution: "\\" },
        { r: 4, c: 4, initial: "/", solution: "\\" }
      ]
    }
  },
  {
    id: 17,
    code: "17",
    title: "Tempest Archive",
    difficulty: "Admiral",
    rodCount: 6,
    target: 759234,
    timerSeconds: 60,
    objective: "Total 759,234 tempest archives and solve the 6-mirror southeast route.",
    placeholderNote: "6-mirror southeast archive route.",
    optics: {
      rows: 5,
      cols: 7,
      source: { r: 0, c: 0, dir: "E" },
      target: { r: 4, c: 6 },
      obstacles: [{ r: 4, c: 1 }, { r: 3, c: 0 }, { r: 0, c: 4 }],
      mirrors: [
        { r: 2, c: 2, initial: "/", solution: "\\" },
        { r: 4, c: 4, initial: "/", solution: "\\" },
        { r: 2, c: 5, initial: "/", solution: "\\" },
        { r: 3, c: 4, initial: "\\", solution: "/" },
        { r: 0, c: 2, initial: "/", solution: "\\" },
        { r: 3, c: 5, initial: "\\", solution: "/" }
      ]
    }
  },
  {
    id: 18,
    code: "18",
    title: "Deepsea Meridian",
    difficulty: "Admiral",
    rodCount: 6,
    target: 860345,
    timerSeconds: 50,
    objective: "Count 860,345 deepsea supplies and weave through 6 mirrors.",
    placeholderNote: "6-mirror northbound meridian.",
    optics: {
      rows: 5,
      cols: 7,
      source: { r: 4, c: 0, dir: "N" },
      target: { r: 0, c: 6 },
      obstacles: [{ r: 0, c: 4 }, { r: 1, c: 2 }, { r: 3, c: 1 }],
      mirrors: [
        { r: 0, c: 3, initial: "/", solution: "\\" },
        { r: 0, c: 1, initial: "\\", solution: "/" },
        { r: 2, c: 3, initial: "/", solution: "\\" },
        { r: 1, c: 0, initial: "\\", solution: "/" },
        { r: 1, c: 1, initial: "\\", solution: "/" },
        { r: 2, c: 6, initial: "\\", solution: "/" }
      ]
    }
  },
  {
    id: 19,
    code: "19",
    title: "Crown Current",
    difficulty: "Admiral",
    rodCount: 6,
    target: 971456,
    timerSeconds: 40,
    objective: "Log 971,456 crown-current coins and solve the 6-mirror southwest course.",
    placeholderNote: "6-mirror southwest crown course.",
    optics: {
      rows: 5,
      cols: 7,
      source: { r: 0, c: 6, dir: "W" },
      target: { r: 4, c: 0 },
      obstacles: [{ r: 2, c: 5 }, { r: 0, c: 0 }, { r: 2, c: 1 }],
      mirrors: [
        { r: 4, c: 4, initial: "\\", solution: "/" },
        { r: 4, c: 2, initial: "\\", solution: "/" },
        { r: 0, c: 4, initial: "\\", solution: "/" },
        { r: 2, c: 2, initial: "\\", solution: "/" },
        { r: 4, c: 3, initial: "/", solution: "\\" },
        { r: 2, c: 3, initial: "/", solution: "\\" }
      ]
    }
  },
  {
    id: 20,
    code: "20",
    title: "Final Horizon",
    difficulty: "Admiral",
    rodCount: 6,
    target: 999999,
    timerSeconds: 30,
    objective: "Balance 999,999 final horizon supplies across the 6-mirror grand course.",
    placeholderNote: "6-mirror final horizon course.",
    optics: {
      rows: 5,
      cols: 7,
      source: { r: 4, c: 6, dir: "N" },
      target: { r: 0, c: 0 },
      obstacles: [{ r: 0, c: 3 }, { r: 2, c: 4 }, { r: 1, c: 1 }],
      mirrors: [
        { r: 3, c: 0, initial: "/", solution: "\\" },
        { r: 3, c: 3, initial: "/", solution: "\\" },
        { r: 1, c: 5, initial: "\\", solution: "/" },
        { r: 4, c: 3, initial: "/", solution: "\\" },
        { r: 4, c: 5, initial: "\\", solution: "/" },
        { r: 1, c: 6, initial: "/", solution: "\\" }
      ]
    }
  }
];

const DEFAULT_SETTINGS = {
  soundEnabled: false,
  musicEnabled: false,
  volume: 70,
  animationsEnabled: true
};

/** Application State */
const state = {
  currentScreen: "title",
  previousScreen: "title",
  currentLevelIndex: 0,
  rods: [], // [{ upper: 0 | 1, lower: 0..4 }, ...] left-to-right (highest to 1s)
  moves: 0,
  settings: { ...DEFAULT_SETTINGS },
  verifiedLevels: new Set(),
  levelScores: {},
  hintUsage: {},
  history: [], // Undo stack of [{ rods, moves }]
  mirrors: [], // [{ r, c, type: "/" | "\\", initial }]
  mirrorRotations: 0,
  lastTrace: null,
  beamCoords: [],
  beamCumLengths: [],
  beamTotalLength: 0,
  beamDistance: 0,
  beamBurstUntil: 0,
  beamLastFrameTime: 0,
  beamRafId: null,
  beamLastNodeIdx: -1,
  activeDragCleanup: null,
  feedbackTimer: null,
  savedBadgeTimer: null,
  resetArmed: false,
  resetArmTimer: null,
  effectCleanupTimer: null,
  timerDurationMs: 0,
  timerRemainingMs: 0,
  timerDeadline: 0,
  timerIntervalId: null,
  timerRunning: false,
  timerPaused: false,
  timerTimedOut: false,
  timerCompletionMs: 0,
  gamePaused: false
};

/** Cached DOM References */
const dom = {};

function cacheDom() {
  dom.screens = {
    title: document.getElementById("screen-title"),
    levels: document.getElementById("screen-levels"),
    settings: document.getElementById("screen-settings"),
    game: document.getElementById("screen-game")
  };

  dom.modals = {
    help: document.getElementById("modal-help"),
    pause: document.getElementById("modal-pause"),
    complete: document.getElementById("modal-complete"),
    defeat: document.getElementById("modal-defeat")
  };

  // Main Menu controls
  dom.btnPlay = document.getElementById("btn-play");
  dom.btnLevels = document.getElementById("btn-levels");
  dom.btnSettings = document.getElementById("btn-settings");
  dom.btnTitleHelp = document.getElementById("btn-title-help");
  dom.menuProgressBadge = document.getElementById("menu-progress-badge");

  // Level select controls
  dom.btnLevelsBack = document.getElementById("btn-levels-back");
  dom.btnLevelsHelp = document.getElementById("btn-levels-help");
  dom.levelsProgress = document.getElementById("levels-progress");
  dom.levelGrid = document.getElementById("level-grid");

  // Settings controls
  dom.btnSettingsBack = document.getElementById("btn-settings-back");
  dom.btnSettingsMenu = document.getElementById("btn-settings-menu");
  dom.settingsSavedStatus = document.getElementById("settings-saved-status");
  dom.toggleSfx = document.getElementById("toggle-sfx");
  dom.toggleMusic = document.getElementById("toggle-music");
  dom.rangeVolume = document.getElementById("range-volume");
  dom.volumeValue = document.getElementById("volume-value");
  dom.toggleMotion = document.getElementById("toggle-motion");
  dom.btnResetProgress = document.getElementById("btn-reset-progress");
  dom.settingsFeedback = document.getElementById("settings-feedback");

  // Game HUD & board
  dom.btnGameLevels = document.getElementById("btn-game-levels");
  dom.hudLevelCode = document.getElementById("hud-level-code");
  dom.gameLevelTitle = document.getElementById("game-level-title");
  dom.hudTarget = document.getElementById("hud-target");
  dom.hudCurrent = document.getElementById("hud-current");
  dom.statCurrentPill = document.getElementById("stat-current-pill");
  dom.hudBeam = document.getElementById("hud-beam");
  dom.hudTime = document.getElementById("hud-time");
  dom.statTimePill = document.getElementById("stat-time-pill");
  dom.statBeamPill = document.getElementById("stat-beam-pill");
  dom.hudMoves = document.getElementById("hud-moves");
  dom.btnSoundToggle = document.getElementById("btn-sound-toggle");
  dom.btnTimerRestart = document.getElementById("btn-timer-restart");
  dom.btnHint = document.getElementById("btn-hint");
  dom.soundIcon = document.getElementById("sound-icon");
  dom.btnPause = document.getElementById("btn-pause");
  dom.effectLayer = document.getElementById("effect-layer");

  dom.gameObjectiveText = document.getElementById("game-objective-text");
  dom.gameRodMeta = document.getElementById("game-rod-meta");
  dom.checkMirrors = document.getElementById("check-mirrors");
  dom.checkBeam = document.getElementById("check-beam");
  dom.checkAbacus = document.getElementById("check-abacus");

  // Phase 5: Rotating mirrors deck
  dom.mirrorBoard = document.getElementById("mirror-board");
  dom.mirrorGrid = document.getElementById("mirror-grid");
  dom.beamSvg = document.getElementById("beam-svg");
  dom.beamGlowLine = document.getElementById("beam-glow-line");
  dom.beamCoreLine = document.getElementById("beam-core-line");
  dom.beamNodes = document.getElementById("beam-nodes");
  dom.beamImpactRing = document.getElementById("beam-impact-ring");
  dom.beamSparks = document.getElementById("beam-sparks");
  dom.beamImpact = document.getElementById("beam-impact");
  dom.beamPhoton = document.getElementById("beam-photon");
  dom.beamPhotonCore = document.getElementById("beam-photon-core");
  dom.mirrorDirectionReadout = document.getElementById("mirror-direction-readout");
  dom.mirrorTelemetryReadout = document.getElementById("mirror-telemetry-readout");
  dom.mirrorCollisionReadout = document.getElementById("mirror-collision-readout");
  dom.mirrorRotationsMeta = document.getElementById("mirror-rotations-meta");
  dom.btnPulseBeam = document.getElementById("btn-pulse-beam");
  dom.btnResetMirrors = document.getElementById("btn-reset-mirrors");

  dom.abacusRods = document.getElementById("abacus-rods");
  dom.boardBreakdown = document.getElementById("board-breakdown");
  dom.gameFeedback = document.getElementById("game-feedback");
  dom.controlsPhaseNote = document.getElementById("controls-phase-note");

  // Bottom controls
  dom.btnPrevLevel = document.getElementById("btn-prev-level");
  dom.btnNextLevel = document.getElementById("btn-next-level");
  dom.btnUndo = document.getElementById("btn-undo");
  dom.btnReset = document.getElementById("btn-reset");
  dom.btnVerify = document.getElementById("btn-verify");

  // Pause modal controls
  dom.btnPauseResume = document.getElementById("btn-pause-resume");
  dom.btnPauseRestart = document.getElementById("btn-pause-restart");
  dom.btnPauseSettings = document.getElementById("btn-pause-settings");
  dom.btnPauseHelp = document.getElementById("btn-pause-help");
  dom.btnPauseLevels = document.getElementById("btn-pause-levels");
  dom.btnPauseHome = document.getElementById("btn-pause-home");

  // Complete modal controls
  dom.completeLevelLabel = document.getElementById("complete-level-label");
  dom.completeLevelProgress = document.getElementById("complete-level-progress");
  dom.completeObjective = document.getElementById("complete-objective");
  dom.completeTarget = document.getElementById("complete-target");
  dom.completeMoves = document.getElementById("complete-moves");
  dom.completeRotations = document.getElementById("complete-rotations");
  dom.completeTime = document.getElementById("complete-time");
  dom.completeScore = document.getElementById("complete-score");
  dom.completeStars = document.getElementById("complete-stars");
  dom.completeMessage = document.getElementById("complete-message");
  dom.defeatLevelLabel = document.getElementById("defeat-level-label");
  dom.defeatReason = document.getElementById("defeat-reason");
  dom.defeatStars = document.getElementById("defeat-stars");
  dom.defeatTarget = document.getElementById("defeat-target");
  dom.defeatMoves = document.getElementById("defeat-moves");
  dom.defeatRotations = document.getElementById("defeat-rotations");
  dom.defeatScore = document.getElementById("defeat-score");
  dom.btnDefeatReplay = document.getElementById("btn-defeat-replay");
  dom.btnDefeatChart = document.getElementById("btn-defeat-chart");
  dom.btnCompleteNext = document.getElementById("btn-complete-next");
  dom.btnCompleteReplay = document.getElementById("btn-complete-replay");
  dom.btnCompleteChart = document.getElementById("btn-complete-chart");
}

/* =========================================================
   HELPERS & SETTINGS STORAGE
   ========================================================= */
function formatNumber(num) {
  return num.toLocaleString("en-US");
}

function entriesToObject(entries) {
  const output = {};
  entries.forEach(([key, value]) => {
    output[key] = value;
  });
  return output;
}

function formatTime(ms, includeTenths = false) {
  const safeMs = Math.max(0, ms);
  const totalSeconds = Math.floor(safeMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const tenths = Math.floor((safeMs % 1000) / 100);
  return `${minutes}:${String(seconds).padStart(2, "0")}${includeTenths ? `.${tenths}` : ""}`;
}

function getAudioContext() {
  const AudioContextClass =
    typeof window.AudioContext === "function"
      ? window.AudioContext
      : typeof window.webkitAudioContext === "function"
        ? window.webkitAudioContext
        : null;
  if (AudioContextClass) {
    if (!AUDIO_CONTEXT_STATE.context) {
      AUDIO_CONTEXT_STATE.context = new AudioContextClass();
      AUDIO_CONTEXT_STATE.masterGain = AUDIO_CONTEXT_STATE.context.createGain();
      AUDIO_CONTEXT_STATE.musicGain = AUDIO_CONTEXT_STATE.context.createGain();
      AUDIO_CONTEXT_STATE.masterGain.gain.value =
        state.settings.volume / 100;
      AUDIO_CONTEXT_STATE.musicGain.gain.value = 0.24;
      AUDIO_CONTEXT_STATE.musicGain.connect(AUDIO_CONTEXT_STATE.masterGain);
      AUDIO_CONTEXT_STATE.masterGain.connect(
        AUDIO_CONTEXT_STATE.context.destination
      );
    }
    if (AUDIO_CONTEXT_STATE.context.state === "suspended") {
      AUDIO_CONTEXT_STATE.context.resume();
    }
    return AUDIO_CONTEXT_STATE.context;
  }
  return null;
}

function applyMasterVolume() {
  if (!AUDIO_CONTEXT_STATE.masterGain || !AUDIO_CONTEXT_STATE.context) return;
  const gain = Math.max(0, Math.min(1, state.settings.volume / 100));
  AUDIO_CONTEXT_STATE.masterGain.gain.setTargetAtTime(
    gain,
    AUDIO_CONTEXT_STATE.context.currentTime,
    0.02
  );
}

function playTone({
  frequency,
  duration = 0.12,
  type = "sine",
  volume = 0.12,
  delay = 0,
  destination = null
}) {
  const context = getAudioContext();
  if (!context || !AUDIO_CONTEXT_STATE.masterGain) return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const start = context.currentTime + delay;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(destination || AUDIO_CONTEXT_STATE.masterGain);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function playButtonClick() {
  if (!state.settings.soundEnabled) return;
  playTone({ frequency: 560, duration: 0.045, type: "triangle", volume: 0.028 });
}

function playMirrorRotation() {
  if (!state.settings.soundEnabled) return;
  playTone({ frequency: 360, duration: 0.07, type: "triangle", volume: 0.048 });
  playTone({
    frequency: 720,
    duration: 0.09,
    type: "sine",
    volume: 0.038,
    delay: 0.045
  });
}

function playPuzzleSuccess() {
  if (!state.settings.soundEnabled) return;
  [523, 659, 784, 1047, 1319].forEach((frequency, index) => {
    playTone({
      frequency,
      duration: 0.16,
      type: "sine",
      volume: 0.075,
      delay: index * 0.095
    });
  });
}

function playPuzzleFailure() {
  if (!state.settings.soundEnabled) return;
  playTone({ frequency: 196, duration: 0.16, type: "triangle", volume: 0.055 });
  playTone({
    frequency: 146,
    duration: 0.24,
    type: "triangle",
    volume: 0.05,
    delay: 0.12
  });
}

function stopBackgroundMusic() {
  if (AUDIO_CONTEXT_STATE.musicTimer !== null && typeof window.clearInterval === "function") {
    window.clearInterval(AUDIO_CONTEXT_STATE.musicTimer);
  }
  AUDIO_CONTEXT_STATE.musicTimer = null;
}

function playMusicStep() {
  if (!state.settings.musicEnabled || !AUDIO_CONTEXT_STATE.musicGain) return;
  const notes = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23];
  const frequency = notes[AUDIO_CONTEXT_STATE.musicStep % notes.length];
  playTone({
    frequency,
    duration: 0.34,
    type: "triangle",
    volume: 0.05,
    destination: AUDIO_CONTEXT_STATE.musicGain
  });
  AUDIO_CONTEXT_STATE.musicStep += 1;
}

function startBackgroundMusic() {
  stopBackgroundMusic();
  if (!state.settings.musicEnabled) return;
  getAudioContext();
  if (!AUDIO_CONTEXT_STATE.musicGain) return;
  playMusicStep();
  if (typeof window.setInterval === "function") {
    AUDIO_CONTEXT_STATE.musicTimer = window.setInterval(playMusicStep, 430);
  }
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

function getNextPlayableLevelIndex() {
  const firstUnverified = LEVELS.findIndex((lv) => !state.verifiedLevels.has(lv.id));
  return firstUnverified === -1 ? 0 : firstUnverified;
}

function clearTimerInterval() {
  if (state.timerIntervalId !== null && typeof window.clearInterval === "function") {
    window.clearInterval(state.timerIntervalId);
  }
  state.timerIntervalId = null;
}

function updateTimerDom() {
  if (!dom.hudTime) return;
  const remainingSeconds = Math.ceil(state.timerRemainingMs / 1000);
  dom.hudTime.textContent = formatTime(remainingSeconds * 1000);
  dom.hudTime.classList.toggle("is-timeout", state.timerTimedOut);
  if (dom.statTimePill) {
    dom.statTimePill.classList.toggle("is-timeout", state.timerTimedOut);
  }
}

function handleTimerTimeout() {
  clearTimerInterval();
  state.timerRemainingMs = 0;
  state.timerRunning = false;
  state.timerPaused = false;
  state.timerTimedOut = true;
  state.timerCompletionMs = state.timerDurationMs;
  updateTimerDom();
  showDefeatScreen("Time expired.");
  showFeedback("Time expired. Restart the level to try again.", false);
}

function tickTimer() {
  if (!state.timerRunning || state.timerPaused) return;
  state.timerRemainingMs = Math.max(0, state.timerDeadline - Date.now());
  if (state.timerRemainingMs <= 0) {
    handleTimerTimeout();
    return;
  }
  updateTimerDom();
}

function startLevelTimer() {
  clearTimerInterval();
  const level = getCurrentLevel();
  state.timerDurationMs = level.timerSeconds * 1000;
  state.timerRemainingMs = state.timerDurationMs;
  state.timerDeadline = Date.now() + state.timerDurationMs;
  state.timerRunning = true;
  state.timerPaused = false;
  state.timerTimedOut = false;
  state.timerCompletionMs = 0;
  updateTimerDom();
  if (typeof window.setInterval === "function") {
    state.timerIntervalId = window.setInterval(tickTimer, 250);
  }
}

function pauseTimer() {
  if (!state.timerRunning || state.timerPaused) return;
  state.timerRemainingMs = Math.max(0, state.timerDeadline - Date.now());
  state.timerPaused = true;
  clearTimerInterval();
  updateTimerDom();
}

function resumeTimer() {
  if (!state.timerRunning || !state.timerPaused || state.timerTimedOut) return;
  state.timerDeadline = Date.now() + state.timerRemainingMs;
  state.timerPaused = false;
  if (typeof window.setInterval === "function") {
    state.timerIntervalId = window.setInterval(tickTimer, 250);
  }
}

function pauseGameplay() {
  state.gamePaused = true;
  pauseTimer();
  stopBeamAnimation();
  cancelActiveDrag();
}

function resumeGameplay() {
  state.gamePaused = false;
  resumeTimer();
  if (state.settings.animationsEnabled && state.currentScreen === "game") {
    startBeamAnimation();
  }
}

function stopTimerForCompletion() {
  if (!state.timerRunning) return;
  clearTimerInterval();
  state.timerRemainingMs = Math.max(0, state.timerDeadline - Date.now());
  state.timerCompletionMs = Math.max(0, state.timerDurationMs - state.timerRemainingMs);
  state.timerRunning = false;
  state.timerPaused = false;
}

function getUnlockedLevelCount(verifiedIds = state.verifiedLevels) {
  let count = 1;
  for (let i = 1; i < LEVELS.length; i++) {
    if (!verifiedIds.has(LEVELS[i - 1].id)) break;
    count += 1;
  }
  return count;
}

function normalizeCompletedIds(ids) {
  const validIds = new Set(
    Array.isArray(ids)
      ? ids.filter((id) => Number.isInteger(id) && LEVELS.some((level) => level.id === id))
      : []
  );
  const completed = [];
  for (const level of LEVELS) {
    if (!validIds.has(level.id)) break;
    completed.push(level.id);
  }
  return completed;
}

function deriveUnlockedIds(completedIds) {
  const completedCount = normalizeCompletedIds(completedIds).length;
  const unlockedCount = Math.min(LEVELS.length, completedCount + 1);
  return LEVELS.slice(0, unlockedCount).map((level) => level.id);
}

function getIdealMoveCount(level, target = level.target) {
  const rods = level.rodCount;
  const digits = [];
  let remaining = target;
  for (let power = rods - 1; power >= 0; power--) {
    const unit = Math.pow(10, power);
    const digit = Math.floor(remaining / unit);
    digits.push(digit);
    remaining -= digit * unit;
  }
  return digits.reduce((count, digit) => {
    if (digit === 0) return count;
    if (digit < 5) return count + 1;
    return count + 1 + (digit > 5 ? 1 : 0);
  }, 0);
}

function calculateLevelScore(level, moves, rotations) {
  const idealMoves = getIdealMoveCount(level);
  const idealRotations = level.optics.mirrors.length;
  const extraMoves = Math.max(0, moves - idealMoves);
  const extraRotations = Math.max(0, rotations - idealRotations);
  let stars = 1;
  if (extraMoves <= 2 && extraRotations <= 2) {
    stars = 3;
  } else if (extraMoves <= 6 && extraRotations <= 6) {
    stars = 2;
  }
  const performanceBonus = stars === 3 ? 500 : stars === 2 ? 250 : 0;
  const score = Math.max(
    1000,
    1000 + performanceBonus - extraMoves * 20 - extraRotations * 40
  );
  return { score, stars, idealMoves, idealRotations };
}

function isLevelUnlocked(index) {
  return index >= 0 && index < getUnlockedLevelCount();
}

function loadSettings() {
  try {
    const raw = window.localStorage && window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (typeof parsed.soundEnabled === "boolean") state.settings.soundEnabled = parsed.soundEnabled;
    if (typeof parsed.musicEnabled === "boolean") state.settings.musicEnabled = parsed.musicEnabled;
    if (typeof parsed.animationsEnabled === "boolean") state.settings.animationsEnabled = parsed.animationsEnabled;
    if (typeof parsed.volume === "number" && parsed.volume >= 0 && parsed.volume <= 100) {
      state.settings.volume = Math.round(parsed.volume);
    }

  } catch {
    // Ignore storage errors (e.g., restricted file:// contexts)
  }
}

function loadProgress() {
  try {
    const raw = window.localStorage && window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    const rawIds = Array.isArray(parsed)
      ? parsed
      : parsed && Array.isArray(parsed.completed)
        ? parsed.completed
        : parsed && parsed.verified;
    const completedIds = normalizeCompletedIds(rawIds);
    completedIds.forEach((id) => state.verifiedLevels.add(id));
    if (parsed && !Array.isArray(parsed) && parsed.scores && typeof parsed.scores === "object") {
      Object.entries(parsed.scores).forEach(([id, scoreData]) => {
        const levelId = Number(id);
        if (
          completedIds.includes(levelId) &&
          scoreData &&
          Number.isFinite(scoreData.score) &&
          Number.isInteger(scoreData.stars)
        ) {
          state.levelScores[levelId] = {
            score: scoreData.score,
            stars: Math.max(1, Math.min(3, scoreData.stars)),
            moves: Number.isFinite(scoreData.moves) ? scoreData.moves : 0,
            rotations: Number.isFinite(scoreData.rotations) ? scoreData.rotations : 0
          };
        }
      });
    }
    if (parsed && !Array.isArray(parsed) && parsed.hints && typeof parsed.hints === "object") {
      Object.entries(parsed.hints).forEach(([id, used]) => {
        const levelId = Number(id);
        if (
          completedIds.includes(levelId) &&
          Number.isInteger(used)
        ) {
          state.hintUsage[levelId] = Math.max(0, Math.min(2, used));
        }
      });
    }
  } catch {
    // Ignore storage errors (e.g., restricted file:// contexts)
  }
}

function saveProgress() {
  try {
    if (window.localStorage) {
      const completedIds = normalizeCompletedIds(Array.from(state.verifiedLevels));
      window.localStorage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify({
          completed: completedIds,
          unlocked: deriveUnlockedIds(completedIds),
          scores: entriesToObject(
            Object.entries(state.levelScores).filter(([id]) =>
              completedIds.includes(Number(id))
            )
          ),
          hints: entriesToObject(
            Object.entries(state.hintUsage).filter(([id]) =>
              completedIds.includes(Number(id))
            )
          )
        })
      );
    }
  } catch {
    // Ignore storage write errors gracefully
  }
}

function saveSettings() {
  try {
    if (window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.settings));
    }
  } catch {
    // Ignore storage write errors gracefully
  }
  flashSavedPill();
}

function flashSavedPill() {
  if (!dom.settingsSavedStatus) return;
  dom.settingsSavedStatus.textContent = "Saved";
  dom.settingsSavedStatus.classList.add("is-flash");
  if (state.savedBadgeTimer) clearTimeout(state.savedBadgeTimer);
  state.savedBadgeTimer = setTimeout(() => {
    dom.settingsSavedStatus.classList.remove("is-flash");
  }, 320);
}

function applySettingsToDom() {
  // Audio switches & volume
  syncSwitch(dom.toggleSfx, state.settings.soundEnabled);
  syncSwitch(dom.toggleMusic, state.settings.musicEnabled);
  syncSwitch(dom.toggleMotion, state.settings.animationsEnabled);

  dom.rangeVolume.value = String(state.settings.volume);
  dom.volumeValue.textContent = `${state.settings.volume}%`;

  // Sync game HUD sound toggle button
  dom.btnSoundToggle.setAttribute("aria-pressed", String(state.settings.soundEnabled));
  dom.soundIcon.innerHTML = state.settings.soundEnabled ? "&#128266;" : "&#128264;";
  applyMasterVolume();
  if (state.settings.musicEnabled) {
    startBackgroundMusic();
  } else {
    stopBackgroundMusic();
  }

  // Apply motion preference class on body
  if (document.body && document.body.classList) {
    document.body.classList.toggle("reduce-motion", !state.settings.animationsEnabled);
  }

  // Start or stop the live traveling photon animation based on motion setting
  if (!state.settings.animationsEnabled) {
    stopBeamAnimation();
  } else if (state.currentScreen === "game" && state.beamTotalLength > 0) {
    startBeamAnimation();
  }
}

function syncSwitch(buttonEl, isOn) {
  if (!buttonEl) return;
  buttonEl.classList.toggle("is-on", isOn);
  buttonEl.setAttribute("aria-checked", String(isOn));
  const textEl = buttonEl.querySelector(".switch-text");
  if (textEl) {
    textEl.textContent = isOn ? "On" : "Off";
  }
}

function disarmResetProgress() {
  state.resetArmed = false;
  if (state.resetArmTimer) {
    clearTimeout(state.resetArmTimer);
    state.resetArmTimer = null;
  }
  dom.btnResetProgress.classList.remove("is-armed");
  dom.btnResetProgress.textContent = "Reset Progress";
}

function updateProgressBadges() {
  const verifiedCount = state.verifiedLevels.size;
  const label = `${verifiedCount} / ${LEVELS.length}`;
  if (dom.menuProgressBadge) {
    dom.menuProgressBadge.textContent = `${label} Charts Verified`;
  }
  if (dom.levelsProgress) {
    dom.levelsProgress.textContent = `${label} Charts Verified`;
  }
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
  if (!dom.screens[name]) return;

  closeAllModals();
  clearFeedback();

  if (name === "settings" && state.currentScreen !== "settings") {
    state.previousScreen = state.currentScreen;
    disarmResetProgress();
    dom.settingsFeedback.hidden = true;
  }

  Object.entries(dom.screens).forEach(([key, el]) => {
    el.classList.toggle("active", key === name);
  });
  state.currentScreen = name;

  if (name === "game" && dom.screens.game) {
    dom.screens.game.classList.remove("is-level-transition");
    void dom.screens.game.offsetWidth;
    dom.screens.game.classList.add("is-level-transition");
  }

  if (name === "game") {
    resumeGameplay();
  } else {
    pauseGameplay();
  }

  if (name === "levels") {
    renderLevelGrid();
  }
  if (name === "title") {
    updateProgressBadges();
  }
  if (name !== "game") {
    stopBeamAnimation();
  }

  window.scrollTo({ top: 0, behavior: "auto" });
}

function openModal(name) {
  const modal = dom.modals[name];
  if (!modal) return;
  modal.hidden = false;
  if (state.currentScreen === "game" && name !== "complete") {
    pauseGameplay();
  }

  const firstButton = modal.querySelector("button:not(.btn-close), .btn-close");
  if (firstButton) {
    firstButton.focus();
  }
}

function showDefeatScreen(reason) {
  const level = getCurrentLevel();
  dom.defeatLevelLabel.textContent = `Level ${level.code} • ${level.title}`;
  dom.defeatReason.textContent = reason;
  dom.defeatStars.textContent = "☆☆☆";
  dom.defeatStars.setAttribute("aria-label", "No stars earned");
  dom.defeatTarget.textContent = formatNumber(level.target);
  dom.defeatMoves.textContent = String(state.moves);
  dom.defeatRotations.textContent = String(state.mirrorRotations);
  dom.defeatScore.textContent = "0";
  openModal("defeat");
}

function closeModal(name) {
  const modal = dom.modals[name];
  if (modal) {
    modal.hidden = true;
  }
  if (state.currentScreen === "game" && name !== "complete") {
    resumeGameplay();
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
  updateProgressBadges();

  const fragment = document.createDocumentFragment();

  LEVELS.forEach((level, index) => {
    const isVerified = state.verifiedLevels.has(level.id);
    const isUnlocked = isLevelUnlocked(index);
    const scoreData = state.levelScores[level.id];
    const hintsUsed = state.hintUsage[level.id] || 0;

    const card = document.createElement("article");
    card.className = `level-card${isVerified ? " is-verified" : ""}${isUnlocked ? "" : " is-locked"}`;
    card.setAttribute("role", "listitem");

    const head = document.createElement("div");
    head.className = "level-card-head";

    const badge = document.createElement("span");
    badge.className = "level-num-badge";
    badge.textContent = level.code;

    const status = document.createElement("span");
    status.className = "level-status-pill";
    status.textContent = isVerified ? "Verified" : isUnlocked ? "Open" : "Locked";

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
    rodChip.textContent = `${level.rodCount} Rods • ${level.optics.mirrors.length} Mirrors`;

    const targetChip = document.createElement("span");
    targetChip.className = "meta-chip";
    targetChip.textContent = `Target: ${formatNumber(level.target)}`;

    meta.append(diffChip, rodChip, targetChip);

    const foot = document.createElement("div");
    foot.className = "level-card-foot";

    const stars = document.createElement("span");
    stars.className = "level-stars";
    const starCount = scoreData ? scoreData.stars : 0;
    stars.setAttribute(
      "aria-label",
      isVerified ? `${starCount} stars earned` : isUnlocked ? "Level available" : "Level locked"
    );
    stars.textContent = isVerified
      ? `${"★".repeat(starCount)}${"☆".repeat(3 - starCount)}`
      : isUnlocked
        ? "☆☆☆"
        : "🔒";

    const score = document.createElement("span");
    score.className = "level-score";
    score.textContent = scoreData ? `Score: ${formatNumber(scoreData.score)}` : "No score";

    const hintIndicator = document.createElement("span");
    hintIndicator.className = "level-hints";
    hintIndicator.textContent = `Hints: ${2 - hintsUsed}/2`;

    const openBtn = document.createElement("button");
    openBtn.className = "btn btn-primary btn-open-level";
    openBtn.type = "button";
    openBtn.textContent = isVerified ? "Replay" : isUnlocked ? "Open Level" : "Locked";
    openBtn.disabled = !isUnlocked;
    openBtn.addEventListener("click", () => startLevel(index));

    foot.append(stars, score, hintIndicator, openBtn);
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
  if (!isLevelUnlocked(safeIndex)) {
    showScreen("levels");
    return;
  }
  state.currentLevelIndex = safeIndex;
  const level = getCurrentLevel();

  state.rods = Array.from({ length: level.rodCount }, () => ({ upper: 0, lower: 0 }));
  state.moves = 0;
  state.history = [];
  state.mirrors = level.optics.mirrors.map((m) => ({
    r: m.r,
    c: m.c,
    type: m.initial,
    initial: m.initial
  }));
  state.mirrorRotations = 0;
  updateHintIndicator();
  cancelActiveDrag();

  dom.hudLevelCode.textContent = `LVL ${level.code} • ${level.difficulty.toUpperCase()}`;
  dom.gameLevelTitle.textContent = level.title;
  dom.hudTarget.textContent = formatNumber(level.target);
  dom.gameObjectiveText.textContent = level.objective;
  dom.gameRodMeta.textContent = `${level.rodCount} Rods • ${level.optics.mirrors.length} Mirrors`;
  dom.controlsPhaseNote.textContent = level.placeholderNote;

  dom.btnPrevLevel.disabled = safeIndex === 0;
  dom.btnNextLevel.disabled =
    safeIndex === LEVELS.length - 1 || !isLevelUnlocked(safeIndex + 1);

  renderMirrorBoard();
  renderAbacusBoard();
  showScreen("game");
  startLevelTimer();
  updateMirrorTraceAndDom();
  updateHud();
}

/* =========================================================
   PHASE 5: ROTATING MIRRORS, REFLECTION & COLLISION ENGINE
   ========================================================= */
function findMirrorAt(r, c) {
  return state.mirrors.find((m) => m.r === r && m.c === c) || null;
}

function isObstacleAt(optics, r, c) {
  return optics.obstacles.some((o) => o.r === r && o.c === c);
}

/**
 * Traces the lantern sunbeam step-by-step across the grid.
 * Detects mirror reflections (90°), reef-crate collisions, boundary wall collisions,
 * closed-loop cycles, and target beacon hits.
 */
function traceLightBeam(optics = getCurrentLevel().optics, mirrors = state.mirrors) {
  const { rows, cols, source, target } = optics;
  const pathPoints = [{ r: source.r, c: source.c, isCenter: true }];
  const directions = [source.dir];
  const hitMirrors = [];
  const hitVertices = [];
  const segments = [];
  const visitedStates = new Set();

  let r = source.r;
  let c = source.c;
  let segStartR = source.r;
  let segStartC = source.c;
  let dir = source.dir;
  let outcome = { type: "wall", r, c, dir, label: `Wall (${dir})` };
  let steps = 0;
  const maxSteps = rows * cols * 4 + 4;

  const pushSegment = (endR, endC, segDir) => {
    const lengthCells = Math.abs(endR - segStartR) + Math.abs(endC - segStartC);
    if (lengthCells > 0) {
      segments.push({ r1: segStartR, c1: segStartC, r2: endR, c2: endC, dir: segDir, lengthCells });
    }
    segStartR = endR;
    segStartC = endC;
  };

  while (steps < maxSteps) {
    steps += 1;
    const stateKey = `${r},${c},${dir}`;
    if (visitedStates.has(stateKey)) {
      pushSegment(r, c, dir);
      outcome = { type: "loop", r, c, dir, label: "Beam Loop" };
      break;
    }
    visitedStates.add(stateKey);

    const vec = DIR_VECTORS[dir];
    const nextR = r + vec.dr;
    const nextC = c + vec.dc;

    // Boundary wall collision detection
    if (nextR < 0 || nextR >= rows || nextC < 0 || nextC >= cols) {
      const edgeR = r + vec.dr * 0.48;
      const edgeC = c + vec.dc * 0.48;
      pathPoints.push({ r: edgeR, c: edgeC, isEdge: true, dir });
      pushSegment(edgeR, edgeC, dir);
      outcome = { type: "wall", r, c, dir, label: `Wall Hit (${dir})` };
      break;
    }

    r = nextR;
    c = nextC;

    // Target beacon hit detection
    if (r === target.r && c === target.c) {
      pathPoints.push({ r, c, isCenter: true });
      pushSegment(r, c, dir);
      outcome = { type: "target", r, c, dir, label: "Beacon Lit!" };
      break;
    }

    // Reef crate obstacle collision detection
    if (isObstacleAt(optics, r, c)) {
      const hitR = r - vec.dr * 0.34;
      const hitC = c - vec.dc * 0.34;
      pathPoints.push({ r: hitR, c: hitC, isObstacleEdge: true });
      pushSegment(hitR, hitC, dir);
      outcome = { type: "obstacle", r, c, dir, label: "Crate Collision" };
      break;
    }

    // Mirror reflection detection
    const mirror = mirrors.find((m) => m.r === r && m.c === c);
    if (mirror) {
      const outDir = REFLECT_MAP[mirror.type][dir];
      pathPoints.push({ r, c, isCenter: true });
      pushSegment(r, c, dir);
      hitMirrors.push(`${r},${c}`);
      hitVertices.push({ r, c, incomingDir: dir, outgoingDir: outDir, mirrorType: mirror.type });
      dir = outDir;
      directions.push(dir);
    }
  }

  const totalCells = Number(
    segments.reduce((acc, s) => acc + s.lengthCells, 0).toFixed(1)
  );

  return {
    pathPoints,
    segments,
    hitVertices,
    bounceCount: hitMirrors.length,
    totalCells,
    directions,
    currentDir: dir,
    hitMirrors,
    outcome,
    lit: outcome.type === "target"
  };
}

function renderMirrorBoard() {
  const { optics } = getCurrentLevel();
  if (dom.mirrorGrid.style) {
    dom.mirrorGrid.style.gridTemplateColumns = `repeat(${optics.cols}, var(--mirror-cell, 62px))`;
  }

  const fragment = document.createDocumentFragment();

  for (let r = 0; r < optics.rows; r++) {
    for (let c = 0; c < optics.cols; c++) {
      const mirror = findMirrorAt(r, c);
      const isSource = optics.source.r === r && optics.source.c === c;
      const isTarget = optics.target.r === r && optics.target.c === c;
      const isObstacle = isObstacleAt(optics, r, c);

      let cell;
      if (mirror) {
        cell = document.createElement("button");
        cell.type = "button";
        cell.className = "mirror-cell is-mirror";
        cell.setAttribute(
          "aria-label",
          `Mirror at row ${r + 1}, column ${c + 1}, tilted ${mirror.type === "/" ? "forward slash" : "backslash"}. Click to rotate 90 degrees.`
        );
        const pivot = document.createElement("span");
        pivot.className = "mirror-pivot";
        const blade = document.createElement("span");
        blade.className = "mirror-blade";
        pivot.appendChild(blade);
        cell.appendChild(pivot);
        cell.addEventListener("click", () => rotateMirrorAt(r, c));
      } else {
        cell = document.createElement("div");
        cell.className = "mirror-cell";
        if (isSource) {
          cell.classList.add("is-source");
          const lantern = document.createElement("span");
          lantern.className = "source-lantern";
          lantern.textContent = DIR_VECTORS[optics.source.dir].arrow;
          lantern.setAttribute("aria-label", `Lantern facing ${optics.source.dir}`);
          cell.appendChild(lantern);
        } else if (isTarget) {
          cell.classList.add("is-target");
          const beacon = document.createElement("span");
          beacon.className = "target-beacon";
          beacon.setAttribute("aria-label", "Target beacon");
          cell.appendChild(beacon);
        } else if (isObstacle) {
          cell.classList.add("is-obstacle");
          const crate = document.createElement("span");
          crate.className = "crate-box";
          crate.setAttribute("aria-label", "Reef crate obstacle");
          cell.appendChild(crate);
        }
      }

      cell.dataset.row = String(r);
      cell.dataset.col = String(c);
      fragment.appendChild(cell);
    }
  }

  dom.mirrorGrid.innerHTML = "";
  dom.mirrorGrid.appendChild(fragment);
}

function rotateMirrorAt(r, c) {
  const mirror = findMirrorAt(r, c);
  if (!mirror) return;

  // 90° rotation toggles '/' ↔ '\'
  mirror.type = mirror.type === "/" ? "\\" : "/";
  state.mirrorRotations += 1;
  clearHintHighlights();
  playMirrorRotation();
  const cell = dom.mirrorGrid.querySelector(
    `.mirror-cell[data-row="${r}"][data-col="${c}"]`
  );
  if (cell) {
    cell.classList.remove("is-rotating");
    void cell.offsetWidth;
    cell.classList.add("is-rotating");
    window.setTimeout(() => cell.classList.remove("is-rotating"), 280);
  }

  updateMirrorTraceAndDom();
  updateHud();
  checkLiveMatchHint();
}

function resetMirrors() {
  state.mirrors.forEach((m) => {
    m.type = m.initial;
  });
  state.mirrorRotations = 0;
  updateMirrorTraceAndDom();
  updateHud();
  showFeedback("Mirrors reset to their starting angles.");
}

function updateMirrorTraceAndDom() {
  const { optics } = getCurrentLevel();
  const trace = traceLightBeam(optics, state.mirrors);
  state.lastTrace = trace;

  // Sync mirror tilts, active hit glow, obstacle collision highlight, target lit state
  const cells = dom.mirrorGrid.children || [];
  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    const r = Number(cell.dataset.row);
    const c = Number(cell.dataset.col);
    const mirror = findMirrorAt(r, c);

    if (mirror) {
      cell.classList.toggle("is-slash", mirror.type === "/");
      cell.classList.toggle("is-backslash", mirror.type === "\\");
      cell.classList.toggle("is-hit", trace.hitMirrors.includes(`${r},${c}`));
      cell.setAttribute("aria-pressed", String(mirror.type !== mirror.initial));
      cell.setAttribute(
        "aria-label",
        `Mirror at row ${r + 1}, column ${c + 1}, orientation ${mirror.type}. Click to rotate 90 degrees.`
      );
    }

    if (cell.classList.contains("is-obstacle")) {
      const collided = trace.outcome.type === "obstacle" && trace.outcome.r === r && trace.outcome.c === c;
      cell.classList.toggle("is-collided", collided);
    }

    if (cell.classList.contains("is-target")) {
      cell.classList.toggle("is-lit", trace.lit);
    }
  }

  // Update direction path, telemetry & collision badges
  if (dom.mirrorDirectionReadout) {
    dom.mirrorDirectionReadout.textContent = `Beam: ${trace.directions.join(" → ")}`;
  }
  if (dom.mirrorTelemetryReadout) {
    const bounceLabel = trace.bounceCount === 1 ? "Bounce" : "Bounces";
    dom.mirrorTelemetryReadout.textContent = `${trace.bounceCount} ${bounceLabel} • ${trace.totalCells} Tiles`;
  }
  if (dom.mirrorCollisionReadout) {
    dom.mirrorCollisionReadout.textContent = trace.outcome.label;
    dom.mirrorCollisionReadout.classList.toggle("is-lit", trace.lit);
    dom.mirrorCollisionReadout.classList.toggle("is-loop", trace.outcome.type === "loop");
  }
  if (dom.mirrorRotationsMeta) {
    dom.mirrorRotationsMeta.textContent = `Rotations: ${state.mirrorRotations}`;
  }

  renderBeamSvg(trace, optics);
}

function clearHintHighlights() {
  if (dom.mirrorGrid) {
    dom.mirrorGrid.querySelectorAll(".is-hint").forEach((cell) => {
      cell.classList.remove("is-hint");
    });
  }
  if (dom.abacusRods) {
    dom.abacusRods.querySelectorAll(".is-hint").forEach((el) => {
      el.classList.remove("is-hint");
    });
  }
}

function updateHintIndicator() {
  if (!dom.btnHint) return;
  const level = getCurrentLevel();
  const used = state.hintUsage[level.id] || 0;
  const remaining = Math.max(0, 2 - used);
  dom.btnHint.textContent = `💡 Hint (${remaining}/2)`;
  dom.btnHint.disabled = remaining === 0;
  dom.btnHint.title =
    remaining > 0
      ? `Use one of ${remaining} remaining hints`
      : "No hints remaining for this level";
}

function getTargetRodDigits(level) {
  const digits = [];
  let remaining = level.target;
  for (let power = level.rodCount - 1; power >= 0; power--) {
    const unit = Math.pow(10, power);
    const digit = Math.floor(remaining / unit);
    digits.push(digit);
    remaining -= digit * unit;
  }
  return digits;
}

function useHint() {
  const level = getCurrentLevel();
  const used = state.hintUsage[level.id] || 0;
  if (used >= 2) {
    showFeedback("No hints remaining for this level.");
    return;
  }

  clearHintHighlights();
  const misaligned = level.optics.mirrors.find((config) => {
    const mirror = state.mirrors.find((item) => item.r === config.r && item.c === config.c);
    return !mirror || mirror.type !== config.solution;
  });

  if (misaligned) {
    const targetType = misaligned.solution;
    const cell = dom.mirrorGrid.querySelector(
      `.mirror-cell[data-row="${misaligned.r}"][data-col="${misaligned.c}"]`
    );
    if (cell) cell.classList.add("is-hint");
    state.hintUsage[level.id] = used + 1;
    updateHintIndicator();
    saveProgress();
    showFeedback(
      `Hint: rotate the mirror at row ${misaligned.r + 1}, column ${misaligned.c + 1} to ${targetType === "/" ? "forward slash" : "backslash"}.`
    );
    return;
  }

  const targetDigits = getTargetRodDigits(level);
  const mismatchIndex = state.rods.findIndex((rod, index) => {
    return getRodDigit(rod) !== targetDigits[index];
  });
  if (mismatchIndex >= 0) {
    const rodEl = dom.abacusRods.querySelector(
      `.abacus-rod[data-rod-index="${mismatchIndex}"]`
    );
    if (rodEl) {
      rodEl.classList.add("is-hint");
      const targetDigit = targetDigits[mismatchIndex];
      const bead = targetDigit >= 5
        ? rodEl.querySelector(".bead-upper")
        : rodEl.querySelector(".bead-lower");
      if (bead) bead.classList.add("is-hint");
    }
    state.hintUsage[level.id] = used + 1;
    updateHintIndicator();
    saveProgress();
    showFeedback(
      `Hint: set the ${getPlaceLabel(level.rodCount - 1 - mismatchIndex)} rod to digit ${targetDigits[mismatchIndex]}.`
    );
    return;
  }

  state.hintUsage[level.id] = used + 1;
  updateHintIndicator();
  saveProgress();
  showFeedback("Hint: the puzzle is ready. Press Verify Manifest.");
}

function createSvgElement(tag, attrs = {}) {
  const el =
    typeof document.createElementNS === "function"
      ? document.createElementNS("http://www.w3.org/2000/svg", tag)
      : document.createElement(tag);
  Object.entries(attrs).forEach(([key, value]) => {
    el.setAttribute(key, String(value));
  });
  return el;
}

function computeCumulativeLengths(coords) {
  const cum = [0];
  let total = 0;
  for (let i = 1; i < coords.length; i++) {
    const dx = coords[i].x - coords[i - 1].x;
    const dy = coords[i].y - coords[i - 1].y;
    total += Math.hypot(dx, dy);
    cum.push(total);
  }
  return { cum, total };
}

function samplePointAtDistance(coords, cumLengths, dist) {
  if (coords.length === 0) return { x: -30, y: -30, segIndex: 0 };
  if (coords.length === 1 || dist <= 0) return { x: coords[0].x, y: coords[0].y, segIndex: 0 };
  const total = cumLengths[cumLengths.length - 1];
  if (dist >= total) {
    const last = coords[coords.length - 1];
    return { x: last.x, y: last.y, segIndex: coords.length - 1 };
  }
  for (let i = 1; i < cumLengths.length; i++) {
    if (dist <= cumLengths[i]) {
      const span = cumLengths[i] - cumLengths[i - 1];
      const t = span > 0 ? (dist - cumLengths[i - 1]) / span : 0;
      return {
        x: coords[i - 1].x + (coords[i].x - coords[i - 1].x) * t,
        y: coords[i - 1].y + (coords[i].y - coords[i - 1].y) * t,
        segIndex: i - 1
      };
    }
  }
  const fallback = coords[coords.length - 1];
  return { x: fallback.x, y: fallback.y, segIndex: coords.length - 1 };
}

function renderBeamInteractionEffects(coords, trace) {
  const isLoop = trace.outcome.type === "loop";
  const isObstacle = trace.outcome.type === "obstacle";

  // 1. Reflection node flares at every mirror bounce vertex
  if (dom.beamNodes) {
    dom.beamNodes.innerHTML = "";
    // Interior vertices (indices 1 .. coords.length - 2) match trace.hitVertices
    for (let i = 1; i < coords.length - 1; i++) {
      const pt = coords[i];
      const node = createSvgElement("circle", {
        class: `reflection-node${trace.lit ? " is-lit" : ""}`,
        cx: pt.x.toFixed(1),
        cy: pt.y.toFixed(1),
        r: "5.2"
      });
      node.dataset.vertexIdx = String(i - 1);
      dom.beamNodes.appendChild(node);
    }
  }

  // 2. Impact shockwave ring & directional deflection spark rays at beam endpoint
  if (coords.length > 0) {
    const end = coords[coords.length - 1];

    if (dom.beamImpactRing) {
      dom.beamImpactRing.setAttribute("cx", end.x.toFixed(1));
      dom.beamImpactRing.setAttribute("cy", end.y.toFixed(1));
      dom.beamImpactRing.classList.add("is-visible");
      dom.beamImpactRing.classList.toggle("is-lit", trace.lit);
      dom.beamImpactRing.classList.toggle("is-loop", isLoop);
    }

    if (dom.beamSparks) {
      dom.beamSparks.innerHTML = "";
      const rayAngles = trace.lit
        ? [0, 45, 90, 135, 180, 225, 270, 315]
        : [25, 70, 115, 160, 205, 250, 295, 340];
      const rInner = trace.lit ? 9 : 6;
      const rOuter = trace.lit ? 18 : 13;
      const sparkCls = `spark-ray${trace.lit ? " is-lit" : isObstacle ? " is-obstacle" : ""}`;

      rayAngles.forEach((deg) => {
        const rad = (deg * Math.PI) / 180;
        const ray = createSvgElement("line", {
          class: sparkCls,
          x1: (end.x + Math.cos(rad) * rInner).toFixed(1),
          y1: (end.y + Math.sin(rad) * rInner).toFixed(1),
          x2: (end.x + Math.cos(rad) * rOuter).toFixed(1),
          y2: (end.y + Math.sin(rad) * rOuter).toFixed(1)
        });
        dom.beamSparks.appendChild(ray);
      });
    }
  }
}

function positionPhotonAt(dist) {
  if (!dom.beamPhoton || state.beamCoords.length === 0) return;
  const pt = samplePointAtDistance(state.beamCoords, state.beamCumLengths, dist);
  dom.beamPhoton.setAttribute("transform", `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`);

  // Trigger subtle flare on the mirror reflection node as the photon passes through it
  const nodeIdx = pt.segIndex - 1;
  if (nodeIdx >= 0 && nodeIdx !== state.beamLastNodeIdx && dom.beamNodes) {
    state.beamLastNodeIdx = nodeIdx;
    const node = (dom.beamNodes.children || [])[nodeIdx];
    if (node && node.classList) {
      node.classList.remove("is-pulse");
      if (typeof node.offsetWidth === "number") void node.offsetWidth;
      node.classList.add("is-pulse");
    }
  }
}

function stepBeamAnimation(now) {
  if (!state.settings.animationsEnabled || state.currentScreen !== "game" || state.beamTotalLength <= 0) {
    stopBeamAnimation();
    return;
  }

  const dtSec = state.beamLastFrameTime > 0 ? Math.min(0.08, (now - state.beamLastFrameTime) / 1000) : 0.016;
  state.beamLastFrameTime = now;

  const isBurst = now < state.beamBurstUntil;
  if (dom.beamSvg) {
    dom.beamSvg.classList.toggle("is-burst", isBurst);
  }

  const speedPxPerSec = isBurst ? 410 : 185;
  state.beamDistance += speedPxPerSec * dtSec;
  if (state.beamDistance > state.beamTotalLength) {
    state.beamDistance = 0;
    state.beamLastNodeIdx = -1;
  }

  positionPhotonAt(state.beamDistance);

  if (typeof window.requestAnimationFrame === "function") {
    state.beamRafId = window.requestAnimationFrame(stepBeamAnimation);
  }
}

function startBeamAnimation() {
  if (!state.settings.animationsEnabled || state.beamTotalLength <= 0) {
    positionPhotonAt(state.beamTotalLength);
    return;
  }
  if (state.beamRafId !== null) return;
  state.beamLastFrameTime = 0;
  if (typeof window.requestAnimationFrame === "function") {
    state.beamRafId = window.requestAnimationFrame(stepBeamAnimation);
  } else {
    // Headless fallback: place photon at start of path
    positionPhotonAt(0);
  }
}

function stopBeamAnimation() {
  if (state.beamRafId !== null && typeof window.cancelAnimationFrame === "function") {
    window.cancelAnimationFrame(state.beamRafId);
  }
  state.beamRafId = null;
  state.beamLastFrameTime = 0;
  if (dom.beamSvg) {
    dom.beamSvg.classList.remove("is-burst");
  }
}

function triggerBeamBurst() {
  state.beamDistance = 0;
  state.beamLastNodeIdx = -1;
  state.beamBurstUntil = (typeof Date.now === "function" ? Date.now() : 0) + 950;
  if (typeof performance !== "undefined" && typeof performance.now === "function") {
    state.beamBurstUntil = performance.now() + 950;
  }
  positionPhotonAt(0);
  if (state.settings.animationsEnabled) {
    if (dom.beamSvg) dom.beamSvg.classList.add("is-burst");
    startBeamAnimation();
  }
}

function renderBeamSvg(trace, optics) {
  if (!dom.beamSvg || !dom.beamGlowLine || !dom.beamCoreLine) return;

  const boardRect =
    typeof dom.mirrorBoard.getBoundingClientRect === "function"
      ? dom.mirrorBoard.getBoundingClientRect()
      : null;

  let width = boardRect && boardRect.width > 0 ? boardRect.width : optics.cols * 66 + 12;
  let height = boardRect && boardRect.height > 0 ? boardRect.height : optics.rows * 66 + 12;

  const getPointCoords = (pt) => {
    const clampedR = Math.max(0, Math.min(optics.rows - 1, Math.round(pt.r)));
    const clampedC = Math.max(0, Math.min(optics.cols - 1, Math.round(pt.c)));
    const targetCell = (dom.mirrorGrid.children || []).find(
      (el) => Number(el.dataset.row) === clampedR && Number(el.dataset.col) === clampedC
    );

    if (boardRect && boardRect.width > 0 && targetCell && typeof targetCell.getBoundingClientRect === "function") {
      const rect = targetCell.getBoundingClientRect();
      const cx = rect.left - boardRect.left + rect.width / 2;
      const cy = rect.top - boardRect.top + rect.height / 2;
      const drOffset = pt.r - clampedR;
      const dcOffset = pt.c - clampedC;
      return {
        x: cx + dcOffset * rect.width,
        y: cy + drOffset * rect.height
      };
    }

    // Fallback formula for non-layout / headless verification
    const step = 66;
    const pad = 39;
    return {
      x: pad + pt.c * step,
      y: pad + pt.r * step
    };
  };

  const coords = trace.pathPoints.map(getPointCoords);
  const pointsStr = coords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const isLoop = trace.outcome.type === "loop";

  dom.beamSvg.setAttribute("viewBox", `0 0 ${width.toFixed(1)} ${height.toFixed(1)}`);
  dom.beamSvg.classList.toggle("is-lit", trace.lit);
  dom.beamSvg.classList.toggle("is-loop", isLoop);
  dom.beamGlowLine.setAttribute("points", pointsStr);
  dom.beamCoreLine.setAttribute("points", pointsStr);

  if (dom.beamImpact && coords.length > 0) {
    const end = coords[coords.length - 1];
    dom.beamImpact.setAttribute("cx", end.x.toFixed(1));
    dom.beamImpact.setAttribute("cy", end.y.toFixed(1));
    dom.beamImpact.classList.add("is-visible");
    dom.beamImpact.classList.toggle("is-lit", trace.lit);
    dom.beamImpact.classList.toggle("is-loop", isLoop);
  }

  renderBeamInteractionEffects(coords, trace);

  // Store arc-length polyline data for the traveling light photon
  const { cum, total } = computeCumulativeLengths(coords);
  state.beamCoords = coords;
  state.beamCumLengths = cum;
  state.beamTotalLength = total;
  state.beamDistance = 0;
  state.beamLastNodeIdx = -1;

  if (state.settings.animationsEnabled && state.currentScreen === "game") {
    positionPhotonAt(0);
    startBeamAnimation();
  } else {
    stopBeamAnimation();
    positionPhotonAt(total);
  }
}

function resetBeads() {
  cancelActiveDrag();
  const level = getCurrentLevel();
  state.rods = Array.from({ length: level.rodCount }, () => ({ upper: 0, lower: 0 }));
  state.moves = 0;
  state.history = [];
  clearFeedback();
  syncAbacusDom();
  updateHud();
  showFeedback("Beads cleared back to harbor zero.");
}

function restartLevel() {
  cancelActiveDrag();
  const level = getCurrentLevel();
  state.rods = Array.from({ length: level.rodCount }, () => ({ upper: 0, lower: 0 }));
  state.moves = 0;
  state.history = [];
  state.mirrors = level.optics.mirrors.map((m) => ({
    r: m.r,
    c: m.c,
    type: m.initial,
    initial: m.initial
  }));
  state.mirrorRotations = 0;
  renderMirrorBoard();
  renderAbacusBoard();
  startLevelTimer();
  updateMirrorTraceAndDom();
  updateHud();
  showFeedback("Level restarted. Timer reset.");
}

function createEffectParticles(kind, count = 18) {
  if (!dom.effectLayer || !state.settings.animationsEnabled) return;
  const cappedCount = Math.min(28, Math.max(8, count));
  const fragment = document.createDocumentFragment();
  const colors =
    kind === "success"
      ? ["#ffe887", "#79e6a5", "#ffffff", "#4ecb83"]
      : ["#f06a60", "#d9aa52", "#ffffff", "#7b2c24"];
  for (let i = 0; i < cappedCount; i++) {
    const particle = document.createElement("span");
    particle.className = `effect-particle is-${kind}`;
    particle.style.setProperty("--particle-x", `${-90 + Math.random() * 180}px`);
    particle.style.setProperty("--particle-y", `${-120 - Math.random() * 170}px`);
    particle.style.setProperty("--particle-delay", `${Math.random() * 0.16}s`);
    particle.style.setProperty("--particle-color", colors[i % colors.length]);
    particle.style.left = `${35 + Math.random() * 30}%`;
    particle.style.top = `${45 + Math.random() * 15}%`;
    fragment.appendChild(particle);
  }
  dom.effectLayer.appendChild(fragment);
  if (state.effectCleanupTimer) clearTimeout(state.effectCleanupTimer);
  state.effectCleanupTimer = window.setTimeout(() => {
    dom.effectLayer.innerHTML = "";
    state.effectCleanupTimer = null;
  }, 1800);
}

function playVictoryEffect() {
  createEffectParticles("success", 24);
  if (dom.modals.complete) {
    dom.modals.complete.classList.add("is-victory");
    window.setTimeout(() => dom.modals.complete.classList.remove("is-victory"), 900);
  }
}

function playFailureEffect() {
  createEffectParticles("failure", 14);
  if (dom.gameFeedback) {
    dom.gameFeedback.classList.add("is-failure-effect");
    window.setTimeout(() => dom.gameFeedback.classList.remove("is-failure-effect"), 420);
  }
}

function cloneRods(rods) {
  return rods.map((r) => ({ upper: r.upper, lower: r.lower }));
}

function pushUndoSnapshot() {
  state.history.push({
    rods: cloneRods(state.rods),
    moves: state.moves
  });
  if (state.history.length > 100) {
    state.history.shift();
  }
}

function undoLastMove() {
  if (state.history.length === 0) return;
  cancelActiveDrag();
  const previous = state.history.pop();
  state.rods = cloneRods(previous.rods);
  state.moves = previous.moves;
  syncAbacusDom();
  updateHud(true);
  checkLiveMatchHint();
  if (calculateTotal() !== getCurrentLevel().target) {
    showFeedback("Last bead move undone.");
  }
}

function cancelActiveDrag() {
  if (typeof state.activeDragCleanup === "function") {
    state.activeDragCleanup();
    state.activeDragCleanup = null;
  }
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

    // Top & bottom brass ferrule caps anchoring the rod to the frame
    const topFerrule = document.createElement("span");
    topFerrule.className = "rod-ferrule ferrule-top";
    topFerrule.setAttribute("aria-hidden", "true");

    const bottomFerrule = document.createElement("span");
    bottomFerrule.className = "rod-ferrule ferrule-bottom";
    bottomFerrule.setAttribute("aria-hidden", "true");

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
    attachBeadInteraction(upperBead, "upper", rodIdx, 0);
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
      attachBeadInteraction(lowerBead, "lower", rodIdx, beadIdx);
      lowerDeck.appendChild(lowerBead);
    }

    shaftWrap.append(topFerrule, upperDeck, beam, lowerDeck, bottomFerrule);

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

    const upperBead = rodEl.querySelector(".bead-upper");
    if (upperBead) {
      const isActive = rodState.upper === 1;
      upperBead.classList.toggle("is-active", isActive);
      upperBead.setAttribute("aria-pressed", String(isActive));
    }

    const lowerBeads = rodEl.querySelectorAll(".bead-lower");
    lowerBeads.forEach((beadEl, beadIdx) => {
      const isActive = beadIdx < rodState.lower;
      beadEl.classList.toggle("is-active", isActive);
      beadEl.setAttribute("aria-pressed", String(isActive));
    });

    const readout = rodEl.querySelector(".rod-value-readout");
    if (readout) {
      const digit = getRodDigit(rodState);
      readout.textContent = String(digit);
      readout.classList.toggle("is-nonzero", digit > 0);
    }
  });
}

function updateHud(animateBump = false) {
  const level = getCurrentLevel();
  const total = calculateTotal();
  const isMatch = total === level.target;
  const beamLit = Boolean(state.lastTrace && state.lastTrace.lit);

  dom.hudCurrent.textContent = formatNumber(total);
  dom.hudMoves.textContent = String(state.moves);
  dom.statCurrentPill.classList.toggle("is-match", isMatch);

  if (dom.hudBeam && dom.statBeamPill) {
    dom.hudBeam.textContent = beamLit ? "Lit" : "Unlit";
    dom.statBeamPill.classList.toggle("is-lit", beamLit);
  }

  if (dom.btnUndo) {
    dom.btnUndo.disabled = state.history.length === 0;
  }

  if (dom.boardBreakdown) {
    dom.boardBreakdown.textContent = buildBreakdownText(total);
  }

  if (animateBump && state.settings.animationsEnabled && dom.hudCurrent.classList) {
    dom.hudCurrent.classList.remove("is-bump");
    if (typeof dom.hudCurrent.offsetWidth === "number") {
      void dom.hudCurrent.offsetWidth;
    }
    dom.hudCurrent.classList.add("is-bump");
  }

  updatePuzzleStatus();
}

function setPuzzleCheck(element, stateName, text) {
  if (!element) return;
  element.classList.toggle("is-pending", stateName === "pending");
  element.classList.toggle("is-success", stateName === "success");
  element.classList.toggle("is-failure", stateName === "failure");
  element.lastChild.textContent = text;
}

function updatePuzzleStatus() {
  const level = getCurrentLevel();
  const total = calculateTotal();
  const beamLit = Boolean(state.lastTrace && state.lastTrace.lit);
  const mirrorTotal = level.optics.mirrors.length;
  const correctMirrors = state.mirrors.filter((mirror) => {
    const config = level.optics.mirrors.find((item) => item.r === mirror.r && item.c === mirror.c);
    return Boolean(config && mirror.type === config.solution);
  }).length;
  const abacusOk = total === level.target;

  setPuzzleCheck(
    dom.checkMirrors,
    correctMirrors === mirrorTotal ? "success" : "pending",
    `Mirrors: ${correctMirrors}/${mirrorTotal}`
  );
  setPuzzleCheck(
    dom.checkBeam,
    beamLit ? "success" : "failure",
    beamLit ? "Beam Path: Valid" : "Beam Path: Invalid"
  );
  setPuzzleCheck(
    dom.checkAbacus,
    abacusOk ? "success" : "pending",
    `Abacus: ${formatNumber(total)} / ${formatNumber(level.target)}`
  );
}

function buildBreakdownText(total) {
  const count = state.rods.length;
  const parts = [];
  for (let i = 0; i < count; i++) {
    const digit = getRodDigit(state.rods[i]);
    if (digit > 0) {
      const unit = Math.pow(10, count - 1 - i);
      parts.push(`${digit} × ${formatNumber(unit)}`);
    }
  }
  if (parts.length === 0) {
    return "Total: 0 — all beads parked";
  }
  return `${parts.join(" + ")} = ${formatNumber(total)}`;
}

function flashRodBeam(rodIdx) {
  if (!state.settings.animationsEnabled) return;
  const rodEl = dom.abacusRods.querySelector(`.abacus-rod[data-rod-index="${rodIdx}"]`);
  const beam = rodEl && rodEl.querySelector(".rod-beam");
  if (!beam) return;
  beam.classList.remove("is-flash");
  // Trigger reflow safely when running in a real browser DOM
  if (typeof beam.offsetWidth === "number") {
    void beam.offsetWidth;
  }
  beam.classList.add("is-flash");
}

function getBeadTravelPx(deck) {
  if (typeof window.getComputedStyle === "function" && document.documentElement) {
    const styles = window.getComputedStyle(document.documentElement);
    const beadH = parseFloat(styles.getPropertyValue("--bead-h")) || 32;
    if (deck === "upper") {
      const upperH = parseFloat(styles.getPropertyValue("--upper-deck-h")) || 88;
      return Math.max(20, upperH - beadH - 16);
    }
    const lowerH = parseFloat(styles.getPropertyValue("--lower-deck-h")) || 204;
    return Math.max(18, lowerH - 4 * beadH - 18 - 16);
  }
  return deck === "upper" ? 40 : 42;
}

function getRodEl(rodIdx) {
  return dom.abacusRods.querySelector(`.abacus-rod[data-rod-index="${rodIdx}"]`);
}

function getLinkedBeadsForDrag(rodIdx, deck, beadIdx, direction) {
  const rodEl = getRodEl(rodIdx);
  const rodState = state.rods[rodIdx];
  if (!rodEl || !rodState) return [];

  if (deck === "upper") {
    const upper = rodEl.querySelector(".bead-upper");
    return upper ? [upper] : [];
  }

  const lowerBeads = Array.from(rodEl.querySelectorAll(".bead-lower"));
  const linked = [];
  if (direction < 0) {
    // Dragging UP: carry inactive bead and any inactive beads above it
    for (let i = 0; i <= beadIdx; i++) {
      if (i >= rodState.lower && lowerBeads[i]) linked.push(lowerBeads[i]);
    }
  } else {
    // Dragging DOWN: push active bead and any active beads below it
    for (let i = beadIdx; i < rodState.lower; i++) {
      if (lowerBeads[i]) linked.push(lowerBeads[i]);
    }
  }
  return linked;
}

function triggerBeadSettle(beadEls) {
  if (!state.settings.animationsEnabled) return;
  beadEls.forEach((el) => {
    if (!el || !el.classList) return;
    el.classList.remove("is-settling");
    if (typeof el.offsetWidth === "number") {
      void el.offsetWidth;
    }
    el.classList.add("is-settling");
  });
}

function focusBead(rodIdx, deck, beadIdx) {
  const safeRodIdx = Math.max(0, Math.min(state.rods.length - 1, rodIdx));
  const rodEl = getRodEl(safeRodIdx);
  if (!rodEl) return;

  if (deck === "upper") {
    const target = rodEl.querySelector(".bead-upper");
    if (target && target.focus) target.focus();
  } else {
    const lowers = rodEl.querySelectorAll(".bead-lower");
    const safeBeadIdx = Math.max(0, Math.min(lowers.length - 1, beadIdx));
    if (lowers[safeBeadIdx] && lowers[safeBeadIdx].focus) {
      lowers[safeBeadIdx].focus();
    }
  }
}

/**
 * Unified Phase 4 bead interaction:
 * - Mouse click / touch tap toggles using classic soroban rules
 * - Mouse & touch drag-and-drop slides linked beads smoothly 1:1 along the rod
 * - Flick velocity detection snaps brisk short swipes naturally
 * - Arrow keys slide beads directly or move focus across rods
 */
function attachBeadInteraction(beadEl, deck, rodIdx, beadIdx) {
  let dragStartY = null;
  let dragStartTime = 0;
  let dragging = false;
  let suppressClick = false;
  let activePointerId = null;
  let linkedBeads = [];
  let maxTravel = 40;
  let dragDirection = 0; // +1 down, -1 up

  function clearDragVisuals() {
    linkedBeads.forEach((el) => {
      el.classList.remove("is-dragging", "is-snap-ready");
      if (el.style) el.style.translate = "";
    });
    beadEl.classList.remove("is-dragging", "is-snap-ready");
    if (beadEl.style) beadEl.style.translate = "";

    const rodEl = getRodEl(rodIdx);
    const beam = rodEl && rodEl.querySelector(".rod-beam");
    if (beam) beam.classList.remove("is-drag-target", "is-drag-ready");
  }

  function resetDragState() {
    clearDragVisuals();
    dragStartY = null;
    dragStartTime = 0;
    dragging = false;
    activePointerId = null;
    linkedBeads = [];
    dragDirection = 0;
    state.activeDragCleanup = null;
  }

  beadEl.addEventListener("pointerdown", (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    cancelActiveDrag();

    dragStartY = typeof event.clientY === "number" ? event.clientY : 0;
    dragStartTime = Date.now();
    dragging = false;
    activePointerId = event.pointerId;
    maxTravel = getBeadTravelPx(deck);
    dragDirection = 0;
    linkedBeads = [beadEl];

    state.activeDragCleanup = resetDragState;

    if (typeof beadEl.setPointerCapture === "function" && event.pointerId !== undefined) {
      try {
        beadEl.setPointerCapture(event.pointerId);
      } catch {
        // Ignore capture errors on synthetic events
      }
    }
  });

  beadEl.addEventListener("pointermove", (event) => {
    if (dragStartY === null || event.pointerId !== activePointerId) return;
    const rawDy = event.clientY - dragStartY;
    if (Math.abs(rawDy) < 6) return;

    const rod = state.rods[rodIdx];
    if (!rod) return;

    // Determine valid drag direction from current bead state
    let minClamp = 0;
    let maxClamp = 0;
    if (deck === "upper") {
      if (rod.upper === 0) {
        minClamp = 0;
        maxClamp = maxTravel;
        dragDirection = 1;
      } else {
        minClamp = -maxTravel;
        maxClamp = 0;
        dragDirection = -1;
      }
    } else {
      const isActive = beadIdx < rod.lower;
      if (!isActive) {
        minClamp = -maxTravel;
        maxClamp = 0;
        dragDirection = -1;
      } else {
        minClamp = 0;
        maxClamp = maxTravel;
        dragDirection = 1;
      }
    }

    const clampedDy = Math.max(minClamp, Math.min(maxClamp, rawDy));
    if (!dragging) {
      dragging = true;
      linkedBeads = getLinkedBeadsForDrag(rodIdx, deck, beadIdx, dragDirection);
      if (linkedBeads.length === 0) linkedBeads = [beadEl];
    }

    const progress = maxTravel > 0 ? Math.abs(clampedDy) / maxTravel : 0;
    const isSnapReady = progress >= 0.4;

    linkedBeads.forEach((el) => {
      el.classList.add("is-dragging");
      el.classList.toggle("is-snap-ready", isSnapReady);
      if (el.style) {
        el.style.translate = `0px ${clampedDy}px`;
      }
    });

    const rodEl = getRodEl(rodIdx);
    const beam = rodEl && rodEl.querySelector(".rod-beam");
    if (beam) {
      beam.classList.add("is-drag-target");
      beam.classList.toggle("is-drag-ready", isSnapReady);
    }
  });

  function finishDrag(event) {
    if (dragStartY === null) return;
    const dy = event && typeof event.clientY === "number" ? event.clientY - dragStartY : 0;
    const elapsed = Math.max(1, Date.now() - dragStartTime);
    const velocity = dy / elapsed; // px per ms
    const wasDragging = dragging;
    const wasCancelled = event && event.type === "pointercancel";
    const capturedDirection = dragDirection;
    const capturedMax = maxTravel;

    resetDragState();

    if (!wasDragging || wasCancelled) return;

    suppressClick = true;
    const rod = state.rods[rodIdx];
    if (!rod) return;

    const progress = capturedMax > 0 ? Math.abs(dy) / capturedMax : 0;
    const flicked = Math.abs(dy) >= 10 && Math.abs(velocity) >= 0.35 && Math.sign(velocity) === capturedDirection;
    const shouldCommit = Math.sign(dy) === capturedDirection && (progress >= 0.4 || flicked);

    if (!shouldCommit) return;

    if (deck === "upper") {
      setUpperBead(rodIdx, capturedDirection > 0 ? 1 : 0);
    } else if (capturedDirection < 0) {
      setLowerBead(rodIdx, Math.max(rod.lower, beadIdx + 1));
    } else {
      setLowerBead(rodIdx, Math.min(rod.lower, beadIdx));
    }
  }

  beadEl.addEventListener("pointerup", finishDrag);
  beadEl.addEventListener("pointercancel", finishDrag);

  // Prevent touch scroll hijacking only while actively dragging a bead
  beadEl.addEventListener(
    "touchmove",
    (event) => {
      if (dragging && typeof event.preventDefault === "function") {
        event.preventDefault();
      }
    },
    { passive: false }
  );

  beadEl.addEventListener("click", () => {
    if (suppressClick) {
      suppressClick = false;
      return;
    }
    if (deck === "upper") {
      toggleUpperBead(rodIdx);
    } else {
      toggleLowerBead(rodIdx, beadIdx);
    }
  });

  // Keyboard navigation & direct bead sliding
  beadEl.addEventListener("keydown", (event) => {
    const rod = state.rods[rodIdx];
    if (!rod) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusBead(rodIdx - 1, deck, beadIdx);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusBead(rodIdx + 1, deck, beadIdx);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (deck === "upper") {
        if (rod.upper === 1) setUpperBead(rodIdx, 0);
      } else if (beadIdx >= rod.lower) {
        setLowerBead(rodIdx, beadIdx + 1);
      } else if (beadIdx > 0) {
        focusBead(rodIdx, "lower", beadIdx - 1);
      } else {
        focusBead(rodIdx, "upper", 0);
      }
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (deck === "upper") {
        if (rod.upper === 0) setUpperBead(rodIdx, 1);
        else focusBead(rodIdx, "lower", 0);
      } else if (beadIdx < rod.lower) {
        setLowerBead(rodIdx, beadIdx);
      } else if (beadIdx < 3) {
        focusBead(rodIdx, "lower", beadIdx + 1);
      }
    }
  });
}

function setUpperBead(rodIdx, nextUpper) {
  const rod = state.rods[rodIdx];
  if (!rod || rod.upper === nextUpper) return;
  pushUndoSnapshot();
  rod.upper = nextUpper;
  state.moves += 1;
  clearHintHighlights();
  syncAbacusDom();
  updateHud(true);
  flashRodBeam(rodIdx);
  const rodEl = getRodEl(rodIdx);
  const upper = rodEl && rodEl.querySelector(".bead-upper");
  if (upper) triggerBeadSettle([upper]);
  checkLiveMatchHint();
}

function setLowerBead(rodIdx, nextLower) {
  const rod = state.rods[rodIdx];
  if (!rod || rod.lower === nextLower) return;
  const prevLower = rod.lower;
  pushUndoSnapshot();
  rod.lower = nextLower;
  state.moves += 1;
  clearHintHighlights();
  syncAbacusDom();
  updateHud(true);
  flashRodBeam(rodIdx);
  const rodEl = getRodEl(rodIdx);
  if (rodEl) {
    const lowers = rodEl.querySelectorAll(".bead-lower");
    const minIdx = Math.min(prevLower, nextLower);
    const maxIdx = Math.max(prevLower, nextLower);
    const moved = [];
    for (let i = minIdx; i < maxIdx; i++) {
      if (lowers[i]) moved.push(lowers[i]);
    }
    triggerBeadSettle(moved);
  }
  checkLiveMatchHint();
}

function toggleUpperBead(rodIdx) {
  const rod = state.rods[rodIdx];
  if (!rod) return;
  setUpperBead(rodIdx, rod.upper === 1 ? 0 : 1);
}

function toggleLowerBead(rodIdx, beadIdx) {
  const rod = state.rods[rodIdx];
  if (!rod) return;
  const isCurrentlyActive = beadIdx < rod.lower;
  const nextLower = isCurrentlyActive ? beadIdx : beadIdx + 1;
  setLowerBead(rodIdx, nextLower);
}

function checkLiveMatchHint() {
  const level = getCurrentLevel();
  const abacusOk = calculateTotal() === level.target;
  const beamOk = Boolean(state.lastTrace && state.lastTrace.lit);

  if (abacusOk && beamOk) {
    showFeedback(
      `Abacus (${formatNumber(level.target)}) & Beacon aligned! Press "Verify Manifest" to complete.`,
      true
    );
  } else if (!dom.gameFeedback.hidden && dom.gameFeedback.classList.contains("is-success")) {
    clearFeedback();
  }
}

function verifyManifest() {
  const level = getCurrentLevel();
  const total = calculateTotal();
  const abacusOk = total === level.target;
  const beamOk = Boolean(state.lastTrace && state.lastTrace.lit);

  if (state.timerTimedOut) {
    playPuzzleFailure();
    playFailureEffect();
    showDefeatScreen("Time expired.");
    return;
  }

  if (abacusOk && beamOk) {
    stopTimerForCompletion();
    playPuzzleSuccess();
    playVictoryEffect();
    const scoring = calculateLevelScore(level, state.moves, state.mirrorRotations);
    const previous = state.levelScores[level.id];
    if (!previous || scoring.score > previous.score) {
      state.levelScores[level.id] = {
        score: scoring.score,
        stars: scoring.stars,
        moves: state.moves,
        rotations: state.mirrorRotations
      };
    }
    state.verifiedLevels.add(level.id);
    saveProgress();
    updateProgressBadges();
    dom.completeLevelLabel.textContent = `Level ${level.code} • ${level.title}`;
    dom.completeLevelProgress.textContent = `Level ${level.id} of ${LEVELS.length}`;
    dom.completeObjective.textContent = level.objective;
    dom.completeTarget.textContent = formatNumber(level.target);
    dom.completeMoves.textContent = String(state.moves);
    if (dom.completeRotations) {
      dom.completeRotations.textContent = String(state.mirrorRotations);
    }
    dom.completeTime.textContent = formatTime(state.timerCompletionMs, true);
      dom.completeScore.textContent = formatNumber(scoring.score);
      dom.completeStars.setAttribute(
        "aria-label",
        `${scoring.stars} stars earned`
      );
      dom.completeStars.innerHTML =
        `${"★".repeat(scoring.stars)}${"☆".repeat(3 - scoring.stars)}`;
      dom.completeMessage.textContent =
        scoring.stars === 3
          ? "Excellent! Three-star performance with precise moves and rotations."
          : scoring.stars === 2
            ? "Well done! Two-star performance."
            : "Puzzle solved! One star earned.";
    dom.btnCompleteNext.textContent =
      state.currentLevelIndex < LEVELS.length - 1 ? "Next Level" : "Back to Chart";
    openModal("complete");
  } else if (abacusOk && !beamOk) {
    playPuzzleFailure();
    playFailureEffect();
    showDefeatScreen("The abacus matches, but the beacon is not lit.");
    showFeedback(
      `Abacus matches ${formatNumber(level.target)}! Rotate the brass mirrors until the target beacon lights up.`
    );
  } else if (!abacusOk && beamOk) {
    playPuzzleFailure();
    playFailureEffect();
    showDefeatScreen("The beacon is lit, but the abacus does not match.");
    const diff = level.target - total;
    const direction = diff > 0 ? "add" : "remove";
    showFeedback(
      `Beacon is lit! On the abacus, ${direction} ${formatNumber(Math.abs(diff))} to reach ${formatNumber(level.target)}.`
    );
  } else {
    playPuzzleFailure();
    playFailureEffect();
    showDefeatScreen("The abacus and beacon are not aligned.");
    const diff = level.target - total;
    const direction = diff > 0 ? "add" : "remove";
    showFeedback(
      `Current total is ${formatNumber(total)} (${direction} ${formatNumber(Math.abs(diff))}) and rotate mirrors to light the beacon.`
    );
  }
}

function toggleSoundEffects() {
  state.settings.soundEnabled = !state.settings.soundEnabled;
  applySettingsToDom();
  saveSettings();
  if (state.currentScreen === "game") {
    showFeedback(
      state.settings.soundEnabled
        ? "Sound effects enabled."
        : "Sound effects muted."
    );
  }
}

function handleResetProgressClick() {
  if (!state.resetArmed) {
    state.resetArmed = true;
    dom.btnResetProgress.classList.add("is-armed");
    dom.btnResetProgress.textContent = "Confirm Reset?";
    dom.settingsFeedback.textContent = "Click again within 4 seconds to clear all verified chart checkmarks.";
    dom.settingsFeedback.hidden = false;

    state.resetArmTimer = setTimeout(() => {
      disarmResetProgress();
      dom.settingsFeedback.hidden = true;
    }, 4000);
    return;
  }

  state.verifiedLevels.clear();
  state.levelScores = {};
  state.hintUsage = {};
  saveProgress();
  updateProgressBadges();
  renderLevelGrid();
  disarmResetProgress();
  dom.settingsFeedback.textContent = "Chart progress cleared. Only Level 1 is unlocked.";
  dom.settingsFeedback.hidden = false;
}

/* =========================================================
   EVENT BINDING
   ========================================================= */
function bindEvents() {
  document.addEventListener("click", (event) => {
    if (event.target.closest && event.target.closest("button")) {
      playButtonClick();
    }
  }, true);
  // Pirate Main Menu
  dom.btnPlay.addEventListener("click", () => startLevel(getNextPlayableLevelIndex()));
  dom.btnLevels.addEventListener("click", () => showScreen("levels"));
  dom.btnSettings.addEventListener("click", () => showScreen("settings"));
  dom.btnTitleHelp.addEventListener("click", () => openModal("help"));

  // Level Select Screen
  dom.btnLevelsBack.addEventListener("click", () => showScreen("title"));
  dom.btnLevelsHelp.addEventListener("click", () => openModal("help"));

  // Settings Screen
  dom.btnSettingsBack.addEventListener("click", () => {
    const returnTarget = state.previousScreen === "game" ? "game" : "title";
    showScreen(returnTarget);
  });
  dom.btnSettingsMenu.addEventListener("click", () => showScreen("title"));

  dom.toggleSfx.addEventListener("click", () => {
    state.settings.soundEnabled = !state.settings.soundEnabled;
    applySettingsToDom();
    saveSettings();
  });

  dom.toggleMusic.addEventListener("click", () => {
    state.settings.musicEnabled = !state.settings.musicEnabled;
    applySettingsToDom();
    saveSettings();
    if (state.settings.musicEnabled) {
      startBackgroundMusic();
    } else {
      stopBackgroundMusic();
    }
  });

  dom.rangeVolume.addEventListener("input", () => {
    state.settings.volume = Number(dom.rangeVolume.value);
    dom.volumeValue.textContent = `${state.settings.volume}%`;
    saveSettings();
    applyMasterVolume();
  });

  dom.toggleMotion.addEventListener("click", () => {
    state.settings.animationsEnabled = !state.settings.animationsEnabled;
    applySettingsToDom();
    saveSettings();
  });

  dom.btnResetProgress.addEventListener("click", handleResetProgressClick);

  // Game HUD & Bottom Controls
  dom.btnGameLevels.addEventListener("click", () => showScreen("levels"));
  dom.btnSoundToggle.addEventListener("click", toggleSoundEffects);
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
  dom.btnPulseBeam.addEventListener("click", triggerBeamBurst);
  dom.btnResetMirrors.addEventListener("click", resetMirrors);
  dom.btnHint.addEventListener("click", useHint);
  dom.btnTimerRestart.addEventListener("click", restartLevel);
  dom.btnUndo.addEventListener("click", undoLastMove);
  dom.btnReset.addEventListener("click", resetBeads);
  dom.btnVerify.addEventListener("click", verifyManifest);

  // Pause Modal
  dom.btnPauseResume.addEventListener("click", () => closeModal("pause"));
  dom.btnPauseRestart.addEventListener("click", () => {
    closeModal("pause");
    restartLevel();
  });
  dom.btnPauseSettings.addEventListener("click", () => showScreen("settings"));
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
    restartLevel();
  });
  dom.btnCompleteChart.addEventListener("click", () => showScreen("levels"));
  dom.btnDefeatReplay.addEventListener("click", () => {
    closeModal("defeat");
    restartLevel();
  });
  dom.btnDefeatChart.addEventListener("click", () => showScreen("levels"));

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
      } else if (state.currentScreen === "settings") {
        showScreen(state.previousScreen === "game" ? "game" : "title");
      } else if (state.currentScreen === "levels") {
        showScreen("title");
      }
      return;
    }

    if (openModalName) return;

    if (event.key.toLowerCase() === "r" && state.currentScreen === "game") {
      resetBeads();
    } else if (
      (event.key.toLowerCase() === "z" || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z")) &&
      state.currentScreen === "game"
    ) {
      event.preventDefault();
      undoLastMove();
    }
  });

  // Cancel any in-progress drag if the window loses focus & keep SVG beam aligned on resize
  if (typeof window.addEventListener === "function") {
    window.addEventListener("blur", cancelActiveDrag);
    window.addEventListener("resize", () => {
      if (state.currentScreen === "game" && state.lastTrace) {
        renderBeamSvg(state.lastTrace, getCurrentLevel().optics);
      }
    });
  }
}

/* =========================================================
   INITIALIZATION
   ========================================================= */
function init() {
  cacheDom();
  loadSettings();
  loadProgress();
  applySettingsToDom();
  renderLevelGrid();
  bindEvents();
}

document.addEventListener("DOMContentLoaded", init);
