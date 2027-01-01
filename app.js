const canvas = document.getElementById("card");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");

const DEFAULT_REFLECTION = [
  "Miro este año con gratitud: por los días buenos, por los retos que me hicieron crecer y por las personas que estuvieron cerca.",
  "Me quedo con lo aprendido, suelto lo que ya cumplió su ciclo y recibo el 2027 con ilusión.",
  "Que el nuevo año nos regale salud, calma, cariño y motivos para sonreír.",
].join("\n\n");

const PRESETS = {
  reflexion: {
    message: DEFAULT_REFLECTION,
    closing: "Por un año nuevo de esperanza y alegría.",
  },
  familia: {
    to: "Familia",
    message: [
      "Gracias por estar cerca este año, en los días sencillos y en los que más costaron.",
      "Que el 2027 nos encuentre juntos, con salud, paz y motivos para celebrar en casa.",
    ].join("\n\n"),
    closing: "Por un nuevo año compartido.",
  },
  amigos: {
    to: "Amigos",
    message: [
      "Gracias por cada risa, cada conversación y cada momento que hizo más ligero este año.",
      "Que el 2027 llegue con alegría, proyectos cumplidos y nuevos encuentros.",
    ].join("\n\n"),
    closing: "Por seguir caminando juntos.",
  },
  trabajo: {
    to: "Equipo",
    message: [
      "Gracias por la confianza y el trabajo compartido durante este año.",
      "Les deseo un 2027 con salud, logros y nuevos éxitos para todo el equipo.",
    ].join("\n\n"),
    closing: "Por un año próspero.",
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
    message: document.getElementById("message").value.trim() || DEFAULT_REFLECTION,
    closing:
      document.getElementById("closing").value.trim() ||
      "Por un año nuevo de esperanza y alegría.",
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

function drawHeart(x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.bezierCurveTo(0, 0, -8, 0, -8, 5);
  ctx.bezierCurveTo(-8, 10, 0, 13, 0, 16);
  ctx.bezierCurveTo(0, 13, 8, 10, 8, 5);
  ctx.bezierCurveTo(8, 0, 0, 0, 0, 4);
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

function reflectionLines(text, maxWidth, font) {
  const paragraphs = text
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const lines = [];
  paragraphs.forEach((paragraph, index) => {
    lines.push(...wrapText(paragraph, maxWidth, font));
    if (index < paragraphs.length - 1) lines.push("");
  });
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
    drawFirework(156, 210, 46, theme.firework);
    drawFirework(924, 228, 42, theme.firework);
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
  ctx.font = "600 36px Caveat, cursive";
  ctx.fillText("Gracias, 2026", width / 2, 128);

  let greetingSize = 78;
  ctx.font = `${greetingSize}px 'Great Vibes', cursive`;
  while (greetingSize > 52 && ctx.measureText(state.greeting).width > 760) {
    greetingSize -= 2;
    ctx.font = `${greetingSize}px 'Great Vibes', cursive`;
  }
  ctx.fillStyle = goldFill(theme, 150, greetingSize);
  ctx.fillText(state.greeting, width / 2, 214);

  let yearLineSize = 64;
  ctx.font = `${yearLineSize}px 'Great Vibes', cursive`;
  while (yearLineSize > 44 && ctx.measureText("Año Nuevo").width > 700) {
    yearLineSize -= 2;
    ctx.font = `${yearLineSize}px 'Great Vibes', cursive`;
  }
  ctx.fillStyle = goldFill(theme, 230, yearLineSize);
  ctx.fillText("Año Nuevo", width / 2, 286);

  ctx.strokeStyle = theme.frame;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(320, 318);
  ctx.lineTo(500, 318);
  ctx.moveTo(580, 318);
  ctx.lineTo(760, 318);
  ctx.stroke();
  drawStar(width / 2, 318, 11, theme.star);

  ctx.fillStyle = goldFill(theme, 348, 120);
  ctx.font = "700 132px Cinzel, serif";
  ctx.fillText("2027", width / 2, 468);

  let cursorY = 548;
  if (state.to) {
    ctx.fillStyle = theme.ink;
    ctx.font = "600 40px Caveat, cursive";
    ctx.fillText(`Para ${state.to}`, width / 2, cursorY);
    cursorY += 58;
  }

  let messageSize = 36;
  let messageFont = `500 ${messageSize}px Caveat, cursive`;
  let lines = reflectionLines(state.message, 820, messageFont);
  const textBottom = 1008;
  while (
    messageSize > 28 &&
    cursorY + lines.length * (messageSize + 10) > textBottom
  ) {
    messageSize -= 1;
    messageFont = `500 ${messageSize}px Caveat, cursive`;
    lines = reflectionLines(state.message, 820, messageFont);
  }

  ctx.fillStyle = theme.ink;
  ctx.font = messageFont;
  const lineHeight = messageSize + 10;
  lines.forEach((line) => {
    if (line) ctx.fillText(line, width / 2, cursorY);
    cursorY += line ? lineHeight : lineHeight * 0.6;
  });

  const closingY = Math.min(Math.max(cursorY + 78, 1040), state.from ? 1110 : 1148);
  drawHeart(width / 2, closingY - 62, 14, theme.star);

  let closingSize = 46;
  ctx.font = `${closingSize}px 'Great Vibes', cursive`;
  while (closingSize > 32 && ctx.measureText(state.closing).width > 820) {
    closingSize -= 2;
    ctx.font = `${closingSize}px 'Great Vibes', cursive`;
  }
  ctx.fillStyle = goldFill(theme, closingY - closingSize, closingSize);
  ctx.fillText(state.closing, width / 2, closingY);

  if (state.from) {
    ctx.fillStyle = theme.muted;
    ctx.font = "46px 'Great Vibes', cursive";
    ctx.fillText(`Con cariño, ${state.from}`, width / 2, 1192);
  }

  ctx.fillStyle = theme.muted;
  ctx.font = "600 32px Caveat, cursive";
  ctx.fillText("Salud, alegría y prosperidad", width / 2, 1244);
}

function render() {
  drawCard(currentState());
}

async function readyFonts() {
  if (!document.fonts) return;
  await Promise.all([
    document.fonts.load("78px 'Great Vibes'"),
    document.fonts.load("64px 'Great Vibes'"),
    document.fonts.load("46px 'Great Vibes'"),
    document.fonts.load("500 36px Caveat"),
    document.fonts.load("600 40px Caveat"),
    document.fonts.load("600 36px Caveat"),
    document.fonts.load("600 32px Caveat"),
    document.fonts.load("700 132px Cinzel"),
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
    if (preset.to !== undefined) document.getElementById("to").value = preset.to;
    document.getElementById("message").value = preset.message;
    document.getElementById("closing").value = preset.closing;
    render();
    setStatus("Reflexión actualizada.");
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
