const intro = document.getElementById("intro");
const surprise = document.getElementById("surprise");
const openBtn = document.getElementById("openBtn");
const againBtn = document.getElementById("againBtn");
const stars = document.getElementById("stars");
const floatingHearts = document.getElementById("floating-hearts");
const phrase = document.getElementById("phrase");

const phrases = [
  "Eres mi lugar favorito. 💗",
  "Mi casualidad más bonita.",
  "Contigo todo brilla un poquito más.",
  "Mi mayor suerte es tenerte."
];
let phraseIndex = 0;

function makeStars() {
  for (let i = 0; i < 95; i++) {
    const star = document.createElement("i");
    star.className = "star";
    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 100 + "%";
    star.style.animationDelay = Math.random() * 3 + "s";
    star.style.opacity = Math.random();
    stars.appendChild(star);
  }
}

function createHeart() {
  const heart = document.createElement("span");
  heart.className = "heart-particle";
  heart.textContent = Math.random() > .5 ? "♥" : "✦";
  heart.style.left = Math.random() * 100 + "vw";
  heart.style.fontSize = (12 + Math.random() * 20) + "px";
  heart.style.animationDuration = (5 + Math.random() * 5) + "s";
  floatingHearts.appendChild(heart);
  setTimeout(() => heart.remove(), 10500);
}

function openSurprise() {
  intro.classList.add("hidden");
  surprise.classList.remove("hidden");
  phraseIndex = 0;
  phrase.textContent = phrases[phraseIndex];
  setInterval(() => {
    phraseIndex = (phraseIndex + 1) % phrases.length;
    phrase.textContent = phrases[phraseIndex];
  }, 3500);
}

openBtn.addEventListener("click", openSurprise);
againBtn.addEventListener("click", () => {
  surprise.classList.add("hidden");
  intro.classList.remove("hidden");
});

makeStars();
setInterval(createHeart, 450);
