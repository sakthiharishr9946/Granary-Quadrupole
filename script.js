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

  const COLORS = {
    skyTop: "#1c2541",
    skyBottom: "#2b3a67",
    pink: "#ff4fa3",
    cyan: "#22d3ee",
    gold: "#fbbf24",
    cream: "#fff8e7",
    ink: "#10141f",
    steel: "#334155",
  };

  function drawSetupScreen() {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Background gradient (manga-style industrial twilight)
    const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    bg.addColorStop(0, COLORS.skyTop);
    bg.addColorStop(1, COLORS.skyBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Subtle halftone-inspired diagonal accent stripes
    ctx.save();
    ctx.strokeStyle = "rgba(255, 248, 231, 0.04)";
    ctx.lineWidth = 18;
    for (let x = -CANVAS_HEIGHT; x < CANVAS_WIDTH + CANVAS_HEIGHT; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + CANVAS_HEIGHT, CANVAS_HEIGHT);
      ctx.stroke();
    }
    ctx.restore();

    // Accent bar (pink / cyan / gold)
    const barY = 300;
    const barH = 120;
    ctx.fillStyle = COLORS.ink;
    ctx.fillRect(140, barY + 8, CANVAS_WIDTH - 280, barH);
    ctx.fillStyle = COLORS.steel;
    ctx.fillRect(140, barY, CANVAS_WIDTH - 280, barH);
    ctx.lineWidth = 4;
    ctx.strokeStyle = COLORS.gold;
    ctx.strokeRect(140, barY, CANVAS_WIDTH - 280, barH);

    // Left pink magnet badge & right cyan magnet badge
    drawMagnetBadge(210, barY + barH / 2, COLORS.pink, "P");
    drawMagnetBadge(CANVAS_WIDTH - 210, barY + barH / 2, COLORS.cyan, "C");

    // Game title
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 58px 'Trebuchet MS', 'Segoe UI', sans-serif";
    ctx.fillStyle = COLORS.ink;
    ctx.fillText("GRANARY QUADRAPOLE", CANVAS_WIDTH / 2 + 4, barY + barH / 2 + 4);
    ctx.fillStyle = COLORS.gold;
    ctx.fillText("GRANARY QUADRAPOLE", CANVAS_WIDTH / 2, barY + barH / 2);

    // Setup status line
    ctx.font = "700 20px 'Trebuchet MS', 'Segoe UI', sans-serif";
    ctx.fillStyle = COLORS.cream;
    ctx.fillText("1280 × 720 Canvas Initialized — Project Setup Complete", CANVAS_WIDTH / 2, barY + barH + 54);
  }

  function drawMagnetBadge(cx, cy, color, label) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.ink;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx - 3, cy - 3, 30, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = COLORS.cream;
    ctx.stroke();

    ctx.font = "900 28px 'Trebuchet MS', 'Segoe UI', sans-serif";
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, cx - 3, cy - 2);
    ctx.restore();
  }

  drawSetupScreen();
})();
