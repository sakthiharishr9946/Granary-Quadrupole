(() => {
  const CANVAS_WIDTH = 1280;
  const CANVAS_HEIGHT = 720;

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
  const statusState = {
    theme: "dark",
    message: "1280 × 720 Manga Layout Ready — Click Start to Play",
  };

  function getPalette() {
    const isLight = statusState.theme === "light";
    return {
      skyTop: isLight ? "#fff6e5" : "#1c2541",
      skyBottom: isLight ? "#ffe1f0" : "#2b3a67",
      panel: isLight ? "#ffffff" : "#242e47",
      text: isLight ? "#0f1320" : "#fff8ea",
      stripe: isLight ? "rgba(15, 19, 32, 0.05)" : "rgba(255, 248, 234, 0.04)",
      pink: "#ff3e9d",
      cyan: "#00d4f5",
      gold: "#fbbf24",
      ink: "#0f1320",
    };
  }

  function drawMagnetBadge(cx, cy, color, label, ink) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx + 4, cy + 4, 34, 0, Math.PI * 2);
    ctx.fillStyle = ink;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = ink;
    ctx.stroke();

    ctx.font = "900 30px 'Dela Gothic One', 'Trebuchet MS', sans-serif";
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, cx, cy + 1);
    ctx.restore();
  }

  function drawCanvas() {
    const p = getPalette();
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    bg.addColorStop(0, p.skyTop);
    bg.addColorStop(1, p.skyBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Manga speed-stripe pattern
    ctx.save();
    ctx.strokeStyle = p.stripe;
    ctx.lineWidth = 20;
    for (let x = -CANVAS_HEIGHT; x < CANVAS_WIDTH + CANVAS_HEIGHT; x += 68) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + CANVAS_HEIGHT, CANVAS_HEIGHT);
      ctx.stroke();
    }
    ctx.restore();

    // Central title banner
    const barX = 140;
    const barY = 278;
    const barW = CANVAS_WIDTH - 280;
    const barH = 142;

    ctx.fillStyle = p.ink;
    ctx.fillRect(barX + 8, barY + 8, barW, barH);
    ctx.fillStyle = p.panel;
    ctx.fillRect(barX, barY, barW, barH);
    ctx.lineWidth = 5;
    ctx.strokeStyle = p.ink;
    ctx.strokeRect(barX, barY, barW, barH);

    // Side magnet badges
    drawMagnetBadge(barX + 76, barY + barH / 2, p.pink, "P", p.ink);
    drawMagnetBadge(barX + barW - 76, barY + barH / 2, p.cyan, "C", p.ink);

    // Title text
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 54px 'Dela Gothic One', 'Bangers', 'Trebuchet MS', sans-serif";
    ctx.fillStyle = p.ink;
    ctx.fillText("GRANARY QUADRAPOLE", CANVAS_WIDTH / 2 + 4, barY + barH / 2 + 4);
    ctx.fillStyle = p.gold;
    ctx.fillText("GRANARY QUADRAPOLE", CANVAS_WIDTH / 2, barY + barH / 2);

    // Status pill
    ctx.font = "700 20px 'RocknRoll One', 'Kosugi Maru', sans-serif";
    ctx.fillStyle = p.text;
    ctx.fillText(statusState.message, CANVAS_WIDTH / 2, barY + barH + 54);
  }

  function applyTheme(theme) {
    statusState.theme = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", statusState.theme);

    if (themeToggle) {
      const icon = themeToggle.querySelector(".theme-icon");
      const label = themeToggle.querySelector(".theme-label");
      if (icon) icon.textContent = statusState.theme === "dark" ? "☀" : "☾";
      if (label) label.textContent = statusState.theme === "dark" ? "Light" : "Dark";
    }

    drawCanvas();
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      applyTheme(statusState.theme === "dark" ? "light" : "dark");
    });
  }

  const buttonMessages = {
    btnStart: "Start — Ready to load Level 1: First Light",
    btnContinue: "Continue — Ready to resume saved progress",
    btnRestart: "Restart — Ready to reset current level",
    btnHint: "Hint (H) — Alternate Pink and Cyan magnets to center the beam",
    btnChapters: "Chapters — 5 levels planned (First Light → Storm Over Kibigaoka)",
  };

  Object.entries(buttonMessages).forEach(([id, msg]) => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.addEventListener("click", () => {
        statusState.message = msg;
        drawCanvas();
      });
    }
  });

  drawCanvas();
})();
