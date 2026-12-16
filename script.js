
const canvas = document.getElementById("universe");
const ctx = canvas.getContext("2d", {
  alpha: false,
  desynchronized: true
});

const music = document.getElementById("backgroundMusic");

// =====================================
// RENDIMIENTO
// =====================================

const isMobile = window.matchMedia("(max-width: 700px)").matches;

const FPS = isMobile ? 30 : 50;
const FRAME_INTERVAL = 1000 / FPS;

const PARTICLES = isMobile ? 950 : 1900;
const STARS = isMobile ? 65 : 140;

let width = 0;
let height = 0;
let dpr = 1;

let backgroundLayer;
let galaxyLayer;

let backgroundCtx;
let galaxyCtx;

let zoom = 1;
let rotationOffset = 0;
let lastFrame = 0;

let musicStarted = false;

// =====================================
// CONTROL DE MOVIMIENTO Y ZOOM
// =====================================

const pointers = new Map();

let previousX = 0;
let previousY = 0;
let previousPinchDistance = 0;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function distance(a, b) {
  return Math.hypot(
    a.x - b.x,
    a.y - b.y
  );
}

function startMusic() {
  if (musicStarted) return;

  musicStarted = true;
  music.volume = 0.35;

  music.play().catch(() => {
    musicStarted = false;
  });
}

canvas.addEventListener("pointerdown", (event) => {
  startMusic();

  canvas.setPointerCapture(event.pointerId);

  pointers.set(event.pointerId, {
    x: event.clientX,
    y: event.clientY
  });

  if (pointers.size === 1) {
    previousX = event.clientX;
    previousY = event.clientY;
  }

  if (pointers.size === 2) {
    const values = [...pointers.values()];
    previousPinchDistance = distance(values[0], values[1]);
  }
});

canvas.addEventListener("pointermove", (event) => {
  if (!pointers.has(event.pointerId)) return;

  pointers.set(event.pointerId, {
    x: event.clientX,
    y: event.clientY
  });

  // DOS DEDOS: ZOOM
  if (pointers.size >= 2) {
    const values = [...pointers.values()];
    const newDistance = distance(values[0], values[1]);

    if (previousPinchDistance > 0) {
      zoom *= newDistance / previousPinchDistance;
      zoom = clamp(zoom, 0.65, 3.2);
    }

    previousPinchDistance = newDistance;
    return;
  }

  // UN DEDO O MOUSE: GIRAR GALAXIA
  const deltaX = event.clientX - previousX;

  rotationOffset += deltaX * 0.004;

  previousX = event.clientX;
  previousY = event.clientY;
});

function endPointer(event) {
  pointers.delete(event.pointerId);

  if (pointers.size < 2) {
    previousPinchDistance = 0;
  }

  if (pointers.size === 1) {
    const remaining = [...pointers.values()][0];
    previousX = remaining.x;
    previousY = remaining.y;
  }
}

canvas.addEventListener("pointerup", endPointer);
canvas.addEventListener("pointercancel", endPointer);

canvas.addEventListener("wheel", (event) => {
  event.preventDefault();

  startMusic();

  zoom *= event.deltaY < 0 ? 1.1 : 0.9;
  zoom = clamp(zoom, 0.65, 3.2);

}, { passive: false });

// =====================================
// CREAR CAPAS
// =====================================

function createLayers() {
  backgroundLayer = document.createElement("canvas");
  galaxyLayer = document.createElement("canvas");

  backgroundLayer.width = canvas.width;
  backgroundLayer.height = canvas.height;

  galaxyLayer.width = canvas.width;
  galaxyLayer.height = canvas.height;

  backgroundCtx = backgroundLayer.getContext("2d");
  galaxyCtx = galaxyLayer.getContext("2d");

  backgroundCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  galaxyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  drawBackground();
  drawGalaxy();
}

// =====================================
// FONDO Y ESTRELLAS
// =====================================

function drawBackground() {
  const gradient = backgroundCtx.createRadialGradient(
    width / 2,
    height / 2,
    0,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.8
  );

  gradient.addColorStop(0, "#18091f");
  gradient.addColorStop(0.5, "#090411");
  gradient.addColorStop(1, "#020107");

  backgroundCtx.fillStyle = gradient;
  backgroundCtx.fillRect(0, 0, width, height);

  for (let i = 0; i < STARS; i++) {
    backgroundCtx.globalAlpha = Math.random() * 0.7 + 0.2;
    backgroundCtx.fillStyle = "#ffe8f7";

    const x = Math.random() * width;
    const y = Math.random() * height;
    const size = Math.random() * 1.4 + 0.4;

    backgroundCtx.fillRect(x, y, size, size);
  }

  backgroundCtx.globalAlpha = 1;
}

// =====================================
// GALAXIA DE OCHO BRAZOS
// =====================================

function drawGalaxy() {
  const cx = width / 2;
  const cy = height / 2;

  const radius = Math.min(width, height) * 0.46;

  galaxyCtx.clearRect(0, 0, width, height);

  galaxyCtx.save();
  galaxyCtx.translate(cx, cy);

  // NÚCLEO LUMINOSO
  const core = galaxyCtx.createRadialGradient(
    0, 0, 0,
    0, 0, radius * 0.55
  );

  core.addColorStop(0, "rgba(255, 235, 255, 0.9)");
  core.addColorStop(0.08, "rgba(255, 135, 210, 0.55)");
  core.addColorStop(0.3, "rgba(190, 90, 230, 0.17)");
  core.addColorStop(1, "rgba(30, 5, 50, 0)");

  galaxyCtx.fillStyle = core;
  galaxyCtx.beginPath();
  galaxyCtx.arc(0, 0, radius * 0.55, 0, Math.PI * 2);
  galaxyCtx.fill();

  // OCHO BRAZOS ESPIRALES
  galaxyCtx.globalCompositeOperation = "lighter";

  for (let i = 0; i < PARTICLES; i++) {
    const arm = i % 8;

    const r = Math.pow(Math.random(), 0.72) * radius;

    const angle =
      arm * (Math.PI * 2 / 8) +
      r * 0.020 +
      (Math.random() - 0.5) * 0.25;

    const spread = 0.90 + Math.random() * 0.2;

    const x = Math.cos(angle) * r * spread;
    const y = Math.sin(angle) * r * spread * 0.70;

    const size = Math.random() * 1.5 + 0.5;

    const colors = [
      "#ff8ac8",
      "#d9a1ff",
      "#f8c4ef",
      "#a88bff"
    ];

    galaxyCtx.globalAlpha = Math.random() * 0.6 + 0.35;
    galaxyCtx.fillStyle = colors[i % colors.length];

    galaxyCtx.fillRect(x, y, size, size);
  }

  // POLVO LUMINOSO EN LOS BRAZOS
  for (let i = 0; i < 250; i++) {
    const arm = Math.floor(Math.random() * 8);
    const r = Math.random() * radius;

    const angle =
      arm * (Math.PI * 2 / 8) +
      r * 0.020 +
      (Math.random() - 0.5) * 0.18;

    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r * 0.70;

    galaxyCtx.globalAlpha = Math.random() * 0.3;
    galaxyCtx.fillStyle = "#ffd0f0";
    galaxyCtx.fillRect(x, y, 2, 2);
  }

  galaxyCtx.restore();

  galaxyCtx.globalAlpha = 1;
  galaxyCtx.globalCompositeOperation = "source-over";
}

// =====================================
// ANIMACIÓN DE TODA LA GALAXIA
// =====================================

function animate(time) {
  requestAnimationFrame(animate);

  if (document.hidden) return;

  if (time - lastFrame < FRAME_INTERVAL) return;

  lastFrame = time;

  // Fondo reutilizado
  ctx.drawImage(backgroundLayer, 0, 0, width, height);

  // Girar y acercar toda la galaxia como una sola pieza
  ctx.save();

  ctx.translate(width / 2, height / 2);

  const automaticRotation = time * 0.000025;

  ctx.rotate(automaticRotation + rotationOffset);
  ctx.scale(zoom, zoom);

  ctx.drawImage(
    galaxyLayer,
    -width / 2,
    -height / 2,
    width,
    height
  );

  ctx.restore();
}

// =====================================
// TAMAÑO Y RESOLUCIÓN
// =====================================

function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;

  dpr = isMobile
    ? Math.min(window.devicePixelRatio || 1, 1)
    : Math.min(window.devicePixelRatio || 1, 1.35);

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);

  canvas.style.width = width + "px";
  canvas.style.height = height + "px";

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  createLayers();
}

window.addEventListener("resize", resizeCanvas);

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    lastFrame = 0;
  }
});

// =====================================
// INICIAR
// =====================================

resizeCanvas();
requestAnimationFrame(animate);
