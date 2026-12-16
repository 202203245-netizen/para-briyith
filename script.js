
const canvas = document.getElementById("universe");
const ctx = canvas.getContext("2d", { alpha: false });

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

let width = 0;
let height = 0;
let dpr = 1;

let galaxyParticles = [];
let heartParticles = [];
let stars = [];

let scene = "intro";
let lastFrame = 0;

// Menos trabajo para el procesador
const FRAME_INTERVAL = 1000 / 30;

// Rotación del corazón
let heartRotationY = -0.25;
let heartRotationX = 0.08;

let draggingHeart = false;
let movedHeart = false;
let ignoreNextHeartClick = false;
let previousPointerX = 0;
let previousPointerY = 0;

let complimentInterval = null;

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
// CONFIGURACIÓN DEL CANVAS
// =====================================

function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;

  // Limitar resolución para mejorar rendimiento
  dpr = Math.min(window.devicePixelRatio || 1, 1.15);

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);

  canvas.style.width = width + "px";
  canvas.style.height = height + "px";

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  createGalaxy();
  createStars();
  createHeart();
}

// =====================================
// GALAXIA ESPIRAL DE TRES BRAZOS
// =====================================

function createGalaxy() {
  galaxyParticles = [];

  const mobile = width < 600;
  const count = mobile ? 330 : 520;

  const maxRadius = Math.min(width, height) * 0.43;

  for (let i = 0; i < count; i++) {
    const arm = Math.floor(random(0, 3));

    // Distribución hacia los extremos de la galaxia
    const radius = Math.pow(Math.random(), 0.72) * maxRadius;

    // Espiral definida
    const angle =
      arm * (Math.PI * 2 / 3) +
      radius * 0.018 +
      random(-0.19, 0.19);

    const spread = random(0.88, 1.12);

    galaxyParticles.push({
      x: Math.cos(angle) * radius * spread,
      y: Math.sin(angle) * radius * spread * 0.66,
      size: random(0.65, 1.65),
      alpha: random(0.35, 0.95),
      phase: random(0, Math.PI * 2),
      color: Math.random() > 0.45 ? "#ff83c4" : "#b18cff"
    });
  }
}

function createStars() {
  stars = [];

  const count = width < 600 ? 75 : 115;

  for (let i = 0; i < count; i++) {
    stars.push({
      x: random(0, width),
      y: random(0, height),
      size: random(0.5, 1.5),
      alpha: random(0.25, 0.8),
      phase: random(0, Math.PI * 2)
    });
  }
}

// =====================================
// CORAZÓN 3D OPTIMIZADO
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

  const count = width < 600 ? 300 : 460;
  const scale = Math.min(width, height) * 0.014;

  for (let i = 0; i < count; i++) {
    const point = heartPoint(random(0, Math.PI * 2));
    const fill = Math.sqrt(Math.random());

    const x = point.x * scale * fill;
    const y = point.y * scale * fill;

    const depth = scale * 5.5 * Math.sqrt(1 - fill * fill);

    heartParticles.push({
      x,
      y,
      z: random(-depth, depth),
      size: random(0.8, 1.6),
      alpha: random(0.55, 1),
      phase: random(0, Math.PI * 2)
    });
  }
}

// =====================================
// FONDO
// =====================================

function drawBackground(time) {
  const gradient = ctx.createRadialGradient(
    width / 2,
    height / 2,
    0,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.75
  );

  gradient.addColorStop(0, "#16091e");
  gradient.addColorStop(0.55, "#090411");
  gradient.addColorStop(1, "#030108");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Estrellas pequeñas
  ctx.fillStyle = "#ffe5f4";

  for (const star of stars) {
    const twinkle =
      0.55 + 0.45 * Math.sin(time * 0.001 + star.phase);

    ctx.globalAlpha = star.alpha * twinkle;

    ctx.fillRect(
      star.x,
      star.y,
      star.size,
      star.size
    );
  }

  ctx.globalAlpha = 1;
}

// =====================================
// DIBUJAR GALAXIA
// =====================================

function drawGalaxy(time) {
  const cx = width / 2;
  const cy = height / 2;

  ctx.save();
  ctx.translate(cx, cy);

  // Brillo central de la galaxia
  const glow = ctx.createRadialGradient(
    0, 0, 0,
    0, 0, Math.min(width, height) * 0.43
  );

  glow.addColorStop(0, "rgba(255, 105, 195, 0.22)");
  glow.addColorStop(0.22, "rgba(206, 100, 230, 0.12)");
  glow.addColorStop(0.6, "rgba(125, 75, 190, 0.045)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, Math.min(width, height) * 0.43, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalCompositeOperation = "lighter";

  // Rotación lenta de los brazos
  const rotation = time * 0.000035;
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);

  for (const p of galaxyParticles) {
    const x = p.x * cos - p.y * sin;
    const y = p.x * sin + p.y * cos;

    const pulse =
      0.78 + 0.22 * Math.sin(time * 0.001 + p.phase);

    ctx.globalAlpha = p.alpha * pulse;
    ctx.fillStyle = p.color;

    // Sin sombras individuales: mucho más rápido
    ctx.fillRect(x, y, p.size, p.size);
  }

  ctx.restore();

  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}

// =====================================
// DIBUJAR CORAZÓN 3D
// =====================================

function drawHeart(time) {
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

  // Brillo general del corazón
  const heartGlow = ctx.createRadialGradient(
    cx, cy, 0,
    cx, cy, Math.min(width, height) * 0.23
  );

  heartGlow.addColorStop(0, "rgba(255, 65, 155, 0.10)");
  heartGlow.addColorStop(1, "rgba(255, 65, 155, 0)");

  ctx.fillStyle = heartGlow;
  ctx.fillRect(
    cx - width * 0.25,
    cy - height * 0.25,
    width * 0.5,
    height * 0.5
  );

  // Dibujar directamente sin ordenar partículas
  for (const p of heartParticles) {
    const x1 = p.x * cosY + p.z * sinY;
    const z1 = -p.x * sinY + p.z * cosY;

    const y2 = p.y * cosX - z1 * sinX;
    const z2 = p.y * sinX + z1 * cosX;

    const perspective = camera / (camera - z2);

    const screenX = cx + x1 * perspective;
    const screenY = cy + y2 * perspective;

    const pulse =
      0.84 + 0.16 * Math.sin(time * 0.002 + p.phase);

    ctx.globalAlpha = p.alpha * pulse;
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
  requestAnimationFrame(animate);

  if (time - lastFrame < FRAME_INTERVAL) return;

  lastFrame = time;

  drawBackground(time);
  drawGalaxy(time);
  drawHeart(time);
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
      const word = words[index % words.length];

      const position = complimentPositions[
        Math.floor(Math.random() * complimentPositions.length)
      ];

      const element = document.createElement("span");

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
// GIRAR CORAZÓN CON DEDO O MOUSE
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

  heartRotationX = Math.max(
    -1.3,
    Math.min(1.3, heartRotationX)
  );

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

  if (complimentInterval) {
    clearInterval(complimentInterval);
    complimentInterval = null;
  }

  complimentBox.replaceChildren();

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
// INICIAR TODO
// =====================================

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
requestAnimationFrame(animate);
