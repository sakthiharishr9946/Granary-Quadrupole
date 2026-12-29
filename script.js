(() => {
  const CANVAS_WIDTH = 1280;
  const CANVAS_HEIGHT = 720;

  // Fixed 60 Hz simulation step
  const FIXED_HZ = 60;
  const FIXED_DT = 1 / FIXED_HZ;
  const MAX_FRAME_DT = 0.25;

  // Tube & station geometry
  const TUBE_RADIUS = 34;
  const STATION_START_X = 110;
  const STATION_STEP_X = 220;
  const STATION_RADIUS = 26;
  const STATION_HIT_RADIUS = 48;

  // Thin-lens quadrupole optics constants
  const FOCAL_LENGTH = 220;
  const OPTICS_STEP = 4;
  const PROBE_OFFSET = 8;
  const PROBE_SLOPE = 0.02;
  const ION_SPAWN_INTERVAL = 0.42;
  const ION_SPEED = 360;

  // Core game states
  const STATES = {
    MENU: "menu",
    PLAY: "play",
    RESULT: "result",
    LOSE: "lose",
  };

  // Specified palette
  const COLORS = {
    pink: "#ff3e9d",
    cyan: "#00d4f5",
    gold: "#fbbf24",
    orange: "#f97316",
    red: "#ef4444",
    locked: "#64748b",
    ink: "#0f1320",
    paper: "#fff8ea",
    steel: "#475569",
    rice: "#fef3c7",
  };

  const canvas = document.getElementById("gameCanvas");
  if (!canvas) {
    throw new Error("Canvas element #gameCanvas not found.");
  }

  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D rendering context could not be initialized.");
  }

  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");

  function createChapter1() {
    const laneY = 360;
    const stations = [];
    for (let i = 0; i < 5; i += 1) {
      stations.push({
        id: i + 1,
        x: STATION_START_X + i * STATION_STEP_X,
        y: laneY,
        polarity: "pink", // all five start pink
        locked: false,
      });
    }

    return {
      index: 0,
      name: "First Light",
      laneY,
      tubeRadius: TUBE_RADIUS,
      timeLimit: 60,
      lossLimit: 8,
      starLossLimit: 2,
      starTime: 35,
      ionSpeed: 240,
      unusedTools: 0,
      gun: { x: 48, y: laneY },
      bin: { x: 1172, y: laneY, label: "RICE", quota: 10 },
      paths: [
        [
          { x: 48, y: laneY },
          { x: 1172, y: laneY },
        ],
      ],
      stations,
    };
  }

  function createChapter2() {
    const pattern = "PPCPPCCPCC";
    const stations = [];
    const topY = 250;
    const botY = 470;
    const xs = [230, 410, 590, 770, 950];

    for (let i = 0; i < pattern.length; i += 1) {
      const isTop = i < 5;
      const col = isTop ? i : 4 - (i - 5);
      stations.push({
        id: i + 1,
        x: xs[col],
        y: isTop ? topY : botY,
        s: STATION_START_X + i * STATION_STEP_X,
        polarity: pattern[i] === "P" ? "pink" : "cyan",
        locked: false,
      });
    }

    return {
      index: 1,
      name: "The Long Way Down",
      laneY: topY,
      tubeRadius: TUBE_RADIUS,
      timeLimit: 75,
      lossLimit: 8,
      starLossLimit: 2,
      starTime: 40,
      ionSpeed: 250,
      unusedTools: 0,
      gun: { x: 76, y: topY },
      bin: { x: 76, y: botY, label: "RICE", quota: 14 },
      paths: [
        [
          { x: 76, y: topY },
          { x: 1090, y: topY },
          { x: 1130, y: 310 },
          { x: 1130, y: 410 },
          { x: 1090, y: botY },
          { x: 76, y: botY },
        ],
      ],
      stations,
    };
  }

  function createChapter3() {
    const pattern = "PCPPCPCCPCPPCPP"; // 15 stations, station #5 (index 4) locked
    const stations = [];
    const rowsY = [200, 360, 520];
    const xs = [230, 410, 590, 770, 950];

    for (let i = 0; i < pattern.length; i += 1) {
      const row = Math.floor(i / 5);
      const posInRow = i % 5;
      const col = row % 2 === 0 ? posInRow : 4 - posInRow;
      stations.push({
        id: i + 1,
        x: xs[col],
        y: rowsY[row],
        s: STATION_START_X + i * STATION_STEP_X,
        polarity: pattern[i] === "P" ? "pink" : "cyan",
        locked: i === 4, // locked station 5
      });
    }

    return {
      index: 2,
      name: "Hammer Rush",
      laneY: rowsY[0],
      tubeRadius: TUBE_RADIUS,
      timeLimit: 80,
      lossLimit: 8,
      starLossLimit: 2,
      starTime: 35,
      ionSpeed: 250,
      unusedTools: 1,
      ionizerCharges: 1,
      gun: { x: 76, y: rowsY[0] },
      bin: { x: 1170, y: rowsY[2], label: "RICE", quota: 16 },
      paths: [
        [
          { x: 76, y: rowsY[0] },
          { x: 1090, y: rowsY[0] },
          { x: 1130, y: 245 },
          { x: 1130, y: 315 },
          { x: 1090, y: rowsY[1] },
          { x: 120, y: rowsY[1] },
          { x: 80, y: 405 },
          { x: 80, y: 475 },
          { x: 120, y: rowsY[2] },
          { x: 1170, y: rowsY[2] },
        ],
      ],
      hoppers: [
        { id: 1, x: 680, y: rowsY[0], cycle: 9, closedDur: 4, warnLead: 1.5, widthRatio: 0.58, phaseOffset: 0 },
        { id: 2, x: 500, y: rowsY[2], cycle: 9, closedDur: 4, warnLead: 1.5, widthRatio: 0.58, phaseOffset: 4.5 },
      ],
      stations,
    };
  }

  function createChapter4() {
    const pattern = "PPPCPPPCCPCPP"; // 13 stations, station #2 (index 1) locked
    const stations = [];
    const trunkCoords = [
      { x: 180, y: 360 },
      { x: 300, y: 360 },
      { x: 420, y: 360 },
    ];
    const riceCoords = [
      { x: 560, y: 210 },
      { x: 700, y: 210 },
      { x: 840, y: 210 },
      { x: 980, y: 210 },
    ];
    const wheatCoords = [
      { x: 560, y: 470 },
      { x: 680, y: 540 },
      { x: 800, y: 540 },
      { x: 910, y: 470 },
      { x: 1010, y: 510 },
      { x: 1090, y: 510 },
    ];
    const allCoords = [...trunkCoords, ...riceCoords, ...wheatCoords];

    for (let i = 0; i < pattern.length; i += 1) {
      const pt = allCoords[i];
      stations.push({
        id: i + 1,
        x: pt.x,
        y: pt.y,
        s: STATION_START_X + i * STATION_STEP_X,
        polarity: pattern[i] === "P" ? "pink" : "cyan",
        locked: i === 1, // lock station 2
      });
    }

    return {
      index: 3,
      name: "Two Bins One Beam",
      laneY: 360,
      tubeRadius: TUBE_RADIUS,
      timeLimit: 100,
      lossLimit: 10,
      starLossLimit: 3,
      starTime: 30,
      ionSpeed: 250,
      unusedTools: 1,
      ionizerCharges: 1,
      dualBins: true,
      gun: { x: 76, y: 360 },
      bin: { x: 1170, y: 210, label: "RICE", quota: 10 },
      wheatBin: { x: 1170, y: 510, label: "WHEAT", quota: 10 },
      paths: [
        // Trunk + Rice branch
        [
          { x: 76, y: 360 },
          { x: 470, y: 360 },
          { x: 520, y: 210 },
          { x: 1170, y: 210 },
        ],
        // Winding Wheat branch
        [
          { x: 470, y: 360 },
          { x: 520, y: 470 },
          { x: 640, y: 540 },
          { x: 820, y: 540 },
          { x: 920, y: 470 },
          { x: 1020, y: 510 },
          { x: 1170, y: 510 },
        ],
      ],
      hoppers: [
        { id: 1, x: 730, y: 540, cycle: 10, closedDur: 4, warnLead: 1.5, widthRatio: 0.56, phaseOffset: 0 },
      ],
      stations,
    };
  }

  function createChapter5() {
    const pattern = "PCCPPCPPCCPCPPC"; // 15 stations, #1 (idx 0) and #7 (idx 6) locked
    const stations = [];
    const coords = [
      { x: 170, y: 360 },
      { x: 290, y: 360 },
      { x: 410, y: 360 },
      { x: 540, y: 200 },
      { x: 670, y: 160 },
      { x: 800, y: 220 },
      { x: 930, y: 180 },
      { x: 1060, y: 210 },
      { x: 540, y: 470 },
      { x: 660, y: 540 },
      { x: 780, y: 540 },
      { x: 890, y: 470 },
      { x: 990, y: 520 },
      { x: 1070, y: 520 },
      { x: 1120, y: 510 },
    ];

    for (let i = 0; i < pattern.length; i += 1) {
      const pt = coords[i];
      stations.push({
        id: i + 1,
        x: pt.x,
        y: pt.y,
        s: STATION_START_X + i * STATION_STEP_X,
        polarity: pattern[i] === "P" ? "pink" : "cyan",
        locked: i === 0 || i === 6, // locked stations 1 and 7
        tempLockTimer: 0,
      });
    }

    return {
      index: 4,
      name: "Storm Over Kibigaoka",
      laneY: 360,
      tubeRadius: TUBE_RADIUS,
      timeLimit: 90,
      lossLimit: 8,
      starLossLimit: 2,
      starTime: 15,
      ionSpeed: 290,
      unusedTools: 2,
      ionizerCharges: 1,
      shieldCharges: 1,
      dualBins: true,
      lightning: { cycle: 10, warnLead: 2, lockDur: 4 },
      gun: { x: 76, y: 360 },
      bin: { x: 1170, y: 210, label: "RICE", quota: 12 },
      wheatBin: { x: 1170, y: 510, label: "WHEAT", quota: 12 },
      paths: [
        [
          { x: 76, y: 360 },
          { x: 460, y: 360 },
          { x: 520, y: 200 },
          { x: 670, y: 160 },
          { x: 800, y: 220 },
          { x: 930, y: 180 },
          { x: 1170, y: 210 },
        ],
        [
          { x: 460, y: 360 },
          { x: 520, y: 470 },
          { x: 640, y: 540 },
          { x: 800, y: 540 },
          { x: 900, y: 470 },
          { x: 1000, y: 520 },
          { x: 1170, y: 510 },
        ],
      ],
      hoppers: [
        { id: 1, x: 730, y: 190, cycle: 9, closedDur: 4, warnLead: 1.5, widthRatio: 0.56, phaseOffset: 0 },
        { id: 2, x: 720, y: 540, cycle: 9, closedDur: 4, warnLead: 1.5, widthRatio: 0.56, phaseOffset: 4.5 },
      ],
      stations,
    };
  }

  const CHAPTER_FACTORIES = [
    createChapter1,
    createChapter2,
    createChapter3,
    createChapter4,
    createChapter5,
  ];

  const NEAR_OVERFLOW_RATIO = 0.88;

  const game = {
    theme: "dark",
    state: STATES.MENU,
    time: 0,
    ticks: 0,
    levelIndex: 0,
    level: createChapter1(),
    selectedIndex: 0,
    hoveredIndex: -1,
    timer: 60,
    beamActive: false,
    collected: 0,
    wheatCollected: 0,
    nextBranch: "rice",
    quota: 10,
    lost: 0,
    lossLimit: 8,
    stars: 0,
    score: 0,
    unusedTools: 0,
    ionizerCharges: 0,
    ionizerTimer: 0,
    shieldCharges: 0,
    shieldTimer: 0,
    lastTouchedIndex: 2,
    lightningTimer: 0,
    lightningWarn: false,
    lightningFlash: 0,
    ionSpawnTimer: 0,
    ions: [],
    zaps: [],
    lastFit: "overflow",
    lastMaxEnv: 0,
    hintText: "Chapter 1: Alternate Pink ↔ and Cyan ↕ (P · C · P · C · P).",
    statusBanner: "",
  };

  function getThemePalette() {
    const isLight = game.theme === "light";
    return {
      skyTop: isLight ? "#fff6e5" : "#1c2541",
      skyBottom: isLight ? "#ffe1f0" : "#2b3a67",
      panel: isLight ? "#ffffff" : "#1f2942",
      panelAlt: isLight ? "#f8fafc" : "#24304d",
      tubeInner: isLight ? "#e2e8f0" : "#131b2e",
      text: isLight ? "#0f1320" : "#fff8ea",
      muted: isLight ? "#475569" : "#b8c7e0",
      stripe: isLight ? "rgba(15, 19, 32, 0.045)" : "rgba(255, 248, 234, 0.04)",
      ...COLORS,
    };
  }

  function resetLevel(index = game.levelIndex) {
    game.levelIndex = Math.max(0, Math.min(CHAPTER_FACTORIES.length - 1, index));
    game.level = CHAPTER_FACTORIES[game.levelIndex]();
    game.selectedIndex = 0;
    game.hoveredIndex = -1;
    game.timer = game.level.timeLimit;
    game.beamActive = false;
    game.collected = 0;
    game.wheatCollected = 0;
    game.nextBranch = "rice";
    game.quota = game.level.bin.quota;
    game.lost = 0;
    game.lossLimit = game.level.lossLimit;
    game.ionizerCharges = game.level.ionizerCharges || 0;
    game.ionizerTimer = 0;
    game.shieldCharges = game.level.shieldCharges || 0;
    game.shieldTimer = 0;
    game.unusedTools = game.ionizerCharges + game.shieldCharges;
    game.lastTouchedIndex = 2;
    game.lightningTimer = game.level.lightning ? game.level.lightning.cycle : 0;
    game.lightningWarn = false;
    game.lightningFlash = 0;
    game.stars = 0;
    game.score = 0;
    game.ionSpawnTimer = 0;
    game.ions = [];
    game.zaps = [];
    updateBeamFit();
  }

  function getEffectiveTubeRadius() {
    return game.ionizerTimer > 0 ? game.level.tubeRadius * 1.3 : game.level.tubeRadius;
  }

  function playIonizerSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ac = new AudioCtx();
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(320, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ac.currentTime + 0.35);
      gain.gain.setValueAtTime(0.14, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + 0.46);
    } catch (_) {
      // Ignore audio errors on restricted environments
    }
  }

  function activateIonizer() {
    if (game.state !== STATES.PLAY) return;
    if (game.ionizerTimer > 0) {
      game.statusBanner = `Ionizer already active (${game.ionizerTimer.toFixed(1)}s left).`;
      return;
    }
    if (game.ionizerCharges <= 0) {
      game.statusBanner = "No Ionizer charges available in this chapter.";
      return;
    }
    game.ionizerCharges -= 1;
    game.unusedTools = game.ionizerCharges + game.shieldCharges;
    game.ionizerTimer = 5.0;
    game.statusBanner = "IONIZER ACTIVE! Tube widened by 30% for 5.0s.";
    playIonizerSound();
  }

  function activateShield() {
    if (game.state !== STATES.PLAY) return;
    if (game.shieldTimer > 0) {
      game.statusBanner = `Shield already active (${game.shieldTimer.toFixed(1)}s left).`;
      return;
    }
    if (game.shieldCharges <= 0) {
      game.statusBanner = "No Lightning Shield charges available in this chapter.";
      return;
    }
    game.shieldCharges -= 1;
    game.unusedTools = game.ionizerCharges + game.shieldCharges;
    game.shieldTimer = 6.0;
    game.statusBanner = "SHIELD ACTIVE (E)! Lightning blocked for 6.0s.";
  }

  function runSafeTestRelay() {
    if (game.state !== STATES.PLAY) return;
    updateBeamFit();
    game.statusBanner = `TEST RELAY (T): Safe check — ${getFitMessage()}`;
  }

  function calculateWinResult() {
    const secsLeft = Math.max(0, Math.floor(game.timer));
    let stars = 1; // Star 1: cleared the level
    if (game.lost <= game.level.starLossLimit) stars += 1; // Star 2: within star loss limit
    if (game.timer >= game.level.starTime) stars += 1; // Star 3: met time-left threshold

    const score = Math.max(
      100,
      1000 - 60 * game.lost + 8 * secsLeft + 150 * game.unusedTools
    );
    game.stars = stars;
    game.score = score;
  }

  function updateBeamFit() {
    const samples = traceBeamOptics();
    let maxEnv = 0;
    for (const s of samples) {
      if (s.envX > maxEnv) maxEnv = s.envX;
      if (s.envY > maxEnv) maxEnv = s.envY;
    }
    game.lastMaxEnv = maxEnv;
    const nearThreshold = game.level.tubeRadius * NEAR_OVERFLOW_RATIO;
    if (maxEnv > game.level.tubeRadius) {
      game.lastFit = "overflow";
    } else if (maxEnv >= nearThreshold) {
      game.lastFit = "near";
    } else {
      game.lastFit = "good";
    }
    return samples;
  }

  function getFitMessage() {
    const pct = Math.round((game.lastMaxEnv / game.level.tubeRadius) * 100);
    if (game.lastFit === "overflow") {
      return `OVERFLOW (${pct}% radius) — Beam hits the wall! Flip a station.`;
    }
    if (game.lastFit === "near") {
      return `NEAR OVERFLOW (${pct}% radius) — Orange warning near 88% wall limit.`;
    }
    return `GOOD FIT (${pct}% radius) — Beam clears the tube! Press Space to Start Beam.`;
  }

  function startBeamAction() {
    if (game.state === STATES.RESULT) {
      const next = (game.levelIndex + 1) % CHAPTER_FACTORIES.length;
      resetLevel(next);
      setState(STATES.PLAY, `Chapter ${next + 1}: ${game.level.name}`);
      return;
    }
    if (game.state !== STATES.PLAY) {
      setState(STATES.PLAY, getFitMessage());
      return;
    }
    game.beamActive = !game.beamActive;
    if (game.beamActive) {
      game.statusBanner =
        game.lastFit === "overflow"
          ? "Beam started — OVERFLOW! Ions are hitting the tube wall!"
          : "Beam started — Ions flowing into the Rice bin!";
    } else {
      game.statusBanner = `Beam paused — ${getFitMessage()}`;
    }
  }

  function showChapter1Hint() {
    // Expected alternating pattern: Pink, Cyan, Pink, Cyan, Pink
    const expected = ["pink", "cyan", "pink", "cyan", "pink"];
    const nextIdx = game.level.stations.findIndex((s, i) => s.polarity !== expected[i]);
    if (nextIdx >= 0) {
      game.selectedIndex = nextIdx;
      const target = expected[nextIdx].toUpperCase();
      game.statusBanner = `Hint: Chapter 1 alternates colors (P-C-P-C-P). Flip Station #${nextIdx + 1} to ${target}.`;
    } else {
      game.statusBanner = "Hint: Alternating pattern complete (P-C-P-C-P)! Press Space to Start Beam.";
    }
  }

  function flipStation(index) {
    const s = game.level.stations[index];
    if (!s) return;
    game.selectedIndex = index;
    if (s.locked) {
      game.statusBanner = `Station #${s.id} is LOCKED (grey) and cannot be flipped.`;
      return;
    }
    s.polarity = s.polarity === "pink" ? "cyan" : "pink";
    game.lastTouchedIndex = index;
    const dir = s.polarity === "pink" ? "sideways (↔)" : "up-down (↕)";
    game.statusBanner = `Station #${s.id} → ${s.polarity.toUpperCase()} ${dir}`;
  }

  function setState(nextState, banner = "") {
    game.state = nextState;
    game.statusBanner = banner;
    if (nextState === STATES.PLAY) {
      resetLevel();
    }
  }

  function fixedUpdate(dt) {
    game.time += dt;
    game.ticks += 1;

    if (game.state === STATES.PLAY) {
      game.timer = Math.max(0, game.timer - dt);
      if (game.ionizerTimer > 0) {
        game.ionizerTimer = Math.max(0, game.ionizerTimer - dt);
      }
      if (game.shieldTimer > 0) {
        game.shieldTimer = Math.max(0, game.shieldTimer - dt);
      }
      if (game.lightningFlash > 0) {
        game.lightningFlash = Math.max(0, game.lightningFlash - dt);
      }

      // Tick temporary lightning locks on stations
      for (const st of game.level.stations) {
        if (st.tempLockTimer > 0) {
          st.tempLockTimer = Math.max(0, st.tempLockTimer - dt);
          if (st.tempLockTimer === 0) {
            st.locked = false;
          }
        }
      }

      // Periodic lightning in Storm Over Kibigaoka (every 10s, 2s warn, 4s lock)
      if (game.level.lightning) {
        const lg = game.level.lightning;
        game.lightningTimer -= dt;
        game.lightningWarn = game.lightningTimer <= lg.warnLead && game.lightningTimer > 0;
        if (game.lightningTimer <= 0) {
          game.lightningTimer = lg.cycle;
          game.lightningWarn = false;
          game.lightningFlash = 0.4;
          if (game.shieldTimer > 0) {
            game.statusBanner = "SHIELD BLOCKED THE LIGHTNING STRIKE!";
          } else {
            const target = game.level.stations[game.lastTouchedIndex];
            if (target && !target.locked) {
              target.polarity = target.polarity === "pink" ? "cyan" : "pink";
              target.locked = true;
              target.tempLockTimer = lg.lockDur;
              game.statusBanner = `LIGHTNING! Station #${target.id} flipped & locked for ${lg.lockDur}s!`;
            }
          }
        }
      }

      // Update active ion beam pulses (spawn every 0.42s with random offset/slope)
      if (game.beamActive) {
        game.ionSpawnTimer += dt;
        if (game.ionSpawnTimer >= ION_SPAWN_INTERVAL) {
          game.ionSpawnTimer -= ION_SPAWN_INTERVAL;
          const branch = game.level.dualBins ? game.nextBranch : "rice";
          game.nextBranch = branch === "rice" ? "wheat" : "rice";
          game.ions.push({
            x: game.level.gun.x + 26,
            ox: (Math.random() * 2 - 1) * PROBE_OFFSET,
            sdx: (Math.random() * 2 - 1) * PROBE_SLOPE,
            oy: (Math.random() * 2 - 1) * PROBE_OFFSET,
            sdy: (Math.random() * 2 - 1) * PROBE_SLOPE,
            branch,
            nextStationIdx: 0,
          });
        }
      }

      const endX = game.level.bin.x - 42;
      const stations = game.level.stations;
      const ionSpeed = game.level.ionSpeed || ION_SPEED;
      const remaining = [];
      for (const ion of game.ions) {
        const dx = ionSpeed * dt;
        ion.x += dx;

        // Apply identical thin-lens quadrupole kick when crossing a station
        while (ion.nextStationIdx < stations.length && ion.x >= stations[ion.nextStationIdx].x) {
          const st = stations[ion.nextStationIdx];
          const polarity = st.polarity === "pink" ? 1 : -1;
          ion.sdx += (-polarity * ion.ox) / FOCAL_LENGTH;
          ion.sdy += (polarity * ion.oy) / FOCAL_LENGTH;
          ion.nextStationIdx += 1;
        }

        // Drift transverse offsets
        ion.ox += ion.sdx * dx;
        ion.oy += ion.sdy * dx;

        // Check tube-wall loss -> zap effect (uses Ionizer-widened radius when active)
        const effR = getEffectiveTubeRadius();
        if (Math.abs(ion.ox) > effR || Math.abs(ion.oy) > effR) {
          game.lost += 1;
          const clampedY = Math.max(-effR, Math.min(effR, ion.oy));
          game.zaps.push({
            x: ion.x,
            y: game.level.gun.y + clampedY,
            life: 0.35,
          });
          continue;
        }

        // Check bin arrival (dual-bin alternates between Rice and Wheat)
        if (ion.x >= endX) {
          if (game.level.dualBins && ion.branch === "wheat") {
            game.wheatCollected += 1;
          } else {
            game.collected += 1;
          }
        } else {
          remaining.push(ion);
        }
      }
      game.ions = remaining;

      // Update zap spark lifetimes
      game.zaps = game.zaps
        .map((z) => ({ ...z, life: z.life - dt }))
        .filter((z) => z.life > 0);

      const quotaMet = game.level.dualBins
        ? game.collected >= game.quota && game.wheatCollected >= game.level.wheatBin.quota
        : game.collected >= game.quota;
      if (quotaMet) {
        calculateWinResult();
        setState(
          STATES.RESULT,
          `Score ${game.score} · ${game.stars}/3 Stars · ${Math.floor(game.timer)}s left · ${game.lost} lost`
        );
      } else if (game.timer <= 0) {
        setState(STATES.LOSE, "Time ran out before the rice bin quota was reached.");
      } else if (game.lost >= game.lossLimit) {
        setState(STATES.LOSE, `Loss limit reached (${game.lost}/${game.lossLimit}).`);
      }
    }
  }

  function drawBackground(p) {
    const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    bg.addColorStop(0, p.skyTop);
    bg.addColorStop(1, p.skyBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.save();
    ctx.strokeStyle = p.stripe;
    ctx.lineWidth = 20;
    const offset = (game.time * 24) % 68;
    for (let x = -CANVAS_HEIGHT - 68; x < CANVAS_WIDTH + CANVAS_HEIGHT + 68; x += 68) {
      ctx.beginPath();
      ctx.moveTo(x + offset, 0);
      ctx.lineTo(x + offset + CANVAS_HEIGHT, CANVAS_HEIGHT);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBadge(cx, cy, radius, color, label, p) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx + 4, cy + 4, radius, 0, Math.PI * 2);
    ctx.fillStyle = p.ink;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = p.ink;
    ctx.stroke();

    ctx.font = "900 26px 'Dela Gothic One', 'Trebuchet MS', sans-serif";
    ctx.fillStyle = p.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, cx, cy + 1);
    ctx.restore();
  }

  function drawTubePaths(p) {
    const r = getEffectiveTubeRadius();
    const ionized = game.ionizerTimer > 0;

    game.level.paths.forEach((pts) => {
      if (pts.length < 2) return;

      // Outer ink border (glows cyan when Ionizer is active)
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i += 1) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.strokeStyle = ionized ? p.cyan : p.ink;
      ctx.lineWidth = r * 2 + 12;
      ctx.stroke();

      // Inner metallic tube wall
      ctx.strokeStyle = p.steel;
      ctx.lineWidth = r * 2 + 4;
      ctx.stroke();

      // Hollow lane interior
      ctx.strokeStyle = p.tubeInner;
      ctx.lineWidth = r * 2 - 4;
      ctx.stroke();

      // Center guide dashes
      ctx.strokeStyle = "rgba(255, 248, 234, 0.16)";
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 12]);
      ctx.stroke();
      ctx.restore();
    });
  }

  // Trace thin-lens quadrupole beam optics in 4px drift steps
  function traceBeamOptics() {
    const startX = game.level.gun.x + 26;
    const endX = game.level.bin.x - 42;
    const stations = game.level.stations;

    // Two probes per plane: offset=8 (slope=0) and slope=0.02 (offset=0)
    const ox = { val: PROBE_OFFSET, slope: 0 };
    const sx = { val: 0, slope: PROBE_SLOPE };
    const oy = { val: PROBE_OFFSET, slope: 0 };
    const sy = { val: 0, slope: PROBE_SLOPE };

    const samples = [];
    let nextStationIdx = 0;

    for (let px = startX; px <= endX; px += OPTICS_STEP) {
      // Apply thin-lens kick when crossing a magnet station
      while (nextStationIdx < stations.length && px >= stations[nextStationIdx].x) {
        const st = stations[nextStationIdx];
        const polarity = st.polarity === "pink" ? 1 : -1;
        // x slope changes by -p * x / 220; y slope changes by +p * y / 220
        ox.slope += (-polarity * ox.val) / FOCAL_LENGTH;
        sx.slope += (-polarity * sx.val) / FOCAL_LENGTH;
        oy.slope += (polarity * oy.val) / FOCAL_LENGTH;
        sy.slope += (polarity * sy.val) / FOCAL_LENGTH;
        nextStationIdx += 1;
      }

      // Sum absolute envelopes for each plane
      const envX = Math.abs(ox.val) + Math.abs(sx.val);
      const envY = Math.abs(oy.val) + Math.abs(sy.val);
      samples.push({ x: px, envX, envY });

      // Drift offsets in 4px steps
      ox.val += ox.slope * OPTICS_STEP;
      sx.val += sx.slope * OPTICS_STEP;
      oy.val += oy.slope * OPTICS_STEP;
      sy.val += sy.slope * OPTICS_STEP;
    }

    return samples;
  }

  function drawRibbon(samples, laneY, key, color, p) {
    if (samples.length < 2) return;

    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < samples.length; i += 1) {
      const s = samples[i];
      const half = Math.min(game.level.tubeRadius + 18, s[key]);
      if (i === 0) ctx.moveTo(s.x, laneY - half);
      else ctx.lineTo(s.x, laneY - half);
    }
    for (let i = samples.length - 1; i >= 0; i -= 1) {
      const s = samples[i];
      const half = Math.min(game.level.tubeRadius + 18, s[key]);
      ctx.lineTo(s.x, laneY + half);
    }
    ctx.closePath();

    const pulse = game.beamActive ? 0.42 : 0.28 + 0.08 * Math.sin(game.time * 6);
    ctx.fillStyle = color;
    ctx.globalAlpha = pulse;
    ctx.fill();

    ctx.globalAlpha = 0.92;
    ctx.strokeStyle = color;
    ctx.lineWidth = game.beamActive ? 3 : 2;
    ctx.stroke();

    // Mark near-overflow (>= 88% radius) orange and overflow (> 100% radius) red
    const nearLimit = game.level.tubeRadius * NEAR_OVERFLOW_RATIO;
    const drawThresholdSegment = (predicate, strokeColor, lineWidth) => {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      let active = false;
      for (let i = 0; i < samples.length; i += 1) {
        const s = samples[i];
        if (predicate(s[key])) {
          if (!active) {
            ctx.moveTo(s.x, laneY - Math.min(game.level.tubeRadius, s[key]));
            active = true;
          } else {
            ctx.lineTo(s.x, laneY - Math.min(game.level.tubeRadius, s[key]));
          }
        } else {
          active = false;
        }
      }
      ctx.stroke();

      ctx.beginPath();
      active = false;
      for (let i = 0; i < samples.length; i += 1) {
        const s = samples[i];
        if (predicate(s[key])) {
          if (!active) {
            ctx.moveTo(s.x, laneY + Math.min(game.level.tubeRadius, s[key]));
            active = true;
          } else {
            ctx.lineTo(s.x, laneY + Math.min(game.level.tubeRadius, s[key]));
          }
        } else {
          active = false;
        }
      }
      ctx.stroke();
    };

    drawThresholdSegment((v) => v >= nearLimit && v <= game.level.tubeRadius, p.orange, 4);
    drawThresholdSegment((v) => v > game.level.tubeRadius, p.red, 5);
    ctx.restore();
  }

  function drawBeamPreview(p) {
    const gun = game.level.gun;
    const bin = game.level.bin;
    const samples = updateBeamFit();

    // Draw pink (X/sideways) and cyan (Y/up-down) envelope ribbons
    drawRibbon(samples, gun.y, "envX", p.pink, p);
    drawRibbon(samples, gun.y, "envY", p.cyan, p);

    // Center beam axis line
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = game.beamActive ? p.gold : p.paper;
    ctx.globalAlpha = game.beamActive ? 0.95 : 0.65;
    ctx.lineWidth = game.beamActive ? 4 : 2;
    ctx.setLineDash(game.beamActive ? [] : [12, 10]);
    ctx.beginPath();
    ctx.moveTo(gun.x + 26, gun.y);
    ctx.lineTo(bin.x - 42, bin.y);
    ctx.stroke();
    ctx.restore();

    // Active ion pulses following thin-lens optics
    ctx.save();
    for (const ion of game.ions) {
      const py = gun.y + ion.oy;
      ctx.beginPath();
      ctx.arc(ion.x, py, 6, 0, Math.PI * 2);
      ctx.fillStyle = p.gold;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = p.ink;
      ctx.stroke();
    }

    // Tube-wall zap effects
    for (const z of game.zaps) {
      const alpha = Math.max(0, z.life / 0.35);
      const r = 10 + (1 - alpha) * 18;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(z.x, z.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = p.red;
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.font = "900 14px 'Bangers', 'Dela Gothic One', sans-serif";
      ctx.fillStyle = p.gold;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("ZAP!", z.x, z.y - 16);
    }
    ctx.restore();
  }

  function drawIonGun(p) {
    const { x, y } = game.level.gun;
    ctx.save();
    // Shadow
    ctx.fillStyle = p.ink;
    ctx.fillRect(x - 24, y - 34, 62, 74);

    // Body
    ctx.fillStyle = p.gold;
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 4;
    ctx.fillRect(x - 28, y - 38, 62, 74);
    ctx.strokeRect(x - 28, y - 38, 62, 74);

    // Barrel
    ctx.fillStyle = p.cyan;
    ctx.fillRect(x + 26, y - 16, 20, 32);
    ctx.strokeRect(x + 26, y - 16, 20, 32);

    ctx.font = "900 13px 'RocknRoll One', sans-serif";
    ctx.fillStyle = p.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ION", x + 3, y - 8);
    ctx.fillText("GUN", x + 3, y + 10);
    ctx.restore();
  }

  function drawWheatBin(p) {
    if (!game.level.wheatBin) return;
    const { x, y, label, quota } = game.level.wheatBin;
    ctx.save();
    ctx.fillStyle = p.ink;
    ctx.fillRect(x - 38, y - 54, 86, 114);
    ctx.fillStyle = "#fde68a";
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 4;
    ctx.fillRect(x - 42, y - 58, 86, 114);
    ctx.strokeRect(x - 42, y - 58, 86, 114);
    ctx.fillStyle = p.orange;
    ctx.fillRect(x - 42, y - 58, 86, 22);
    ctx.strokeRect(x - 42, y - 58, 86, 22);
    ctx.font = "900 15px 'Dela Gothic One', 'Trebuchet MS', sans-serif";
    ctx.fillStyle = p.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + 1, y + 2);
    ctx.font = "700 14px 'RocknRoll One', sans-serif";
    ctx.fillText(`${game.wheatCollected}/${quota}`, x + 1, y + 30);
    ctx.restore();
  }

  function drawRiceBin(p) {
    const { x, y, label } = game.level.bin;
    ctx.save();
    // Shadow
    ctx.fillStyle = p.ink;
    ctx.fillRect(x - 38, y - 54, 86, 114);

    // Hopper body
    ctx.fillStyle = p.rice;
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 4;
    ctx.fillRect(x - 42, y - 58, 86, 114);
    ctx.strokeRect(x - 42, y - 58, 86, 114);

    // Gold trim band
    ctx.fillStyle = p.gold;
    ctx.fillRect(x - 42, y - 58, 86, 22);
    ctx.strokeRect(x - 42, y - 58, 86, 22);

    ctx.font = "900 16px 'Dela Gothic One', 'Trebuchet MS', sans-serif";
    ctx.fillStyle = p.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + 1, y + 2);

    ctx.font = "700 14px 'RocknRoll One', sans-serif";
    ctx.fillText(`${game.collected}/${game.quota}`, x + 1, y + 30);
    ctx.restore();
  }

  function drawStations(p) {
    game.level.stations.forEach((s, idx) => {
      const isSelected = idx === game.selectedIndex;
      const isHovered = idx === game.hoveredIndex;
      const isLocked = Boolean(s.locked);
      const color = isLocked ? p.locked : s.polarity === "pink" ? p.pink : p.cyan;
      const letter = isLocked ? "🔒" : s.polarity === "pink" ? "↔" : "↕";

      ctx.save();

      // 48px click hit-area ring when selected or hovered
      if (isSelected || isHovered) {
        const pulse = isSelected ? Math.sin(game.time * 7) * 3 : 0;
        ctx.beginPath();
        ctx.arc(s.x, s.y, STATION_HIT_RADIUS + pulse, 0, Math.PI * 2);
        ctx.strokeStyle = isSelected ? p.gold : p.paper;
        ctx.lineWidth = isSelected ? 4 : 2;
        ctx.setLineDash(isSelected ? [] : [6, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Direction-specific magnet brackets:
      // Pink -> sideways (left/right brackets), Cyan -> up-down (top/bottom brackets)
      ctx.fillStyle = color;
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 3;

      if (s.polarity === "cyan") {
        // Up-down vertical focusing brackets
        ctx.fillRect(s.x - 18, s.y - game.level.tubeRadius - 26, 36, 18);
        ctx.strokeRect(s.x - 18, s.y - game.level.tubeRadius - 26, 36, 18);
        ctx.fillRect(s.x - 18, s.y + game.level.tubeRadius + 6, 36, 18);
        ctx.strokeRect(s.x - 18, s.y + game.level.tubeRadius + 6, 36, 18);
      } else {
        // Sideways horizontal focusing brackets (also used for locked stations)
        ctx.fillRect(s.x - STATION_RADIUS - 22, s.y - 18, 16, 36);
        ctx.strokeRect(s.x - STATION_RADIUS - 22, s.y - 18, 16, 36);
        ctx.fillRect(s.x + STATION_RADIUS + 6, s.y - 18, 16, 36);
        ctx.strokeRect(s.x + STATION_RADIUS + 6, s.y - 18, 16, 36);
      }
      ctx.restore();

      // Clickable station badge
      drawBadge(s.x, s.y, STATION_RADIUS, color, letter, p);

      // Station number & polarity label
      ctx.save();
      ctx.font = "700 12px 'RocknRoll One', sans-serif";
      ctx.fillStyle = isSelected ? p.gold : p.muted;
      ctx.textAlign = "center";
      const tag = isLocked ? "LOCK" : s.polarity === "pink" ? "PINK ↔" : "CYAN ↕";
      ctx.fillText(`#${s.id} · ${tag}`, s.x, s.y + game.level.tubeRadius + 40);
      ctx.restore();
    });
  }

  function drawMenu(p) {
    const barX = 140;
    const barY = 250;
    const barW = CANVAS_WIDTH - 280;
    const barH = 148;
    const pulse = Math.sin(game.time * 3) * 4;

    ctx.fillStyle = p.ink;
    ctx.fillRect(barX + 8, barY + 8, barW, barH);
    ctx.fillStyle = p.panel;
    ctx.fillRect(barX, barY, barW, barH);
    ctx.lineWidth = 5;
    ctx.strokeStyle = p.ink;
    ctx.strokeRect(barX, barY, barW, barH);

    drawBadge(barX + 76, barY + barH / 2 + pulse, 34, p.pink, "P", p);
    drawBadge(barX + barW - 76, barY + barH / 2 - pulse, 34, p.cyan, "C", p);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 54px 'Dela Gothic One', 'Bangers', 'Trebuchet MS', sans-serif";
    ctx.fillStyle = p.ink;
    ctx.fillText("GRANARY QUADRAPOLE", CANVAS_WIDTH / 2 + 4, barY + barH / 2 + 4);
    ctx.fillStyle = p.gold;
    ctx.fillText("GRANARY QUADRAPOLE", CANVAS_WIDTH / 2, barY + barH / 2);

    ctx.font = "700 22px 'RocknRoll One', 'Kosugi Maru', sans-serif";
    ctx.fillStyle = p.text;
    ctx.fillText(
      game.statusBanner || "Press Start or Space to enter Chapter 1: First Light",
      CANVAS_WIDTH / 2,
      barY + barH + 56
    );
  }

  function getHopperState(hopper) {
    const phase = (game.time + (hopper.phaseOffset || 0)) % hopper.cycle;
    const closeStart = hopper.cycle - hopper.closedDur;
    const warnStart = closeStart - hopper.warnLead;
    if (phase >= closeStart) {
      return { state: "closed", ratio: hopper.widthRatio, rem: hopper.cycle - phase };
    }
    if (phase >= warnStart) {
      return { state: "warn", ratio: 1, rem: closeStart - phase };
    }
    return { state: "open", ratio: 1, rem: warnStart - phase };
  }

  function drawHoppers(p) {
    if (!game.level.hoppers) return;
    for (const h of game.level.hoppers) {
      const hs = getHopperState(h);
      const r = game.level.tubeRadius;
      const jawDepth = hs.state === "closed" ? r * (1 - hs.ratio) : 0;
      const color = hs.state === "closed" ? p.red : hs.state === "warn" ? p.orange : p.steel;

      ctx.save();
      ctx.fillStyle = color;
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 3;

      // Top & bottom clamping jaws representing sideways narrowing to 58%
      ctx.fillRect(h.x - 24, h.y - r - 10, 48, 12 + jawDepth);
      ctx.strokeRect(h.x - 24, h.y - r - 10, 48, 12 + jawDepth);
      ctx.fillRect(h.x - 24, h.y + r - 2 - jawDepth, 48, 12 + jawDepth);
      ctx.strokeRect(h.x - 24, h.y + r - 2 - jawDepth, 48, 12 + jawDepth);

      ctx.font = "900 11px 'RocknRoll One', sans-serif";
      ctx.fillStyle = p.paper;
      ctx.textAlign = "center";
      const label = hs.state === "closed" ? `58% ${hs.rem.toFixed(1)}s` : hs.state === "warn" ? `WARN ${hs.rem.toFixed(1)}s` : `OPEN`;
      ctx.fillText(label, h.x, h.y - r - 16);
      ctx.restore();
    }
  }

  function drawPlay(p) {
    // Top HUD strip
    ctx.fillStyle = p.ink;
    ctx.fillRect(40, 26, CANVAS_WIDTH - 80, 62);
    ctx.fillStyle = p.panel;
    ctx.fillRect(36, 22, CANVAS_WIDTH - 80, 62);
    ctx.lineWidth = 4;
    ctx.strokeStyle = p.ink;
    ctx.strokeRect(36, 22, CANVAS_WIDTH - 80, 62);

    ctx.textBaseline = "middle";
    ctx.font = "700 20px 'RocknRoll One', 'Kosugi Maru', sans-serif";

    ctx.textAlign = "left";
    ctx.fillStyle = p.gold;
    ctx.fillText(`CHAPTER ${game.level.index + 1}: ${game.level.name.toUpperCase()}`, 60, 53);

    ctx.textAlign = "center";
    ctx.fillStyle = p.cyan;
    const binHud = game.level.dualBins
      ? `RICE ${game.collected}/${game.quota} · WHEAT ${game.wheatCollected}/${game.level.wheatBin.quota}`
      : `RICE ${game.collected}/${game.quota}`;
    ctx.fillText(binHud, CANVAS_WIDTH / 2 - 70, 53);
    ctx.fillStyle = p.red;
    ctx.fillText(`LOSS ${game.lost}/${game.lossLimit}`, CANVAS_WIDTH / 2 + 170, 53);

    ctx.textAlign = "right";
    ctx.fillStyle = game.timer <= 10 ? p.red : p.pink;
    ctx.fillText(`TIME ${Math.ceil(game.timer)}s`, CANVAS_WIDTH - 64, 53);

    // Chapter 1 straight lane tube (r=34), ion gun, 5 stations, rice bin
    drawTubePaths(p);
    drawBeamPreview(p);
    drawHoppers(p);
    drawIonGun(p);
    drawRiceBin(p);
    drawWheatBin(p);
    drawStations(p);

    // Ionizer HUD chip (clickable or Q)
    const chipX = 42;
    const chipY = CANVAS_HEIGHT - 56;
    const chipW = 190;
    const chipH = 38;
    const active = game.ionizerTimer > 0;
    ctx.save();
    ctx.fillStyle = active ? p.cyan : game.ionizerCharges > 0 ? p.gold : p.locked;
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(chipX, chipY, chipW, chipH);
    ctx.strokeRect(chipX, chipY, chipW, chipH);
    ctx.font = "900 13px 'RocknRoll One', sans-serif";
    ctx.fillStyle = p.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const chipLabel = active
      ? `IONIZER ${game.ionizerTimer.toFixed(1)}s (+30%)`
      : `Q · IONIZER (${game.ionizerCharges})`;
    ctx.fillText(chipLabel, chipX + chipW / 2, chipY + chipH / 2);
    ctx.restore();

    // Shield HUD chip (E) for lightning chapters
    if (game.level.lightning) {
      const sx = chipX + chipW + 14;
      const sActive = game.shieldTimer > 0;
      ctx.save();
      ctx.fillStyle = sActive ? p.pink : game.shieldCharges > 0 ? p.cyan : p.locked;
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 3;
      ctx.fillRect(sx, chipY, 170, chipH);
      ctx.strokeRect(sx, chipY, 170, chipH);
      ctx.font = "900 13px 'RocknRoll One', sans-serif";
      ctx.fillStyle = p.ink;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const sLabel = sActive
        ? `SHIELD ${game.shieldTimer.toFixed(1)}s`
        : `E · SHIELD (${game.shieldCharges})`;
      ctx.fillText(sLabel, sx + 85, chipY + chipH / 2);
      ctx.restore();

      if (game.lightningWarn) {
        ctx.save();
        ctx.font = "900 18px 'Bangers', 'Dela Gothic One', sans-serif";
        ctx.fillStyle = p.gold;
        ctx.textAlign = "center";
        ctx.fillText(
          `⚡ LIGHTNING IN ${game.lightningTimer.toFixed(1)}s!`,
          CANVAS_WIDTH / 2,
          104
        );
        ctx.restore();
      }
      if (game.lightningFlash > 0) {
        ctx.save();
        ctx.fillStyle = "rgba(255, 248, 234, 0.35)";
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.restore();
      }
    }

    // Footer status / hint
    ctx.textAlign = "center";
    ctx.font = "700 18px 'Kosugi Maru', sans-serif";
    ctx.fillStyle = p.text;
    ctx.fillText(
      game.statusBanner || "Click stations to flip Pink/Cyan · Press Space to release beam · H for Hint",
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT - 74
    );
  }

  function drawOverlayCard(p, accentColor, heading, subtitle, footer) {
    const w = 680;
    const h = 300;
    const x = (CANVAS_WIDTH - w) / 2;
    const y = (CANVAS_HEIGHT - h) / 2;

    ctx.fillStyle = p.ink;
    ctx.fillRect(x + 10, y + 10, w, h);
    ctx.fillStyle = p.panel;
    ctx.fillRect(x, y, w, h);
    ctx.lineWidth = 6;
    ctx.strokeStyle = accentColor;
    ctx.strokeRect(x, y, w, h);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 54px 'Dela Gothic One', 'Bangers', sans-serif";
    ctx.fillStyle = accentColor;
    ctx.fillText(heading, CANVAS_WIDTH / 2, y + 92);

    ctx.font = "700 22px 'RocknRoll One', 'Kosugi Maru', sans-serif";
    ctx.fillStyle = p.text;
    ctx.fillText(subtitle, CANVAS_WIDTH / 2, y + 168);

    ctx.font = "700 18px 'Kosugi Maru', sans-serif";
    ctx.fillStyle = p.muted;
    ctx.fillText(footer, CANVAS_WIDTH / 2, y + 234);
  }

  function render() {
    const p = getThemePalette();
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawBackground(p);

    switch (game.state) {
      case STATES.MENU:
        drawMenu(p);
        break;
      case STATES.PLAY:
        drawPlay(p);
        break;
      case STATES.RESULT: {
        const starStr = "★".repeat(game.stars) + "☆".repeat(3 - game.stars);
        drawOverlayCard(
          p,
          p.gold,
          `HARVEST SAVED! ${starStr}`,
          game.statusBanner || `Score ${game.score} · Bin Quota: ${game.collected}/${game.quota}`,
          `Stars: Clear | Loss ≤ ${game.level.starLossLimit} | Time ≥ ${game.level.starTime}s — Click Restart to replay`
        );
        break;
      }
      case STATES.LOSE:
        drawOverlayCard(
          p,
          p.red,
          "BEAM LOST",
          game.statusBanner || `Time: ${Math.ceil(game.timer)}s · Loss: ${game.lost}/${game.lossLimit}`,
          "Click Restart to try again immediately."
        );
        break;
    }

    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.font = "700 13px 'RocknRoll One', sans-serif";
    ctx.fillStyle = p.muted;
    ctx.fillText(`60 HZ · STATE: ${game.state.toUpperCase()}`, CANVAS_WIDTH - 18, CANVAS_HEIGHT - 14);
  }

  function getCanvasCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (CANVAS_WIDTH / rect.width),
      y: (event.clientY - rect.top) * (CANVAS_HEIGHT / rect.height),
    };
  }

  function findStationAt(cx, cy) {
    for (let i = 0; i < game.level.stations.length; i += 1) {
      const s = game.level.stations[i];
      if (Math.hypot(cx - s.x, cy - s.y) <= STATION_HIT_RADIUS) {
        return i;
      }
    }
    return -1;
  }

  // Hover highlight with 48px hit area
  canvas.addEventListener("mousemove", (event) => {
    if (game.state !== STATES.PLAY) {
      game.hoveredIndex = -1;
      canvas.style.cursor = "default";
      return;
    }
    const { x, y } = getCanvasCoords(event);
    const idx = findStationAt(x, y);
    game.hoveredIndex = idx;
    canvas.style.cursor = idx >= 0 && !game.level.stations[idx].locked ? "pointer" : "default";
  });

  // Click-to-flip magnet stations (48px hit area) + Ionizer HUD chip
  canvas.addEventListener("click", (event) => {
    if (game.state !== STATES.PLAY) return;
    const { x, y } = getCanvasCoords(event);
    if (x >= 42 && x <= 232 && y >= CANVAS_HEIGHT - 56 && y <= CANVAS_HEIGHT - 18) {
      activateIonizer();
      return;
    }
    if (game.level.lightning && x >= 246 && x <= 416 && y >= CANVAS_HEIGHT - 56 && y <= CANVAS_HEIGHT - 18) {
      activateShield();
      return;
    }
    const idx = findStationAt(x, y);
    if (idx >= 0) {
      flipStation(idx);
    }
  });

  function applyTheme(theme) {
    game.theme = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", game.theme);

    if (themeToggle) {
      const icon = themeToggle.querySelector(".theme-icon");
      const label = themeToggle.querySelector(".theme-label");
      if (icon) icon.textContent = game.theme === "dark" ? "☀" : "☾";
      if (label) label.textContent = game.theme === "dark" ? "Light" : "Dark";
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      applyTheme(game.theme === "dark" ? "light" : "dark");
    });
  }

  document.getElementById("btnStart")?.addEventListener("click", () => {
    startBeamAction();
  });

  document.getElementById("btnContinue")?.addEventListener("click", () => {
    setState(STATES.PLAY, "Resumed Chapter 1: First Light.");
  });

  document.getElementById("btnRestart")?.addEventListener("click", () => {
    setState(STATES.PLAY, "Chapter 1 reset — all 5 stations back to Pink.");
  });

  document.getElementById("btnHint")?.addEventListener("click", () => {
    showChapter1Hint();
  });

  document.getElementById("btnChapters")?.addEventListener("click", () => {
    const next = (game.levelIndex + 1) % CHAPTER_FACTORIES.length;
    game.levelIndex = next;
    setState(STATES.PLAY, `Chapter ${next + 1}: ${game.level.name} — ${game.level.stations.length} stations`);
  });

  window.addEventListener("keydown", (event) => {
    const count = game.level.stations.length;

    if (event.code === "Space") {
      event.preventDefault();
      startBeamAction();
    } else if (event.key === "h" || event.key === "H") {
      showChapter1Hint();
    } else if (event.key === "q" || event.key === "Q") {
      activateIonizer();
    } else if (event.key === "e" || event.key === "E") {
      activateShield();
    } else if (event.key === "t" || event.key === "T") {
      runSafeTestRelay();
    } else if (game.state === STATES.PLAY) {
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        game.selectedIndex = (game.selectedIndex - 1 + count) % count;
        const s = game.level.stations[game.selectedIndex];
        game.statusBanner = `Selected Station #${s.id}${s.locked ? " (LOCKED)" : ""}`;
      } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        game.selectedIndex = (game.selectedIndex + 1) % count;
        const s = game.level.stations[game.selectedIndex];
        game.statusBanner = `Selected Station #${s.id}${s.locked ? " (LOCKED)" : ""}`;
      } else if (event.key === "f" || event.key === "F") {
        flipStation(game.selectedIndex);
      } else if (/^[1-9]$/.test(event.key)) {
        const idx = Number(event.key) - 1;
        if (idx < count) {
          game.selectedIndex = idx;
          const s = game.level.stations[idx];
          game.statusBanner = `Selected Station #${s.id}${s.locked ? " (LOCKED)" : ""}`;
        }
      }
    }
  });

  window.GRANARY_STATE = game;
  window.GRANARY_STATES = STATES;

  let accumulator = 0;
  let lastTime = performance.now();

  function frame(now) {
    const rawDt = (now - lastTime) / 1000;
    lastTime = now;
    const clampedDt = Math.min(rawDt, MAX_FRAME_DT);
    accumulator += clampedDt;

    while (accumulator >= FIXED_DT) {
      fixedUpdate(FIXED_DT);
      accumulator -= FIXED_DT;
    }

    render();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
