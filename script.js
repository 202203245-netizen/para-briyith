
(() => {
  // =========================================
  // ELEMENTOS
  // =========================================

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
  const answerMessage = document.getElementById("answerMessage");

  const backgroundMusic = document.getElementById("backgroundMusic");
  const compliment = document.getElementById("compliment");

  const compliments = [
    "Hermosa ✨",
    "Mi cielo",
    "Preciosa",
    "Única ❤️",
    "Mi estrella",
    "Dulce sonrisa",
    "Mi alegría",
    "Mi universo",
    "Encantadora",
    "Mi princesa",
    "Bella alma",
    "Mi tesoro",
    "Luz bonita",
    "Mi fortuna",
    "Perfecta tú"
  ];

  let lastComplimentTime = 0;
  let lastComplimentIndex = -1;
  let complimentTimer = null;

  let width = 0;
  let height = 0;
  let dpr = 1;

  let galaxyParticles = [];
  let heartParticles = [];
  let stars = [];

  let scene = "intro";
  let lastFrame = 0;

  const FRAME_INTERVAL = 1000 / 50;

  const random = (min, max) =>
    Math.random() * (max - min) + min;

  // =========================================
  // FORMA DEL CORAZÓN
  // =========================================

  function heartPoint(t) {
    const x = 16 * Math.pow(Math.sin(t), 3);

    const y = -(
      13 * Math.cos(t)
      - 5 * Math.cos(2 * t)
      - 2 * Math.cos(3 * t)
      - Math.cos(4 * t)
    );

    return { x, y };
  }

  // =========================================
  // PARTÍCULAS DE LA GALAXIA
  // =========================================

  function createGalaxy() {
    galaxyParticles = [];

    const count = Math.min(
      1100,
      Math.max(650, Math.floor(width * height / 850))
    );

    for (let i = 0; i < count; i++) {
      const arm = Math.floor(random(0, 4));
      const radius = Math.sqrt(Math.random()) * 0.48;

      const angle =
        arm * (Math.PI * 2 / 4) +
        radius * 9.5 +
        random(-0.20, 0.20);

      galaxyParticles.push({
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius * 0.58,
        size: random(0.6, 1.5),
        alpha: random(0.35, 0.95),
        hue: random(315, 350),
        phase: random(0, Math.PI * 2)
      });
    }
  }

  // =========================================
  // PARTÍCULAS DEL CORAZÓN
  // =========================================

  function createHeart() {
    heartParticles = [];

    const count = 650;
    const scale = Math.min(width, height) * 0.012;

    for (let i = 0; i < count; i++) {
      const point = heartPoint(random(0, Math.PI * 2));
      const fill = Math.sqrt(Math.random());

      heartParticles.push({
        x: random(0, width),
        y: random(0, height),
        targetX: width / 2 + point.x * scale * fill,
        targetY: height / 2 + point.y * scale * fill,
        size: random(0.7, 1.6),
        alpha: random(0.5, 1),
        phase: random(0, Math.PI * 2)
      });
    }
  }

  // =========================================
  // ESTRELLAS
  // =========================================

  function createStars() {
    stars = [];

    const count = Math.min(
      220,
      Math.floor(width * height / 4000)
    );

    for (let i = 0; i < count; i++) {
      stars.push({
        x: random(0, width),
        y: random(0, height),
        size: random(0.4, 1.3),
        alpha: random(0.25, 0.85),
        phase: random(0, Math.PI * 2)
      });
    }
  }

  // =========================================
  // AJUSTAR TAMAÑO DE PANTALLA
  // =========================================

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    createGalaxy();
    createHeart();
    createStars();
  }

  // =========================================
  // FONDO Y ESTRELLAS
  // =========================================

  function drawBackground(time) {
    ctx.fillStyle = "#04010a";
    ctx.fillRect(0, 0, width, height);

    for (const star of stars) {
      const twinkle =
        0.55 + 0.45 * Math.sin(time * 0.001 + star.phase);

      ctx.globalAlpha = star.alpha * twinkle;
      ctx.fillStyle = "#fbdcf0";

      ctx.fillRect(
        star.x,
        star.y,
        star.size,
        star.size
      );
    }

    ctx.globalAlpha = 1;
  }

  // =========================================
  // RESPLANDOR CENTRAL
  // =========================================

  function drawCore(time) {
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.20;

    const pulse =
      1 + Math.sin(time * 0.002) * 0.045;

    const gradient = ctx.createRadialGradient(
      cx, cy, 0,
      cx, cy, radius * pulse
    );

    gradient.addColorStop(0, "rgba(255, 170, 225, 0.24)");
    gradient.addColorStop(0.35, "rgba(255, 70, 175, 0.13)");
    gradient.addColorStop(1, "rgba(100, 20, 130, 0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // =========================================
  // GALAXIA ESPIRAL
  // =========================================

  function drawGalaxy(time) {
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.48;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, 0.58);
    ctx.rotate(time * 0.000035);
    ctx.globalCompositeOperation = "lighter";

    for (const p of galaxyParticles) {
      const twinkle =
        0.65 + 0.35 * Math.sin(time * 0.0015 + p.phase);

      ctx.globalAlpha = p.alpha * twinkle;
      ctx.fillStyle = `hsl(${p.hue}, 100%, 73%)`;

      ctx.fillRect(
        p.x * radius,
        p.y * radius / 0.58,
        p.size,
        p.size
      );
    }

    ctx.restore();

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    // Brazos luminosos de la galaxia
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, 0.58);
    ctx.rotate(time * 0.000035);

    ctx.strokeStyle = "rgba(255, 105, 194, 0.09)";
    ctx.lineWidth = 5;

    for (let arm = 0; arm < 4; arm++) {
      ctx.beginPath();

      for (let step = 0; step <= 90; step++) {
        const r = step / 90 * radius * 0.95;
        const angle = arm * Math.PI / 2 + (r / radius) * 9.5;

        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;

        if (step === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      ctx.stroke();
    }

    ctx.restore();
  }

  // =========================================
  // CORAZÓN DE PARTÍCULAS
  // =========================================

  function drawHeart(time) {
    if (scene === "intro") return;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (const p of heartParticles) {
      p.x += (p.targetX - p.x) * 0.055;
      p.y += (p.targetY - p.y) * 0.055;

      const pulse =
        0.8 + 0.2 * Math.sin(time * 0.002 + p.phase);

      ctx.globalAlpha = p.alpha * pulse;
      ctx.fillStyle = "#ff8ac8";

      ctx.fillRect(p.x, p.y, p.size, p.size);
    }

    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  // =========================================
  // LUCES EN MOVIMIENTO
  // =========================================

  function drawLightStreaks(time) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (let i = 0; i < 2; i++) {
      const cycle = (time * 0.00010 + i * 0.5) % 1;
      const x = cycle * width;
      const y = height * (0.25 + i * 0.42);
      const length = width * 0.12;

      const gradient = ctx.createLinearGradient(
        x - length, y + 15,
        x, y
      );

      gradient.addColorStop(0, "rgba(255, 80, 180, 0)");
      gradient.addColorStop(1, "rgba(255, 190, 230, 0.5)");

      ctx.beginPath();
      ctx.moveTo(x - length, y + 15);
      ctx.lineTo(x, y);

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.restore();
  }

  // =========================================
  // HALAGOS AL ACERCAR EL CURSOR
  // =========================================

  function showCompliment(x, y) {
    const now = performance.now();

    if (scene !== "universe") return;
    if (now - lastComplimentTime < 850) return;

    // Comprobamos la cercanía a las partículas del corazón.
    let nearParticle = false;

    for (let i = 0; i < heartParticles.length; i += 4) {
      const p = heartParticles[i];
      const dx = p.x - x;
      const dy = p.y - y;

      if (dx * dx + dy * dy < 28 * 28) {
        nearParticle = true;
        break;
      }
    }

    if (!nearParticle) return;

    let index = Math.floor(Math.random() * compliments.length);

    // Evita repetir inmediatamente el mismo halago.
    if (compliments.length > 1 && index === lastComplimentIndex) {
      index = (index + 1) % compliments.length;
    }

    lastComplimentIndex = index;
    lastComplimentTime = now;

    compliment.textContent = compliments[index];
    compliment.style.left = `${x}px`;
    compliment.style.top = `${y}px`;
    compliment.classList.add("visible");

    clearTimeout(complimentTimer);

    complimentTimer = setTimeout(() => {
      compliment.classList.remove("visible");
    }, 1300);
  }

  // Solo se activa con ratón o lápiz, no con el dedo.
window.addEventListener("pointermove", (event) => {
  showCompliment(event.clientX, event.clientY);
});

// Celular: aparecen al tocar la pantalla.
window.addEventListener("pointerdown", (event) => {
  showCompliment(event.clientX, event.clientY);
});

// Celular: también aparecen al deslizar el dedo.
window.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch") {
    showCompliment(event.clientX, event.clientY);
  }
});

  // =========================================
  // ANIMACIÓN PRINCIPAL
  // =========================================

  function animate(time) {
    requestAnimationFrame(animate);

    if (time - lastFrame < FRAME_INTERVAL) return;
    lastFrame = time;

    drawBackground(time);
    drawCore(time);
    drawGalaxy(time);
    drawHeart(time);
    drawLightStreaks(time);
  }

  // =========================================
  // CAMBIO DE PANTALLAS
  // =========================================

  function showScreen(target) {
    [intro, universeScreen, letterScreen, finalScreen].forEach(screen => {
      screen.classList.add("hidden");
    });

    target.classList.remove("hidden");
  }

  // =========================================
  // BOTÓN DE INICIO Y MÚSICA
  // =========================================

  startBtn.addEventListener("click", async () => {
    scene = "universe";
    showScreen(universeScreen);

    backgroundMusic.volume = 0.35;

    try {
      await backgroundMusic.play();
    } catch (error) {
      console.log("No se pudo iniciar la música:", error);
    }
  });

  // =========================================
  // ABRIR LA CARTA
  // =========================================

  heartButton.addEventListener("click", () => {
    scene = "letter";
    compliment.classList.remove("visible");
    showScreen(letterScreen);
  });

  // =========================================
  // PANTALLA FINAL
  // =========================================

  continueBtn.addEventListener("click", () => {
    scene = "final";
    showScreen(finalScreen);
  });

  yesBtn.addEventListener("click", () => {
    answerMessage.textContent =
      "Entonces que esta historia siga brillando. ❤️";
  });

  // =========================================
  // VOLVER A LA GALAXIA
  // =========================================

  againBtn.addEventListener("click", () => {
    scene = "universe";
    answerMessage.textContent = "";
    showScreen(universeScreen);
  });

  // =========================================
  // INICIO DEL UNIVERSO
  // =========================================

  window.addEventListener("resize", resizeCanvas);

  resizeCanvas();
  requestAnimationFrame(animate);
})();
