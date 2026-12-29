(() => {
  const CANVAS_WIDTH = 1280;
  const CANVAS_HEIGHT = 720;

  // Fixed 60 Hz simulation step
  const FIXED_HZ = 60;
  const FIXED_DT = 1 / FIXED_HZ;
  const MAX_FRAME_DT = 0.25;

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

  const game = {
    theme: "dark",
    state: STATES.MENU,
    time: 0,
    ticks: 0,
    levelIndex: 0,
    timer: 60,
    beamActive: false,
    collected: 0,
    quota: 20,
    lost: 0,
    lossLimit: 10,
    hintText: "Alternate Pink and Cyan magnets to keep the beam centered.",
    statusBanner: "",
  };

  function getThemePalette() {
    const isLight = game.theme === "light";
    return {
      skyTop: isLight ? "#fff6e5" : "#1c2541",
      skyBottom: isLight ? "#ffe1f0" : "#2b3a67",
      panel: isLight ? "#ffffff" : "#1f2942",
      panelAlt: isLight ? "#fff3f8" : "#283554",
      text: isLight ? "#0f1320" : "#fff8ea",
      muted: isLight ? "#475569" : "#b8c7e0",
      stripe: isLight ? "rgba(15, 19, 32, 0.045)" : "rgba(255, 248, 234, 0.04)",
      ...COLORS,
    };
  }

  function setState(nextState, banner = "") {
    game.state = nextState;
    game.statusBanner = banner;
    if (nextState === STATES.PLAY) {
      game.timer = 60;
      game.beamActive = false;
      game.collected = 0;
      game.lost = 0;
    }
  }

  function fixedUpdate(dt) {
    game.time += dt;
    game.ticks += 1;

    if (game.state === STATES.PLAY) {
      game.timer = Math.max(0, game.timer - dt);
      if (game.timer <= 0) {
        setState(STATES.LOSE, "Time ran out before the grain bin quota was reached.");
      } else if (game.lost >= game.lossLimit) {
        setState(STATES.LOSE, "Too many ions hit the tube wall.");
      } else if (game.collected >= game.quota) {
        setState(STATES.RESULT, "Harvest saved! Quota filled.");
      }
    }
  }

  function drawBackground(p) {
    const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    bg.addColorStop(0, p.skyTop);
    bg.addColorStop(1, p.skyBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Subtle moving manga speed stripes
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

    ctx.font = "900 28px 'Dela Gothic One', 'Trebuchet MS', sans-serif";
    ctx.fillStyle = p.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, cx, cy + 1);
    ctx.restore();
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
      game.statusBanner || "Press Start or Space to enter Level 1: First Light",
      CANVAS_WIDTH / 2,
      barY + barH + 56
    );

    // Color legend dots (pink, cyan, gold, red)
    const legend = [
      { label: "PINK", color: p.pink },
      { label: "CYAN", color: p.cyan },
      { label: "GOLD", color: p.gold },
      { label: "RED", color: p.red },
    ];
    const startX = CANVAS_WIDTH / 2 - 225;
    legend.forEach((item, i) => {
      const lx = startX + i * 150;
      const ly = barY + barH + 114;
      ctx.beginPath();
      ctx.arc(lx - 32, ly, 10, 0, Math.PI * 2);
      ctx.fillStyle = item.color;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = p.ink;
      ctx.stroke();

      ctx.font = "700 15px 'RocknRoll One', sans-serif";
      ctx.fillStyle = p.text;
      ctx.textAlign = "left";
      ctx.fillText(item.label, lx - 14, ly + 1);
    });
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
    ctx.fillText(`LEVEL ${game.levelIndex + 1}: FIRST LIGHT`, 60, 53);

    ctx.textAlign = "center";
    ctx.fillStyle = p.cyan;
    ctx.fillText(`BIN ${game.collected}/${game.quota}`, CANVAS_WIDTH / 2 - 90, 53);
    ctx.fillStyle = p.red;
    ctx.fillText(`LOSS ${game.lost}/${game.lossLimit}`, CANVAS_WIDTH / 2 + 110, 53);

    ctx.textAlign = "right";
    ctx.fillStyle = game.timer <= 10 ? p.red : p.pink;
    ctx.fillText(`TIME ${Math.ceil(game.timer)}s`, CANVAS_WIDTH - 64, 53);

    // Beam tube stage
    const tubeX = 110;
    const tubeY = 270;
    const tubeW = CANVAS_WIDTH - 220;
    const tubeH = 180;

    ctx.fillStyle = p.ink;
    ctx.fillRect(tubeX + 6, tubeY + 6, tubeW, tubeH);
    ctx.fillStyle = p.panelAlt;
    ctx.fillRect(tubeX, tubeY, tubeW, tubeH);
    ctx.lineWidth = 5;
    ctx.strokeStyle = p.ink;
    ctx.strokeRect(tubeX, tubeY, tubeW, tubeH);

    // Live preview beam line
    const beamY = tubeY + tubeH / 2;
    const glow = 0.7 + 0.3 * Math.sin(game.time * 8);
    ctx.save();
    ctx.strokeStyle = game.beamActive ? p.gold : p.cyan;
    ctx.globalAlpha = glow;
    ctx.lineWidth = game.beamActive ? 10 : 5;
    ctx.setLineDash(game.beamActive ? [] : [18, 12]);
    ctx.beginPath();
    ctx.moveTo(tubeX + 20, beamY);
    ctx.lineTo(tubeX + tubeW - 20, beamY);
    ctx.stroke();
    ctx.restore();

    // Footer status / hint
    ctx.textAlign = "center";
    ctx.font = "700 19px 'Kosugi Maru', sans-serif";
    ctx.fillStyle = p.text;
    ctx.fillText(
      game.statusBanner || "Fixed 60 Hz Play State — Press H for hint or Space to toggle beam",
      CANVAS_WIDTH / 2,
      tubeY + tubeH + 66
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

    // Subtle 60 Hz state indicator badge (bottom-right)
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.font = "700 13px 'RocknRoll One', sans-serif";
    ctx.fillStyle = p.muted;
    ctx.fillText(`60 HZ · STATE: ${game.state.toUpperCase()}`, CANVAS_WIDTH - 18, CANVAS_HEIGHT - 14);
  }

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

  // Event bindings
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      applyTheme(game.theme === "dark" ? "light" : "dark");
    });
  }

  document.getElementById("btnStart")?.addEventListener("click", () => {
    setState(STATES.PLAY, "Beam preview live — Press Space to release ions.");
  });

  document.getElementById("btnContinue")?.addEventListener("click", () => {
    setState(STATES.PLAY, "Resumed puzzle.");
  });

  document.getElementById("btnRestart")?.addEventListener("click", () => {
    setState(STATES.PLAY, "Level reset.");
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
        setState(STATES.PLAY, "Beam preview live — Press Space to release ions.");
      } else if (game.state === STATES.PLAY) {
        game.beamActive = !game.beamActive;
        game.statusBanner = game.beamActive ? "Ion beam released!" : "Beam paused (preview mode).";
      }
    } else if (event.key === "h" || event.key === "H") {
      game.statusBanner = `Hint: ${game.hintText}`;
    }
  });

  // Expose minimal debug hook for testing states if needed
  window.GRANARY_STATE = game;
  window.GRANARY_STATES = STATES;

  // Fixed-timestep 60 Hz main loop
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
