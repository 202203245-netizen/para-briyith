
(() => {
  // =========================================
  // ELEMENTOS Y VARIABLES
  // =========================================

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
  const answerMessage = document.getElementById("answerMessage");

  let width = 0;
  let height = 0;
  let dpr = 1;

  let galaxyParticles = [];
  let heartParticles = [];
  let stars = [];

  let scene = "intro";
  let animationFrame = null;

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
  // CREAR LA GALAXIA ESPIRAL
  // =========================================

  function createGalaxy() {
    galaxyParticles = [];

    const count = Math.min(
      2300,
      Math.max(1500, Math.floor(width * height / 300))
    );

    for (let i = 0; i < count; i++) {
      const arm = Math.floor(random(0, 4));

      // Distribución de partículas desde el centro
      // hasta los extremos de la galaxia.
      const radius = Math.sqrt(Math.random()) * 0.48;

      // Cada brazo tiene una curva espiral.
      const armAngle =
        arm * (Math.PI * 2 / 4) +
        radius * 9.5 +
        random(-0.24, 0.24);

      galaxyParticles.push({
        radius,
        angle: armAngle,

        spread: random(-0.035, 0.035),

        size: random(0.5, 1.8),
        alpha: random(0.25, 0.9),

        hue: random(315, 350),

        phase: random(0, Math.PI * 2),
        speed: random(0.5, 1.5)
      });
    }
  }

  // =========================================
  // CREAR EL CORAZÓN DE PARTÍCULAS
  // =========================================

  function createHeart() {
    heartParticles = [];

    const count = 1250;
    const scale = Math.min(width, height) * 0.012;

    for (let i = 0; i < count; i++) {
      const point = heartPoint(random(0, Math.PI * 2));

      // Distribución interior para rellenar el corazón.
      const fill = Math.sqrt(Math.random());

      const targetX =
        width / 2 + point.x * scale * fill;

      const targetY =
        height / 2 + point.y * scale * fill;

      heartParticles.push({
        x: random(0, width),
        y: random(0, height),

        targetX,
        targetY,

        size: random(0.6, 1.9),
        alpha: random(0.45, 1),

        phase: random(0, Math.PI * 2),
        speed: random(0.5, 1.5)
      });
    }
  }

  // =========================================
  // ESTRELLAS DEL ESPACIO
  // =========================================

  function createStars() {
    stars = [];

    const count = Math.min(
      500,
      Math.floor(width * height / 1800)
    );

    for (let i = 0; i < count; i++) {
      stars.push({
        x: random(0, width),
        y: random(0, height),

        size: random(0.3, 1.5),
        alpha: random(0.2, 0.9),

        phase: random(0, Math.PI * 2),
        speed: random(0.5, 2)
      });
    }
  }

  // =========================================
  // AJUSTAR TAMAÑO DE PANTALLA
  // =========================================

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);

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
  // FONDO OSCURO Y ESTRELLAS
  // =========================================

  function drawBackground(time) {
    ctx.fillStyle = "rgba(3, 1, 9, 0.34)";
    ctx.fillRect(0, 0, width, height);

    for (const star of stars) {
      const twinkle =
        0.45 +
        0.55 * Math.sin(time * 0.001 * star.speed + star.phase);

      ctx.beginPath();

      ctx.fillStyle =
        `rgba(255, 220, 245, ${star.alpha * twinkle})`;

      ctx.arc(
        star.x,
        star.y,
        star.size,
        0,
        Math.PI * 2
      );

      ctx.fill();
    }

    // Resplandor general de la galaxia.
    const glow = ctx.createRadialGradient(
      width / 2,
      height / 2,
      0,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.7
    );

    glow.addColorStop(0, "rgba(139, 24, 111, 0.22)");
    glow.addColorStop(0.4, "rgba(91, 20, 108, 0.10)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  }

  // =========================================
  // DIBUJAR EL NÚCLEO LUMINOSO
  // =========================================

  function drawGalaxyCore(time) {
    const cx = width / 2;
    const cy = height / 2;

    const radius = Math.min(width, height) * 0.19;

    const pulse = 1 + Math.sin(time * 0.002) * 0.06;

    const core = ctx.createRadialGradient(
      cx,
      cy,
      1,
      cx,
      cy,
      radius * pulse
    );

    core.addColorStop(0, "rgba(255, 205, 239, 0.42)");
    core.addColorStop(0.2, "rgba(255, 83, 180, 0.23)");
    core.addColorStop(0.6, "rgba(178, 39, 164, 0.10)");
    core.addColorStop(1, "rgba(100, 20, 130, 0)");

    ctx.fillStyle = core;

    ctx.beginPath();
    ctx.arc(cx, cy, radius * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // =========================================
  // DIBUJAR LOS BRAZOS ESPIRALES
  // =========================================

  function drawGalaxyArms(time) {
    const cx = width / 2;
    const cy = height / 2;

    const radiusX = Math.min(width, height) * 0.48;
    const radiusY = radiusX * 0.58;

    const rotation = time * 0.000055;

    const visibility = scene === "intro" ? 0.58 : 1;

    ctx.save();

    ctx.translate(cx, cy);
    ctx.scale(1, radiusY / radiusX);

    ctx.globalCompositeOperation = "lighter";

    // Polvo y partículas de los cuatro brazos.
    for (const p of galaxyParticles) {
      const angle =
        p.angle +
        rotation * p.speed;

      const radius =
        p.radius +
        p.spread * Math.sin(time * 0.001 + p.phase);

      const x = Math.cos(angle) * radius * radiusX;
      const y = Math.sin(angle) * radius * radiusX;

      const twinkle =
        0.55 +
        0.45 * Math.sin(time * 0.002 + p.phase);

      const alpha = p.alpha * twinkle * visibility;

      ctx.beginPath();

      ctx.fillStyle =
        `hsla(${p.hue}, 100%, 72%, ${alpha})`;

      ctx.shadowColor = "#ff42ad";
      ctx.shadowBlur = 7;

      ctx.arc(
        x,
        y,
        p.size,
        0,
        Math.PI * 2
      );

      ctx.fill();
    }

    // Líneas de luz suaves que definen la espiral.
    for (let arm = 0; arm < 4; arm++) {
      ctx.beginPath();

      for (let step = 0; step <= 150; step++) {
        const r = step / 150 * radiusX * 0.95;

        const angle =
          arm * Math.PI / 2 +
          (r / radiusX) * 9.5 +
          rotation * 0.8;

        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;

        if (step === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      ctx.strokeStyle = `rgba(255, 105, 194, ${0.055 * visibility})`;
      ctx.lineWidth = 8;
      ctx.shadowColor = "#ff3fa9";
      ctx.shadowBlur = 18;
      ctx.stroke();
    }

    ctx.restore();
  }

  // =========================================
  // LUCES QUE CRUZAN LA GALAXIA
  // =========================================

  function drawLightStreaks(time) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (let i = 0; i < 5; i++) {
      const cycle = (time * 0.00012 + i * 0.23) % 1;

      const x = cycle * width;
      const y = height * (0.15 + i * 0.16);

      const length = width * 0.13;

      const gradient = ctx.createLinearGradient(
        x - length,
        y + 25,
        x,
        y
      );

      gradient.addColorStop(0, "rgba(255, 80, 180, 0)");
      gradient.addColorStop(0.8, "rgba(255, 145, 216, 0.25)");
      gradient.addColorStop(1, "rgba(255, 235, 250, 0.8)");

      ctx.beginPath();
      ctx.moveTo(x - length, y + 25);
      ctx.lineTo(x, y);

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.3;
      ctx.shadowColor = "#ff65b8";
      ctx.shadowBlur = 12;

      ctx.stroke();
    }

    ctx.restore();
  }

  // =========================================
  // FORMAR EL CORAZÓN CON PARTÍCULAS
  // =========================================

  function drawHeart(time) {
    const visibility = scene === "intro" ? 0.12 : 1;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (const p of heartParticles) {
      const pulse =
        Math.sin(time * 0.002 + p.phase) * 1.4;

      p.x += (p.targetX - p.x) * 0.045;
      p.y += (p.targetY - p.y) * 0.045;

      ctx.beginPath();

      ctx.fillStyle =
        `rgba(255, ${115 + pulse * 5}, 190, ${p.alpha * visibility})`;

      ctx.shadowColor = "#ff43ac";
      ctx.shadowBlur = 12;

      ctx.arc(
        p.x,
        p.y,
        p.size,
        0,
        Math.PI * 2
      );

      ctx.fill();
    }

    ctx.restore();
  }

  // =========================================
  // ANIMACIÓN PRINCIPAL
  // =========================================

  function animate(time = 0) {
    ctx.clearRect(0, 0, width, height);

    drawBackground(time);
    drawGalaxyCore(time);
    drawGalaxyArms(time);
    drawLightStreaks(time);
    drawHeart(time);

    animationFrame = requestAnimationFrame(animate);
  }

  // =========================================
  // CAMBIO DE PANTALLAS
  // =========================================

  function showScreen(target) {
    const screens = [
      intro,
      universeScreen,
      letterScreen,
      finalScreen
    ];

    screens.forEach(screen => {
      screen.classList.add("hidden");
    });

    target.classList.remove("hidden");
  }

  // =========================================
  // BOTÓN PARA ENTRAR
  // =========================================

  startBtn.addEventListener("click", () => {
    scene = "universe";
    showScreen(universeScreen);
  });

  // =========================================
  // ABRIR LA CARTA
  // =========================================

  heartButton.addEventListener("click", () => {
    scene = "letter";
    showScreen(letterScreen);
  });

  // =========================================
  // PREGUNTA FINAL
  // =========================================

  continueBtn.addEventListener("click", () => {
    scene = "final";
    showScreen(finalScreen);
  });

  // =========================================
  // RESPUESTA
  // =========================================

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
  // INICIAR
  // =========================================

  window.addEventListener("resize", resizeCanvas);

  resizeCanvas();

  cancelAnimationFrame(animationFrame);
  animate();

})();
