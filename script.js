
(() => {
  // ==========================================
  // ELEMENTOS DE LA PÁGINA
  // ==========================================

  const canvas = document.getElementById('universe');
  const ctx = canvas.getContext('2d');

  const intro = document.getElementById('intro');
  const universeScreen = document.getElementById('universeScreen');
  const letterScreen = document.getElementById('letterScreen');
  const finalScreen = document.getElementById('finalScreen');

  const startBtn = document.getElementById('startBtn');
  const heartButton = document.getElementById('heartButton');
  const continueBtn = document.getElementById('continueBtn');
  const yesBtn = document.getElementById('yesBtn');
  const againBtn = document.getElementById('againBtn');
  const answerMessage = document.getElementById('answerMessage');

  // ==========================================
  // VARIABLES DE LA GALAXIA
  // ==========================================

  let width = 0;
  let height = 0;
  let dpr = 1;

  let particles = [];
  let stars = [];

  let scene = 'intro';
  let animationFrame;

  const random = (min, max) => {
    return Math.random() * (max - min) + min;
  };

  // ==========================================
  // PUNTO DE LA FORMA DEL CORAZÓN
  // ==========================================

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

  // ==========================================
  // CREAR LAS PARTÍCULAS
  // ==========================================

  function createParticles() {
    particles = [];
    stars = [];

    const count = Math.min(
      2600,
      Math.max(1200, Math.floor(width * height / 330))
    );

    const scale = Math.min(width, height) * 0.012;

    for (let i = 0; i < count; i++) {
      const angle = random(0, Math.PI * 2);
      const radius = random(
        Math.min(width, height) * 0.16,
        Math.max(width, height) * 0.75
      );

      const point = heartPoint(random(0, Math.PI * 2));
      const fill = Math.sqrt(Math.random());

      const targetX =
        width / 2 + point.x * scale * fill;

      const targetY =
        height / 2 + point.y * scale * fill;

      particles.push({
        x: random(0, width),
        y: random(0, height),

        targetX,
        targetY,

        startX: width / 2 + Math.cos(angle) * radius,
        startY: height / 2 + Math.sin(angle) * radius,

        size: random(0.55, 1.9),
        alpha: random(0.35, 0.95),
        hue: random(320, 350),

        phase: random(0, Math.PI * 2),
        speed: random(0.002, 0.009)
      });
    }

    // Estrellas pequeñas del fondo.
    const starCount = Math.min(
      420,
      Math.floor(width * height / 2200)
    );

    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: random(0, width),
        y: random(0, height),
        radius: random(0.3, 1.4),
        alpha: random(0.15, 0.8),
        phase: random(0, Math.PI * 2),
        speed: random(0.008, 0.025)
      });
    }
  }

  // ==========================================
  // AJUSTAR EL CANVAS A LA PANTALLA
  // ==========================================

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);

    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    createParticles();
  }

  // ==========================================
  // DIBUJAR EL FONDO GALÁCTICO
  // ==========================================

  function drawBackground(time) {
    ctx.fillStyle = 'rgba(4, 1, 10, 0.25)';
    ctx.fillRect(0, 0, width, height);

    // Estrellas parpadeantes.
    for (const star of stars) {
      const twinkle =
        star.alpha *
        (0.55 + 0.45 * Math.sin(time * star.speed + star.phase));

      ctx.beginPath();

      ctx.fillStyle = `rgba(255, 210, 238, ${twinkle})`;

      ctx.arc(
        star.x,
        star.y,
        star.radius,
        0,
        Math.PI * 2
      );

      ctx.fill();
    }

    // Luz suave en el centro.
    const glow = ctx.createRadialGradient(
      width / 2,
      height / 2,
      0,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.55
    );

    glow.addColorStop(0, 'rgba(110, 22, 91, 0.12)');
    glow.addColorStop(0.55, 'rgba(49, 14, 75, 0.06)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  }

  // ==========================================
  // ANIMAR LAS PARTÍCULAS
  // ==========================================

  function drawGalaxy(time) {
    const centerX = width / 2;
    const centerY = height / 2;

    const spread = Math.min(width, height) * 0.42;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      const orbit = time * 0.00012 + p.phase;

      const swirlX = Math.cos(orbit) * spread * 0.09;
      const swirlY = Math.sin(orbit) * spread * 0.09;

      let targetX = p.targetX;
      let targetY = p.targetY;

      // Al principio, las partículas están dispersas.
      if (scene === 'intro') {
        targetX = p.startX;
        targetY = p.startY;
      }

      // Al entrar, las partículas giran y forman el corazón.
      else if (scene === 'universe') {
        const spiral =
          Math.sin(orbit * 2 + i * 0.012) *
          Math.min(width, height) * 0.025;

        targetX += swirlX +
          Math.cos(orbit + i * 0.002) * spiral;

        targetY += swirlY +
          Math.sin(orbit + i * 0.002) * spiral;
      }

      // La carta y el final conservan el corazón.
      const easing = scene === 'intro' ? 0.018 : 0.045;

      p.x += (targetX - p.x) * easing;
      p.y += (targetY - p.y) * easing;

      const twinkle =
        0.65 + 0.35 * Math.sin(time * p.speed + p.phase);

      const alpha = p.alpha * twinkle;

      ctx.beginPath();

      ctx.fillStyle = `hsla(${p.hue}, 100%, 76%, ${alpha})`;

      ctx.shadowBlur = scene === 'intro' ? 4 : 10;
      ctx.shadowColor = '#ff48a8';

      ctx.arc(
        p.x,
        p.y,
        p.size * (0.8 + 0.3 * twinkle),
        0,
        Math.PI * 2
      );

      ctx.fill();
    }

    ctx.restore();

    // Anillo de polvo brillante alrededor del corazón.
    if (scene !== 'intro') {
      ctx.save();

      ctx.translate(centerX, centerY);
      ctx.rotate(time * 0.000035);

      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < 260; i++) {
        const angle = i / 260 * Math.PI * 2;

        const radius = spread * (0.48 + 0.11 * Math.sin(angle * 3));

        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius * 0.52;

        const alpha =
          0.16 + 0.25 * Math.sin(angle * 9 + time * 0.002);

        ctx.beginPath();

        ctx.fillStyle = `rgba(255, 119, 194, ${alpha})`;

        ctx.arc(
          x,
          y,
          0.7,
          0,
          Math.PI * 2
        );

        ctx.fill();
      }

      ctx.restore();
    }
  }

  // ==========================================
  // BUCLE PRINCIPAL DE ANIMACIÓN
  // ==========================================

  function animate(time = 0) {
    ctx.clearRect(0, 0, width, height);

    drawBackground(time);
    drawGalaxy(time);

    animationFrame = requestAnimationFrame(animate);
  }

  // ==========================================
  // CAMBIAR ENTRE PANTALLAS
  // ==========================================

  function showScreen(target) {
    const screens = [
      intro,
      universeScreen,
      letterScreen,
      finalScreen
    ];

    screens.forEach(screen => {
      screen.classList.add('hidden');
    });

    target.classList.remove('hidden');
  }

  // ==========================================
  // BOTÓN 1: ENTRAR A LA GALAXIA
  // ==========================================

  startBtn.addEventListener('click', () => {
    scene = 'universe';
    showScreen(universeScreen);
  });

  // ==========================================
  // BOTÓN 2: TOCAR EL CORAZÓN
  // ==========================================

  heartButton.addEventListener('click', () => {
    scene = 'letter';
    showScreen(letterScreen);
  });

  // ==========================================
  // BOTÓN 3: MOSTRAR LA PREGUNTA FINAL
  // ==========================================

  continueBtn.addEventListener('click', () => {
    scene = 'final';
    showScreen(finalScreen);
  });

  // ==========================================
  // BOTÓN 4: RESPUESTA FINAL
  // ==========================================

  yesBtn.addEventListener('click', () => {
    answerMessage.textContent =
      'Entonces que esta historia siga brillando. ❤️';

    // Dar un pequeño impulso visual a las partículas.
    particles.forEach(particle => {
      particle.phase += random(-1, 1);
    });
  });

  // ==========================================
  // VOLVER A LA GALAXIA
  // ==========================================

  againBtn.addEventListener('click', () => {
    scene = 'universe';
    answerMessage.textContent = '';
    showScreen(universeScreen);
  });

  // ==========================================
  // INICIAR TODO
  // ==========================================

  window.addEventListener('resize', resizeCanvas);

  resizeCanvas();

  cancelAnimationFrame(animationFrame);
  animate();

})();
