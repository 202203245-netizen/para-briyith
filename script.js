
const canvas = document.getElementById("universe");
const ctx = canvas.getContext("2d");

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
const FRAME_INTERVAL = 1000 / 45;

let heartRotationY = -0.25;
let heartRotationX = 0.08;

let draggingHeart = false;
let movedHeart = false;
let ignoreNextHeartClick = false;
let previousPointerX = 0;
let previousPointerY = 0;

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

function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = width + "px";
  canvas.style.height = height + "px";

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  createGalaxy();
  createStars();
  createHeart();
}

function createGalaxy() {
  galaxyParticles = [];

  const count = Math.min(950, Math.floor(width * height / 850));

  for (let i = 0; i < count; i++) {
    const arm = Math.floor(random(0, 3));
    const radius = Math.pow(Math.random(), 0.65) * Math.min(width, height) * 0.43;
    const angle = radius * 0.012 + arm * (Math.PI * 2 / 3) + random(-0.5, 0.5);

    galaxyParticles.push({
      x: Math.cos(angle) * radius * random(0.75, 1.15),
      y: Math.sin(angle) * radius * random(0.45, 0.85),
      size: random(0.5, 1.7),
      alpha: random(0.2, 0.85),
      phase: random(0, Math.PI * 2),
      speed: random(0.00008, 0.00025),
      color: Math.random() > 0.5 ? "#ff83c4" : "#a98cff"
    });
  }
}

function createStars() {
  stars = [];

  for (let i = 0; i < 180; i++) {
    stars.push({
      x: random(0, width),
      y: random(0, height),
      size: random(0.4, 1.6),
      alpha: random(0.2, 0.9),
      phase: random(0, Math.PI * 2)
    });
  }
}

function heartPoint(t) {
  return {
    x: 16 * Math.pow(Math.sin(t), 3),
    y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t)
      - 2 * Math.cos(3 * t) - Math.cos(4 * t))
  };
}

function createHeart() {
  heartParticles = [];

  const count = width < 600 ? 620 : 850;
  const scale = Math.min(width, height) * 0.014;

  for (let i = 0; i < count; i++) {
    const point = heartPoint(random(0, Math.PI * 2));
    const fill = Math.sqrt(Math.random());

    const x = point.x * scale * fill;
    const y = point.y * scale * fill;

    const depth = scale * 5.5 * Math.sqrt(1 - fill * fill);
    const z = random(-depth, depth);

    heartParticles.push({
      x,
      y,
      z,
      size: random(0.8, 1.8),
      alpha: random(0.55, 1),
      phase: random(0, Math.PI * 2)
    });
  }
}

function drawBackground(time) {
  const gradient = ctx.createRadialGradient(
    width / 2, height / 2, 0,
    width / 2, height / 2, Math.max(width, height) * 0.75
  );

  gradient.addColorStop(0, "#16091e");
  gradient.addColorStop(0.55, "#090411");
  gradient.addColorStop(1, "#030108");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  for (const star of stars) {
    const twinkle = 0.45 + 0.55 * Math.sin(time * 0.0015 + star.phase);
    ctx.globalAlpha = star.alpha * twinkle;
    ctx.fillStyle = "#ffe5f4";
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }

  ctx.globalAlpha = 1;
}

function drawGalaxy(time) {
  const cx = width / 2;
  const cy = height / 2;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalCompositeOperation = "lighter";

  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.min(width, height) * 0.43);
  glow.addColorStop(0, "rgba(255, 100, 190, 0.13)");
  glow.addColorStop(0.35, "rgba(160, 90, 220, 0.07)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, Math.min(width, height) * 0.43, 0, Math.PI * 2);
  ctx.fill();

  for (const p of galaxyParticles) {
    const rotation = time * p.speed;
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);

    const x = p.x * cos - p.y * sin;
    const y = p.x * sin + p.y * cos;

    const pulse = 0.7 + 0.3 * Math.sin(time * 0.001 + p.phase);

    ctx.globalAlpha = p.alpha * pulse;
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 8;
    ctx.shadowColor = p.color;
    ctx.fillRect(x, y, p.size, p.size);
  }

  ctx.restore();
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  ctx.globalCompositeOperation = "source-over";
}

function drawHeart(time) {
  if (scene !== "universe") return;

  const cx = width / 2;
  const cy = height * 0.51;

  const cosY = Math.cos(heartRotationY);
  const sinY = Math.sin(heartRotationY);
  const cosX = Math.cos(heartRotationX);
  const sinX = Math.sin(heartRotationX);

  const camera = Math.min(width, height) * 2.2;

  const projected = [];

  for (const p of heartParticles) {
    const x1 = p.x * cosY + p.z * sinY;
    const z1 = -p.x * sinY + p.z * cosY;

    const y2 = p.y * cosX - z1 * sinX;
    const z2 = p.y * sinX + z1 * cosX;

    const perspective = camera / (camera - z2);

    projected.push({
      x: cx + x1 * perspective,
      y: cy + y2 * perspective,
      z: z2,
      size: p.size * perspective,
      alpha: p.alpha,
      phase: p.phase
    });
  }

  projected.sort((a, b) => a.z - b.z);

  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  for (const p of projected) {
    const pulse = 0.85 + 0.15 * Math.sin(time * 0.002 + p.phase);
    const depthLight = 0.72 + 0.28 * ((p.z / (camera * 0.1) + 1) / 2);

    ctx.globalAlpha = p.alpha * pulse * depthLight;
    ctx.fillStyle = "#ff8ac8";
    ctx.shadowBlur = 7;
    ctx.shadowColor = "#ff4da6";
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(0.5, p.size), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  ctx.globalCompositeOperation = "source-over";
}

function animate(time) {
  requestAnimationFrame(animate);

  if (time - lastFrame < FRAME_INTERVAL) return;
  lastFrame = time;

  drawBackground(time);
  drawGalaxy(time);
  drawHeart(time);
}

function showScreen(screen) {
  document.querySelectorAll(".screen").forEach(element => {
    element.classList.remove("active");
  });

  screen.classList.add("active");
}

function showAutomaticCompliments() {
  const words = [...compliments];

  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  shuffle(words);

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

  const interval = setInterval(() => {
    if (scene !== "universe") {
      clearInterval(interval);
      complimentBox.replaceChildren();
      return;
    }

    showBatch();
  }, 2000);
}

// INICIAR EXPERIENCIA Y MÚSICA
startBtn.addEventListener("click", async () => {
  scene = "universe";
  showScreen(universeScreen);
  showAutomaticCompliments();

  backgroundMusic.volume = 0.35;

  try {
    await backgroundMusic.play();
  } catch (error) {
    console.log("El navegador no permitió iniciar la música todavía.", error);
  }
});

// GIRAR CORAZÓN CON EL DEDO O MOUSE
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

// TOCAR EL CORAZÓN ABRE LA CARTA
heartButton.addEventListener("click", () => {
  if (ignoreNextHeartClick) {
    ignoreNextHeartClick = false;
    return;
  }

  if (scene !== "universe") return;

  scene = "letter";
  complimentBox.replaceChildren();
  showScreen(letterScreen);
});

// CONTINUAR A LA PANTALLA FINAL
continueBtn.addEventListener("click", () => {
  scene = "final";
  showScreen(finalScreen);
});

// RESPUESTA FINAL
yesBtn.addEventListener("click", () => {
  answerMessage.textContent = "Entonces que nuestra historia siga brillando. ❤️";
});

// VOLVER A LA GALAXIA
againBtn.addEventListener("click", () => {
  scene = "universe";
  showScreen(universeScreen);
  showAutomaticCompliments();
});

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
requestAnimationFrame(animate);
