
const canvas = document.getElementById("universe");
const ctx = canvas.getContext("2d", {
  alpha: false,
  desynchronized: true
});

const intro = document.getElementById("intro");
const universeScreen = document.getElementById("universeScreen");
const letterScreen = document.getElementById("letterScreen");
const finalScreen = document.getElementById("finalScreen");

const startBtn = document.getElementById("startBtn");
const heartButton = document.getElementById("heartButton");
const continueBtn = document.getElementById("continueBtn");
const yesBtn = document.getElementById("yesBtn");
const againBtn = document.getElementById("againBtn");

const backgroundMusic = document.getElementById("backgroundMusic");
const complimentBox = document.getElementById("compliment");
const answerMessage = document.getElementById("answerMessage");

// =====================================
// CONFIGURACIÓN DE RENDIMIENTO
// =====================================

const isMobile = window.matchMedia("(max-width: 700px)").matches;

const FPS = isMobile ? 24 : 40;
const FRAME_INTERVAL = 1000 / FPS;

const GALAXY_COUNT = isMobile ? 190 : 390;
const HEART_COUNT = isMobile ? 170 : 330;
const STAR_COUNT = isMobile ? 45 : 100;

let width = 0;
let height = 0;
let dpr = 1;

let galaxyParticles = [];
let heartParticles = [];

let backgroundLayer;
let galaxyLayer;

let backgroundCtx;
let galaxyCtx;

let scene = "intro";
let lastFrame = 0;
let animationId = null;

let heartRotationY = -0.25;
let heartRotationX = 0.08;

let draggingHeart = false;
let movedHeart = false;
let ignoreNextHeartClick = false;

let previousPointerX = 0;
let previousPointerY = 0;

let complimentInterval = null;

// =====================================
// HALAGOS
// =====================================

const compliments = [
  "Mi amor ❤️",
  "Mi hermosa",
  "Eres mi estrella",
  "Qué bonita eres",
  "Mi lugar favorito",
  "Me encantas",
  "Eres especial",
  "Mi niña preciosa",
  "Mi alegría",
  "Brillas más que las estrellas",
  "Mi casualidad favorita",
  "Eres única",
  "Mi pensamiento bonito",
  "Mi persona favorita",
  "Qué suerte coincidir contigo",
  "Mi cielo",
  "Te llevo en mi corazón",
  "Mi bonita Brigith",
  "Eres magia",
  "Siempre tú ✨"
];

const complimentPositions = [
  { x: 24, y: 35 },
  { x: 66, y: 35 },
  { x: 23, y: 62 },
  { x: 67, y: 62 },
  { x: 40, y: 25 },
  { x: 57, y: 72 },
  { x: 29, y: 49 },
  { x: 70, y: 49 }
];

function random(min, max) {
  return Math.random() * (max - min) + min;
}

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

  drawStaticBackground();
  createGalaxy();
  createHeart();
  drawStaticGalaxy();
}

// =====================================
// FONDO ESTÁTICO
// =====================================

function drawStaticBackground() {
  const gradient = backgroundCtx.createRadialGradient(
    width / 2,
    height / 2,
    0,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.8
  );

  gradient.addColorStop(0, "#16091e");
  gradient.addColorStop(0.55, "#090411");
  gradient.addColorStop(1, "#030108");

  backgroundCtx.fillStyle = gradient;
  backgroundCtx.fillRect(0, 0, width, height);

  // Estrellas dibujadas una sola vez
  for (let i = 0; i < STAR_COUNT; i++) {
    const x = random(0, width);
    const y = random(0, height);
    const size = random(0.5, 1.4);

    backgroundCtx.globalAlpha = random(0.3, 0.85);
    backgroundCtx.fillStyle = "#ffe5f4";
    backgroundCtx.fillRect(x, y, size, size);
  }

  backgroundCtx.globalAlpha = 1;
}

// =====================================
// GALAXIA ESPIRAL
// =====================================

function createGalaxy() {
  galaxyParticles = [];

  const maxRadius = Math.min(width, height) * 0.43;

  for (let i = 0; i < GALAXY_COUNT; i++) {
    const arm = Math.floor(random(0, 3));
    const radius = Math.pow(Math.random(), 0.72) * maxRadius;

    const angle =
      arm * (Math.PI * 2 / 3) +
      radius * 0.018 +
      random(-0.16, 0.16);

    galaxyParticles.push({
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius * 0.68,
      size: random(0.7, 1.6),
      alpha: random(0.4, 0.95),
      color: Math.random() > 0.45 ? "#ff83c4" : "#b18cff"
    });
  }
}

function drawStaticGalaxy() {
  const cx = width / 2;
  const cy = height / 2;

  galaxyCtx.clearRect(0, 0, width, height);
  galaxyCtx.save();
  galaxyCtx.translate(cx, cy);

  // Brillo central
  const glow = galaxyCtx.createRadialGradient(
    0, 0, 0,
    0, 0, Math.min(width, height) * 0.43
  );

  glow.addColorStop(0, "rgba(255, 105, 195, 0.24)");
  glow.addColorStop(0.25, "rgba(206, 100, 230, 0.13)");
  glow.addColorStop(0.65, "rgba(125, 75, 190, 0.05)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");

  galaxyCtx.fillStyle = glow;
  galaxyCtx.beginPath();
  galaxyCtx.arc(0, 0, Math.min(width, height) * 0.43, 0, Math.PI * 2);
  galaxyCtx.fill();

  galaxyCtx.globalCompositeOperation = "lighter";

  // Tres brazos espirales
  for (const p of galaxyParticles) {
    galaxyCtx.globalAlpha = p.alpha;
    galaxyCtx.fillStyle = p.color;
    galaxyCtx.fillRect(p.x, p.y, p.size, p.size);
  }

  galaxyCtx.restore();
  galaxyCtx.globalAlpha = 1;
  galaxyCtx.globalCompositeOperation = "source-over";
}

function drawGalaxy(time) {
  ctx.save();

  const cx = width / 2;
  const cy = height / 2;

  // Rotación muy ligera de toda la galaxia
  const rotation = time * 0.000012;

  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.drawImage(galaxyLayer, -cx, -cy, width, height);

  ctx.restore();
}

// =====================================
// CORAZÓN 3D
// =====================================

function heartPoint(t) {
  return {
    x: 16 * Math.pow(Math.sin(t), 3),
    y: -(13 * Math.cos(t)
      - 5 * Math.cos(2 * t)
      - 2 * Math.cos(3 * t)
      - Math.cos(4 * t))
  };
}

function createHeart() {
  heartParticles = [];

  const scale = Math.min(width, height) * 0.014;

  for (let i = 0; i < HEART_COUNT; i++) {
    const point = heartPoint(random(0, Math.PI * 2));
    const fill = Math.sqrt(Math.random());

    const x = point.x * scale * fill;
    const y = point.y * scale * fill;

    const depth = scale * 5.5 * Math.sqrt(1 - fill * fill);

    heartParticles.push({
      x,
      y,
      z: random(-depth, depth),
      size: random(0.9, 1.6),
      alpha: random(0.65, 1)
    });
  }
}

function drawHeart() {
  if (scene !== "universe") return;

  const cx = width / 2;
  const cy = height * 0.51;

  const cosY = Math.cos(heartRotationY);
  const sinY = Math.sin(heartRotationY);

  const cosX = Math.cos(heartRotationX);
  const sinX = Math.sin(heartRotationX);

  const camera = Math.min(width, height) * 2.2;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  for (const p of heartParticles) {
    const x1 = p.x * cosY + p.z * sinY;
    const z1 = -p.x * sinY + p.z * cosY;

    const y2 = p.y * cosX - z1 * sinX;
    const z2 = p.y * sinX + z1 * cosX;

    const perspective = camera / (camera - z2);

    const screenX = cx + x1 * perspective;
    const screenY = cy + y2 * perspective;

    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = "#ff8ac8";

    const size = Math.max(0.7, p.size * perspective);

    ctx.fillRect(screenX, screenY, size, size);
  }

  ctx.restore();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}

// =====================================
// ANIMACIÓN PRINCIPAL
// =====================================

function animate(time) {
  animationId = requestAnimationFrame(animate);

  if (document.hidden) return;

  if (time - lastFrame < FRAME_INTERVAL) return;

  lastFrame = time;

  // Reutilizar las capas ya dibujadas
  ctx.drawImage(backgroundLayer, 0, 0, width, height);

  drawGalaxy(time);
  drawHeart();
}

// =====================================
// CAMBIAR PANTALLAS
// =====================================

function showScreen(screen) {
  document.querySelectorAll(".screen").forEach(element => {
    element.classList.remove("active");
  });

  screen.classList.add("active");
}

// =====================================
// HALAGOS AUTOMÁTICOS
// =====================================

function showAutomaticCompliments() {
  if (complimentInterval) {
    clearInterval(complimentInterval);
  }

  const words = [...compliments];

  for (let i = words.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [words[i], words[j]] = [words[j], words[i]];
  }

  let index = 0;

  function showBatch() {
    if (scene !== "universe") return;

    complimentBox.replaceChildren();

    for (let i = 0; i < 4; i++) {
      const element = document.createElement("span");

      const word = words[index % words.length];

      const position = complimentPositions[
        Math.floor(Math.random() * complimentPositions.length)
      ];

      element.className = "compliment-item";
      element.textContent = word;
      element.style.left = position.x + "%";
      element.style.top = position.y + "%";

      complimentBox.appendChild(element);
      index++;
    }
  }

  showBatch();

  complimentInterval = setInterval(() => {
    if (scene !== "universe") {
      clearInterval(complimentInterval);
      complimentInterval = null;
      complimentBox.replaceChildren();
      return;
    }

    showBatch();
  }, 2000);
}

function stopCompliments() {
  if (complimentInterval) {
    clearInterval(complimentInterval);
    complimentInterval = null;
  }

  complimentBox.replaceChildren();
}

// =====================================
// INICIAR EXPERIENCIA Y MÚSICA
// =====================================

startBtn.addEventListener("click", async () => {
  scene = "universe";

  showScreen(universeScreen);
  showAutomaticCompliments();

  backgroundMusic.volume = 0.35;

  try {
    await backgroundMusic.play();
  } catch (error) {
    console.log("No se pudo iniciar la música:", error);
  }
});

// =====================================
// GIRAR CORAZÓN CON EL DEDO O MOUSE
// =====================================

heartButton.addEventListener("pointerdown", (event) => {
  draggingHeart = true;
  movedHeart = false;

  previousPointerX = event.clientX;
  previousPointerY = event.clientY;

  heartButton.setPointerCapture(event.pointerId);
});

heartButton.addEventListener("pointermove", (event) => {
  if (!draggingHeart) return;

  const deltaX = event.clientX - previousPointerX;
  const deltaY = event.clientY - previousPointerY;

  if (Math.abs(deltaX) + Math.abs(deltaY) > 3) {
    movedHeart = true;
  }

  heartRotationY += deltaX * 0.009;
  heartRotationX += deltaY * 0.009;

  heartRotationX = Math.max(-1.3, Math.min(1.3, heartRotationX));

  previousPointerX = event.clientX;
  previousPointerY = event.clientY;
});

function finishHeartDrag() {
  draggingHeart = false;

  if (movedHeart) {
    ignoreNextHeartClick = true;
  }
}

heartButton.addEventListener("pointerup", finishHeartDrag);
heartButton.addEventListener("pointercancel", finishHeartDrag);

// =====================================
// ABRIR CARTA
// =====================================

heartButton.addEventListener("click", () => {
  if (ignoreNextHeartClick) {
    ignoreNextHeartClick = false;
    return;
  }

  if (scene !== "universe") return;

  scene = "letter";
  stopCompliments();
  showScreen(letterScreen);
});

// =====================================
// PANTALLA FINAL
// =====================================

continueBtn.addEventListener("click", () => {
  scene = "final";
  showScreen(finalScreen);
});

yesBtn.addEventListener("click", () => {
  answerMessage.textContent =
    "Entonces que nuestra historia siga brillando. ❤️";
});

againBtn.addEventListener("click", () => {
  scene = "universe";

  showScreen(universeScreen);
  showAutomaticCompliments();
});

// =====================================
// REDIMENSIONAR
// =====================================

function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;

  // Resolución reducida en móviles
  dpr = isMobile
    ? Math.min(window.devicePixelRatio || 1, 1)
    : Math.min(window.devicePixelRatio || 1, 1.2);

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
// INICIO
// =====================================

resizeCanvas();
requestAnimationFrame(animate);
