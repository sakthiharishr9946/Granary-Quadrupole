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
    red: "#ef4444",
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
      gun: { x: 48, y: laneY },
      bin: { x: 1172, y: laneY, label: "RICE", quota: 20 },
      paths: [
        [
          { x: 48, y: laneY },
          { x: 1172, y: laneY },
        ],
      ],
      stations,
    };
  }

  const game = {
    theme: "dark",
    state: STATES.MENU,
    time: 0,
    ticks: 0,
    level: createChapter1(),
    timer: 60,
    beamActive: false,
    collected: 0,
    quota: 20,
    lost: 0,
    lossLimit: 10,
    hintText: "Alternate Pink and Cyan stations to keep the beam centered.",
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

  function resetLevel() {
    game.level = createChapter1();
    game.timer = 60;
    game.beamActive = false;
    game.collected = 0;
    game.quota = game.level.bin.quota;
    game.lost = 0;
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
      if (game.timer <= 0) {
        setState(STATES.LOSE, "Time ran out before the rice bin quota was reached.");
      } else if (game.lost >= game.lossLimit) {
        setState(STATES.LOSE, "Too many ions hit the tube wall.");
      } else if (game.collected >= game.quota) {
        setState(STATES.RESULT, "Harvest saved! Rice bin quota filled.");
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
    const r = game.level.tubeRadius;

    game.level.paths.forEach((pts) => {
      if (pts.length < 2) return;

      // Outer ink border
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i += 1) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.strokeStyle = p.ink;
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

  function drawBeamPreview(p) {
    const gun = game.level.gun;
    const bin = game.level.bin;
    const stations = game.level.stations;

    // Simple visual envelope showing pink/cyan polarity along the straight lane
    ctx.save();
    ctx.lineCap = "round";
    const glow = 0.72 + 0.28 * Math.sin(game.time * 8);
    ctx.globalAlpha = glow;

    let prevX = gun.x + 26;
    let halfH = 10;

    stations.forEach((s) => {
      const nextX = s.x;
      ctx.strokeStyle = game.beamActive ? p.gold : p.cyan;
      ctx.lineWidth = Math.max(4, halfH);
      ctx.setLineDash(game.beamActive ? [] : [14, 10]);
      ctx.beginPath();
      ctx.moveTo(prevX, gun.y);
      ctx.lineTo(nextX, s.y);
      ctx.stroke();

      // Pink widens vertically; cyan focuses vertically
      halfH = s.polarity === "pink" ? Math.min(26, halfH + 6) : Math.max(6, halfH - 6);
      prevX = nextX;
    });

    ctx.strokeStyle = game.beamActive ? p.gold : p.cyan;
    ctx.lineWidth = Math.max(4, halfH);
    ctx.setLineDash(game.beamActive ? [] : [14, 10]);
    ctx.beginPath();
    ctx.moveTo(prevX, gun.y);
    ctx.lineTo(bin.x - 42, bin.y);
    ctx.stroke();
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
    game.level.stations.forEach((s) => {
      const color = s.polarity === "pink" ? p.pink : p.cyan;
      const letter = s.polarity === "pink" ? "P" : "C";

      // Vertical magnet brackets framing the tube lane
      ctx.save();
      ctx.fillStyle = p.ink;
      ctx.fillRect(s.x - 16, s.y - game.level.tubeRadius - 24, 32, 18);
      ctx.fillRect(s.x - 16, s.y + game.level.tubeRadius + 6, 32, 18);
      ctx.fillStyle = color;
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 3;
      ctx.fillRect(s.x - 18, s.y - game.level.tubeRadius - 26, 32, 18);
      ctx.strokeRect(s.x - 18, s.y - game.level.tubeRadius - 26, 32, 18);
      ctx.fillRect(s.x - 18, s.y + game.level.tubeRadius + 4, 32, 18);
      ctx.strokeRect(s.x - 18, s.y + game.level.tubeRadius + 4, 32, 18);
      ctx.restore();

      // Clickable station badge
      drawBadge(s.x, s.y, STATION_RADIUS, color, letter, p);

      // X coordinate label for clarity
      ctx.save();
      ctx.font = "700 12px 'RocknRoll One', sans-serif";
      ctx.fillStyle = p.muted;
      ctx.textAlign = "center";
      ctx.fillText(`#${s.id} · ${s.x}px`, s.x, s.y + game.level.tubeRadius + 40);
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
    ctx.fillText(`RICE ${game.collected}/${game.quota}`, CANVAS_WIDTH / 2 - 70, 53);
    ctx.fillStyle = p.red;
    ctx.fillText(`LOSS ${game.lost}/${game.lossLimit}`, CANVAS_WIDTH / 2 + 120, 53);

    ctx.textAlign = "right";
    ctx.fillStyle = game.timer <= 10 ? p.red : p.pink;
    ctx.fillText(`TIME ${Math.ceil(game.timer)}s`, CANVAS_WIDTH - 64, 53);

    // Chapter 1 straight lane tube (r=34), ion gun, 5 stations, rice bin
    drawTubePaths(p);
    drawBeamPreview(p);
    drawIonGun(p);
    drawRiceBin(p);
    drawStations(p);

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
      case STATES.RESULT:
        drawOverlayCard(
          p,
          p.gold,
          "HARVEST SAVED!",
          game.statusBanner || `Bin Quota Reached: ${game.collected}/${game.quota}`,
          "Click Restart to replay or Start for the next run."
        );
        break;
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

  // Click-to-flip magnet stations inside the canvas
  canvas.addEventListener("click", (event) => {
    if (game.state !== STATES.PLAY) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    const cx = (event.clientX - rect.left) * scaleX;
    const cy = (event.clientY - rect.top) * scaleY;

    for (const s of game.level.stations) {
      const dx = cx - s.x;
      const dy = cy - s.y;
      if (Math.hypot(dx, dy) <= STATION_RADIUS + 14 && !s.locked) {
        s.polarity = s.polarity === "pink" ? "cyan" : "pink";
        game.statusBanner = `Station #${s.id} flipped to ${s.polarity.toUpperCase()}`;
        break;
      }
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
    setState(STATES.PLAY, "Click any Pink station to flip it Cyan.");
  });

  document.getElementById("btnContinue")?.addEventListener("click", () => {
    setState(STATES.PLAY, "Resumed Chapter 1: First Light.");
  });

  document.getElementById("btnRestart")?.addEventListener("click", () => {
    setState(STATES.PLAY, "Chapter 1 reset — all 5 stations back to Pink.");
  });

  document.getElementById("btnHint")?.addEventListener("click", () => {
    game.statusBanner = `Hint: ${game.hintText}`;
  });

  document.getElementById("btnChapters")?.addEventListener("click", () => {
    setState(STATES.MENU, "Chapters: 1 First Light · 2 Long Way Down · 3 Hammer Rush · 4 Two Bins · 5 Kibigaoka");
  });

  window.addEventListener("keydown", (event) => {
    if (event.code === "Space") {
      event.preventDefault();
      if (game.state === STATES.MENU) {
        setState(STATES.PLAY, "Click any Pink station to flip it Cyan.");
      } else if (game.state === STATES.PLAY) {
        game.beamActive = !game.beamActive;
        game.statusBanner = game.beamActive ? "Ion beam released!" : "Beam paused (preview mode).";
      }
    } else if (event.key === "h" || event.key === "H") {
      game.statusBanner = `Hint: ${game.hintText}`;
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
