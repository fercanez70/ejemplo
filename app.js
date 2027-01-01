const canvas = document.getElementById("card");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");

const PRESETS = {
  familia: {
    to: "Familia",
    message:
      "Que este nuevo año nos encuentre juntos, con salud, paz y muchos motivos para celebrar.",
  },
  amigos: {
    to: "Amigos",
    message:
      "Gracias por cada risa de este año. Que el 2027 llegue con alegría, proyectos cumplidos y buenos encuentros.",
  },
  trabajo: {
    to: "Equipo",
    message:
      "Gracias por su confianza. Les deseo un feliz y próspero 2027, con salud, logros y nuevos éxitos compartidos.",
  },
};

const THEMES = {
  medianoche: {
    bgTop: "#10182c",
    bgBottom: "#070b16",
    frame: "#d4af67",
    frameSoft: "rgba(212, 175, 103, 0.35)",
    ink: "#f6edd6",
    muted: "#d8c49a",
    goldLight: "#f3ddb0",
    gold: "#d4af67",
    goldDeep: "#8d6824",
    star: "#f0d48a",
    firework: ["#f0d48a", "#f3c27a", "#e8a0a0", "#f7efe0"],
  },
  champan: {
    bgTop: "#f6efe2",
    bgBottom: "#e7dcc6",
    frame: "#b0893e",
    frameSoft: "rgba(138, 104, 36, 0.28)",
    ink: "#4a3514",
    muted: "#6d5424",
    goldLight: "#e2c27a",
    gold: "#b0893e",
    goldDeep: "#7a5a1e",
    star: "#c9a24a",
    firework: ["#c9a24a", "#d7b56a", "#b0893e", "#8d6a2d"],
  },
};

function currentState() {
  const theme = document.querySelector('input[name="theme"]:checked').value;
  return {
    theme,
    to: document.getElementById("to").value.trim(),
    greeting: document.getElementById("greeting").value.trim() || "Feliz y Próspero",
    message: document.getElementById("message").value.trim(),
    from: document.getElementById("from").value.trim(),
  };
}

function goldFill(theme, y, size) {
  const gradient = ctx.createLinearGradient(0, y, 0, y + size);
  gradient.addColorStop(0, theme.goldLight);
  gradient.addColorStop(0.45, theme.gold);
  gradient.addColorStop(1, theme.goldDeep);
  return gradient;
}

function drawStar(x, y, radius, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = (Math.PI / 4) * i - Math.PI / 2;
    const r = i % 2 === 0 ? radius : radius * 0.38;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawFirework(cx, cy, radius, colors) {
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 18; i += 1) {
    const angle = (Math.PI * 2 * i) / 18;
    ctx.strokeStyle = colors[i % colors.length];
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * 10, Math.sin(angle) * 10);
    ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    ctx.stroke();
    ctx.beginPath();
    ctx.fillStyle = colors[(i + 1) % colors.length];
    ctx.arc(Math.cos(angle) * radius, Math.sin(angle) * radius, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function wrapText(text, maxWidth, font) {
  ctx.font = font;
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  words.forEach((word) => {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      line = next;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  });
  if (line) lines.push(line);
  return lines;
}

function drawFrame(theme) {
  ctx.strokeStyle = theme.frame;
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);
  ctx.strokeStyle = theme.frameSoft;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(64, 64, canvas.width - 128, canvas.height - 128);

  const corners = [
    [78, 78],
    [canvas.width - 78, 78],
    [78, canvas.height - 78],
    [canvas.width - 78, canvas.height - 78],
  ];
  corners.forEach(([x, y]) => drawStar(x, y, 10, theme.star));
}

function drawCard(state) {
  const theme = THEMES[state.theme];
  const { width, height } = canvas;

  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, theme.bgTop);
  bg.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  if (state.theme === "medianoche") {
    for (let i = 0; i < 70; i += 1) {
      const x = (i * 97) % width;
      const y = (i * 53) % height;
      ctx.fillStyle = `rgba(246, 237, 214, ${0.18 + ((i * 13) % 40) / 100})`;
      ctx.fillRect(x, y, 1.6, 1.6);
    }
    drawFirework(168, 228, 54, theme.firework);
    drawFirework(912, 248, 48, theme.firework);
    drawFirework(168, 1092, 46, theme.firework);
    drawFirework(912, 1072, 52, theme.firework);
  } else {
    ctx.fillStyle = "rgba(176, 137, 62, 0.08)";
    for (let i = 0; i < 90; i += 1) {
      ctx.beginPath();
      ctx.arc((i * 73) % width, (i * 119) % height, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawFrame(theme);

  ctx.textAlign = "center";
  ctx.fillStyle = theme.muted;
  ctx.font = "600 42px Caveat, cursive";
  ctx.fillText("Fin de año", width / 2, 168);

  let greetingSize = 92;
  ctx.font = `${greetingSize}px 'Great Vibes', cursive`;
  while (greetingSize > 58 && ctx.measureText(state.greeting).width > 700) {
    greetingSize -= 2;
    ctx.font = `${greetingSize}px 'Great Vibes', cursive`;
  }
  ctx.fillStyle = goldFill(theme, 210, greetingSize);
  ctx.fillText(state.greeting, width / 2, 290);

  let yearLineSize = 88;
  ctx.font = `${yearLineSize}px 'Great Vibes', cursive`;
  while (yearLineSize > 52 && ctx.measureText("Año Nuevo").width > 700) {
    yearLineSize -= 2;
    ctx.font = `${yearLineSize}px 'Great Vibes', cursive`;
  }
  ctx.fillStyle = goldFill(theme, 310, yearLineSize);
  ctx.fillText("Año Nuevo", width / 2, 378);

  ctx.strokeStyle = theme.frame;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(300, 410);
  ctx.lineTo(500, 410);
  ctx.moveTo(580, 410);
  ctx.lineTo(780, 410);
  ctx.stroke();
  drawStar(width / 2, 410, 12, theme.star);

  ctx.fillStyle = goldFill(theme, 470, 210);
  ctx.font = "700 220px Cinzel, serif";
  ctx.fillText("2027", width / 2, 680);

  if (state.to) {
    ctx.fillStyle = theme.ink;
    ctx.font = "600 44px Caveat, cursive";
    ctx.fillText(`Para ${state.to}`, width / 2, 762);
  }

  const message = state.message || "Les deseo un feliz y próspero año nuevo.";
  const messageFont = "500 42px Caveat, cursive";
  const lines = wrapText(message, 760, messageFont);
  ctx.fillStyle = theme.ink;
  ctx.font = messageFont;
  const startY = state.to ? 830 : 800;
  lines.slice(0, 5).forEach((line, index) => {
    ctx.fillText(line, width / 2, startY + index * 50);
  });

  if (state.from) {
    ctx.fillStyle = theme.muted;
    ctx.font = "56px 'Great Vibes', cursive";
    ctx.fillText(`Con cariño, ${state.from}`, width / 2, 1192);
  }

  ctx.fillStyle = theme.muted;
  ctx.font = "600 38px Caveat, cursive";
  ctx.fillText("Salud, alegría y prosperidad", width / 2, 1252);
}

function render() {
  drawCard(currentState());
}

async function readyFonts() {
  if (!document.fonts) return;
  await Promise.all([
    document.fonts.load("92px 'Great Vibes'"),
    document.fonts.load("88px 'Great Vibes'"),
    document.fonts.load("56px 'Great Vibes'"),
    document.fonts.load("500 42px Caveat"),
    document.fonts.load("600 44px Caveat"),
    document.fonts.load("600 42px Caveat"),
    document.fonts.load("600 38px Caveat"),
    document.fonts.load("700 220px Cinzel"),
  ]);
  await document.fonts.ready;
}

function setStatus(text) {
  statusEl.textContent = text;
}

document.getElementById("editor").addEventListener("input", render);

document.querySelectorAll("[data-preset]").forEach((button) => {
  button.addEventListener("click", () => {
    const preset = PRESETS[button.dataset.preset];
    document.getElementById("to").value = preset.to;
    document.getElementById("message").value = preset.message;
    render();
    setStatus("Mensaje actualizado.");
  });
});

document.getElementById("download").addEventListener("click", () => {
  canvas.toBlob((blob) => {
    if (!blob) {
      setStatus("No se pudo crear la imagen.");
      return;
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "feliz-y-prospero-ano-nuevo-2027.png";
    link.click();
    URL.revokeObjectURL(link.href);
    setStatus("Imagen descargada. Ya puedes enviarla.");
  }, "image/png");
});

document.getElementById("print").addEventListener("click", () => {
  window.print();
});

readyFonts().then(render);
